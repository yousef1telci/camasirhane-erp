const { Order } = require('../models/Order');
const OrderItem = require('../models/OrderItem');
const OrderStatusHistory = require('../models/OrderStatusHistory');
const { Payment } = require('../models/Payment');

function formatOrderDoc(orderDoc, items = [], extras = {}) {
  const raw = orderDoc.toJSON ? orderDoc.toJSON() : { ...orderDoc };
  let customerObj = null;
  let customerId = raw.customer_id;

  if (raw.customer_id && typeof raw.customer_id === 'object' && raw.customer_id.full_name) {
    customerObj = {
      id: raw.customer_id.id || raw.customer_id._id?.toString(),
      full_name: raw.customer_id.full_name,
      phone: raw.customer_id.phone,
      district: raw.customer_id.district || '',
      address: raw.customer_id.address || '',
    };
    customerId = customerObj.id;
  } else if (customerId && typeof customerId === 'object' && customerId.toString) {
    customerId = customerId.toString();
  }

  return {
    id: raw.id,
    order_no: raw.order_no,
    customer_id: customerId,
    customer: customerObj,
    status: raw.status,
    delivery_type: raw.delivery_type,
    promised_date: raw.promised_date,
    total_amount: Number(raw.total_amount || 0),
    paid_amount: Number(raw.paid_amount || 0),
    created_at: raw.created_at,
    items: items.map((item) => (item.toJSON ? item.toJSON() : item)),
    ...extras,
  };
}

async function hydrateOrders(orderDocs) {
  if (!orderDocs.length) return [];
  const orderIds = orderDocs.map((o) => o._id);
  const items = await OrderItem.find({ order_id: { $in: orderIds } }).sort({ barcode: 1 });

  const itemsByOrderId = new Map();
  for (const item of items) {
    const key = item.order_id.toString();
    if (!itemsByOrderId.has(key)) itemsByOrderId.set(key, []);
    itemsByOrderId.get(key).push(item.toJSON());
  }

  return orderDocs.map((doc) =>
    formatOrderDoc(doc, itemsByOrderId.get(doc._id.toString()) || [])
  );
}

async function hydrateOrderDetail(orderId) {
  const orderDoc = await Order.findById(orderId).populate('customer_id');
  if (!orderDoc) return null;

  const [items, histories, payments] = await Promise.all([
    OrderItem.find({ order_id: orderDoc._id }).sort({ barcode: 1 }),
    OrderStatusHistory.find({ order_id: orderDoc._id }).sort({ changed_at: 1 }),
    Payment.find({ order_id: orderDoc._id }).sort({ paid_at: -1 }),
  ]);

  return formatOrderDoc(orderDoc, items, {
    histories: histories.map((h) => h.toJSON()),
    payments: payments.map((p) => p.toJSON()),
  });
}

async function generateNextOrderNo() {
  const year = 2026;
  const prefix = `SP-${year}-`;
  const latest = await Order.findOne({ order_no: { $regex: `^${prefix}` } })
    .sort({ order_no: -1 })
    .lean();

  let nextSeq = 1;
  if (latest && latest.order_no) {
    const parts = latest.order_no.split('-');
    const num = parseInt(parts[2], 10);
    if (!Number.isNaN(num)) {
      nextSeq = num + 1;
    }
  }
  return `${prefix}${String(nextSeq).padStart(5, '0')}`;
}

function getDayRange(dateStr) {
  let targetDate;
  if (dateStr && /^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    const [y, m, d] = dateStr.split('-').map(Number);
    targetDate = new Date(y, m - 1, d);
  } else {
    const now = new Date();
    targetDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }
  const start = new Date(
    targetDate.getFullYear(),
    targetDate.getMonth(),
    targetDate.getDate(),
    0,
    0,
    0,
    0
  );
  const end = new Date(
    targetDate.getFullYear(),
    targetDate.getMonth(),
    targetDate.getDate(),
    23,
    59,
    59,
    999
  );
  const yyyy = targetDate.getFullYear();
  const mm = String(targetDate.getMonth() + 1).padStart(2, '0');
  const dd = String(targetDate.getDate()).padStart(2, '0');
  return { start, end, dateStr: `${yyyy}-${mm}-${dd}` };
}

function maskCustomerName(fullName) {
  if (!fullName) return '***';
  return fullName
    .trim()
    .split(/\s+/)
    .map((word) => {
      if (word.length <= 1) return `${word}***`;
      if (word.length === 2) return `${word[0]}***`;
      const keep = word.length >= 5 ? 3 : 2;
      return `${word.slice(0, keep)}***`;
    })
    .join(' ');
}

module.exports = {
  formatOrderDoc,
  hydrateOrders,
  hydrateOrderDetail,
  generateNextOrderNo,
  getDayRange,
  maskCustomerName,
};
