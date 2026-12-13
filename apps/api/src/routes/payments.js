const express = require('express');
const { Order } = require('../models/Order');
const { Payment, PAYMENT_METHODS } = require('../models/Payment');
const { hydrateOrderDetail } = require('../utils/orderSerializer');

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { order_id, amount, method } = req.body || {};
    if (!order_id || amount === undefined || !method) {
      return res.status(400).json({ message: 'Sipariş, tutar ve ödeme yöntemi zorunludur.' });
    }
    if (!PAYMENT_METHODS.includes(method)) {
      return res.status(400).json({ message: 'Geçersiz ödeme yöntemi.' });
    }

    const order = await Order.findById(order_id);
    if (!order) {
      return res.status(404).json({ message: 'Sipariş bulunamadı.' });
    }

    const payAmount = Number(amount);
    if (Number.isNaN(payAmount) || payAmount <= 0) {
      return res.status(400).json({ message: 'Ödeme tutarı sıfırdan büyük olmalıdır.' });
    }

    const remaining = Number((order.total_amount - order.paid_amount).toFixed(2));
    if (payAmount > remaining + 0.01) {
      return res.status(400).json({
        message: `Ödeme tutarı kalan borcu (${remaining.toFixed(2)} TL) aşamaz.`,
      });
    }

    const payment = await Payment.create({
      order_id: order._id,
      amount: payAmount,
      method,
      paid_at: new Date(),
    });

    order.paid_amount = Number((order.paid_amount + payAmount).toFixed(2));
    await order.save();

    const updatedOrder = await hydrateOrderDetail(order._id);
    return res.status(201).json({
      ...payment.toJSON(),
      order: updatedOrder,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

module.exports = router;
