const express = require('express');
const { Order } = require('../models/Order');
const OrderItem = require('../models/OrderItem');
const OrderStatusHistory = require('../models/OrderStatusHistory');
const { maskCustomerName } = require('../utils/orderSerializer');

const router = express.Router();

router.get('/:code', async (req, res) => {
  try {
    const code = decodeURIComponent(req.params.code || '').trim();
    if (!code) {
      return res.status(400).json({ message: 'Sipariş numarası veya barkod giriniz.' });
    }

    const escaped = code.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    let orderDoc = await Order.findOne({
      order_no: { $regex: `^${escaped}$`, $options: 'i' },
    }).populate('customer_id');

    if (!orderDoc) {
      const itemDoc = await OrderItem.findOne({
        barcode: { $regex: `^${escaped}$`, $options: 'i' },
      });
      if (itemDoc) {
        orderDoc = await Order.findById(itemDoc.order_id).populate('customer_id');
      }
    }

    if (!orderDoc) {
      return res.status(404).json({ message: 'Sipariş veya barkod bulunamadı.' });
    }

    const [items, histories] = await Promise.all([
      OrderItem.find({ order_id: orderDoc._id }).sort({ barcode: 1 }),
      OrderStatusHistory.find({ order_id: orderDoc._id }).sort({ changed_at: 1 }),
    ]);

    const customerName = orderDoc.customer_id?.full_name || '';

    return res.json({
      order_no: orderDoc.order_no,
      customer_name: maskCustomerName(customerName),
      status: orderDoc.status,
      delivery_type: orderDoc.delivery_type,
      promised_date: orderDoc.promised_date,
      created_at: orderDoc.created_at,
      items_count: items.length,
      items: items.map((i) => ({
        item_name: i.item_name,
        quantity: i.quantity,
        barcode: i.barcode,
      })),
      histories: histories.map((h) => ({
        status: h.status,
        changed_at: h.changed_at,
        note: h.note,
      })),
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

module.exports = router;
