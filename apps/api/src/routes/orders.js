const express = require('express');
const Customer = require('../models/Customer');
const Service = require('../models/Service');
const { Order, ORDER_STATUSES } = require('../models/Order');
const OrderItem = require('../models/OrderItem');
const OrderStatusHistory = require('../models/OrderStatusHistory');
const {
  hydrateOrders,
  hydrateOrderDetail,
  generateNextOrderNo,
  getDayRange,
} = require('../utils/orderSerializer');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { status, q, date } = req.query;
    const filter = {};

    if (status && status !== 'all' && ORDER_STATUSES.includes(status)) {
      filter.status = status;
    }

    if (date) {
      const { start, end } = getDayRange(date);
      filter.created_at = { $gte: start, $lte: end };
    }

    if (q && q.trim()) {
      const query = q.trim();
      const [matchingCustomers, matchingItems] = await Promise.all([
        Customer.find({
          $or: [
            { full_name: { $regex: query, $options: 'i' } },
            { phone: { $regex: query, $options: 'i' } },
          ],
        }).select('_id'),
        OrderItem.find({
          barcode: { $regex: query, $options: 'i' },
        }).select('order_id'),
      ]);

      const customerIds = matchingCustomers.map((c) => c._id);
      const itemOrderIds = matchingItems.map((i) => i.order_id);

      filter.$or = [
        { order_no: { $regex: query, $options: 'i' } },
        { customer_id: { $in: customerIds } },
        { _id: { $in: itemOrderIds } },
      ];
    }

    const orderDocs = await Order.find(filter)
      .populate('customer_id')
      .sort({ created_at: -1 });

    const hydrated = await hydrateOrders(orderDocs);
    return res.json(hydrated);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.get('/barcode/:barcode', async (req, res) => {
  try {
    const code = decodeURIComponent(req.params.barcode || '').trim();
    const item = await OrderItem.findOne({
      barcode: { $regex: `^${code.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' },
    });

    if (!item) {
      return res.status(404).json({ message: 'Barkod bulunamadı.' });
    }

    const order = await hydrateOrderDetail(item.order_id);
    if (!order) {
      return res.status(404).json({ message: 'Sipariş bulunamadı.' });
    }

    return res.json({
      item: item.toJSON(),
      order,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.put('/barcode/:barcode/status', async (req, res) => {
  try {
    const code = decodeURIComponent(req.params.barcode || '').trim();
    const { status, note, changed_by_name } = req.body || {};

    if (!status || !ORDER_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Geçersiz sipariş durumu.' });
    }

    const item = await OrderItem.findOne({
      barcode: { $regex: `^${code.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' },
    });
    if (!item) {
      return res.status(404).json({ message: 'Barkod bulunamadı.' });
    }

    const order = await Order.findById(item.order_id);
    if (!order) {
      return res.status(404).json({ message: 'Sipariş bulunamadı.' });
    }

    order.status = status;
    await order.save();

    const actor = changed_by_name || req.user?.full_name || 'Sistem';
    await OrderStatusHistory.create({
      order_id: order._id,
      status,
      changed_by_name: actor,
      changed_at: new Date(),
      note: note || `Barkod okutma (${item.barcode}) ile güncellendi`,
    });

    const detail = await hydrateOrderDetail(order._id);
    return res.json(detail);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const detail = await hydrateOrderDetail(req.params.id);
    if (!detail) {
      return res.status(404).json({ message: 'Sipariş bulunamadı.' });
    }
    return res.json(detail);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { customer_id, delivery_type, promised_date, items, changed_by_name } = req.body || {};

    if (!customer_id) {
      return res.status(400).json({ message: 'Müşteri seçimi zorunludur.' });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'En az bir hizmet kalemi eklemelisiniz.' });
    }

    const customer = await Customer.findById(customer_id);
    if (!customer) {
      return res.status(404).json({ message: 'Müşteri bulunamadı.' });
    }

    const serviceIds = items.map((i) => i.service_id);
    const services = await Service.find({ _id: { $in: serviceIds } });
    const serviceMap = new Map(services.map((s) => [s._id.toString(), s]));

    const order_no = await generateNextOrderNo();
    let total_amount = 0;
    const preparedItems = [];

    for (let idx = 0; idx < items.length; idx += 1) {
      const input = items[idx];
      const service = serviceMap.get(String(input.service_id));
      if (!service) {
        return res.status(400).json({ message: 'Geçersiz hizmet seçildi.' });
      }
      const quantity = Number(input.quantity || 1);
      const unit_price = Number(service.price);
      const line_total = Number((unit_price * quantity).toFixed(2));
      total_amount += line_total;

      preparedItems.push({
        service_id: service._id,
        item_name: service.name,
        quantity,
        unit_price,
        line_total,
        barcode: `${order_no}-${String(idx + 1).padStart(2, '0')}`,
        notes: input.notes ? String(input.notes).trim() : '',
      });
    }

    total_amount = Number(total_amount.toFixed(2));
    const promised = promised_date
      ? new Date(promised_date)
      : new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);

    const order = await Order.create({
      order_no,
      customer_id: customer._id,
      status: 'alindi',
      delivery_type: delivery_type || 'subeden',
      promised_date: promised,
      total_amount,
      paid_amount: 0,
      created_at: new Date(),
    });

    await OrderItem.insertMany(
      preparedItems.map((item) => ({
        ...item,
        order_id: order._id,
      }))
    );

    const actor = changed_by_name || req.user?.full_name || 'Sistem';
    await OrderStatusHistory.create({
      order_id: order._id,
      status: 'alindi',
      changed_by_name: actor,
      changed_at: new Date(),
      note: 'Sipariş oluşturuldu',
    });

    const detail = await hydrateOrderDetail(order._id);
    return res.status(201).json(detail);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.put('/:id/status', async (req, res) => {
  try {
    const { status, note, changed_by_name } = req.body || {};
    if (!status || !ORDER_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Geçersiz sipariş durumu.' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Sipariş bulunamadı.' });
    }

    order.status = status;
    await order.save();

    const actor = changed_by_name || req.user?.full_name || 'Sistem';
    await OrderStatusHistory.create({
      order_id: order._id,
      status,
      changed_by_name: actor,
      changed_at: new Date(),
      note: note || '',
    });

    const detail = await hydrateOrderDetail(order._id);
    return res.json(detail);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

module.exports = router;
