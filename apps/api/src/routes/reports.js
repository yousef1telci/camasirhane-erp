const express = require('express');
const { Order, ORDER_STATUSES } = require('../models/Order');
const OrderItem = require('../models/OrderItem');
const { Payment } = require('../models/Payment');
const { getDayRange, hydrateOrders } = require('../utils/orderSerializer');

const router = express.Router();

router.get('/summary', async (_req, res) => {
  try {
    const { start, end } = getDayRange();

    const [todayPayments, allOrders, allItems] = await Promise.all([
      Payment.find({ paid_at: { $gte: start, $lte: end } }),
      Order.find().lean(),
      OrderItem.find().lean(),
    ]);

    const today_revenue = Number(
      todayPayments.reduce((sum, p) => sum + Number(p.amount || 0), 0).toFixed(2)
    );

    const stage_counts = {};
    for (const st of ORDER_STATUSES) {
      stage_counts[st] = 0;
    }

    let active_orders = 0;
    let ready_orders = 0;
    let total_debt = 0;

    for (const order of allOrders) {
      if (stage_counts[order.status] !== undefined) {
        stage_counts[order.status] += 1;
      }
      if (order.status !== 'teslim_edildi') {
        active_orders += 1;
      }
      if (order.status === 'hazir') {
        ready_orders += 1;
      }
      const debt = Math.max(0, Number(order.total_amount || 0) - Number(order.paid_amount || 0));
      total_debt += debt;
    }

    total_debt = Number(total_debt.toFixed(2));

    const serviceStatsMap = new Map();
    for (const item of allItems) {
      const key = item.item_name;
      if (!serviceStatsMap.has(key)) {
        serviceStatsMap.set(key, {
          service_id: item.service_id ? item.service_id.toString() : '',
          name: item.item_name,
          total_quantity: 0,
          total_revenue: 0,
        });
      }
      const entry = serviceStatsMap.get(key);
      entry.total_quantity += Number(item.quantity || 0);
      entry.total_revenue = Number((entry.total_revenue + Number(item.line_total || 0)).toFixed(2));
    }

    const top_services = Array.from(serviceStatsMap.values())
      .sort((a, b) => b.total_quantity - a.total_quantity || b.total_revenue - a.total_revenue)
      .slice(0, 5);

    return res.json({
      today_revenue,
      active_orders,
      ready_orders,
      total_debt,
      stage_counts,
      top_services,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.get('/daily', async (req, res) => {
  try {
    const { start, end, dateStr } = getDayRange(req.query.date);

    const [paymentDocs, orderDocs] = await Promise.all([
      Payment.find({ paid_at: { $gte: start, $lte: end } })
        .populate({
          path: 'order_id',
          populate: { path: 'customer_id' },
        })
        .sort({ paid_at: -1 }),
      Order.find({ created_at: { $gte: start, $lte: end } })
        .populate('customer_id')
        .sort({ created_at: -1 }),
    ]);

    let nakit = 0;
    let kredi_karti = 0;
    let havale = 0;

    const payments = paymentDocs.map((p) => {
      const amount = Number(p.amount || 0);
      if (p.method === 'Nakit') nakit += amount;
      else if (p.method === 'Kredi Kartı') kredi_karti += amount;
      else if (p.method === 'Havale') havale += amount;

      const orderRef = p.order_id;
      const customerRef = orderRef && orderRef.customer_id;

      return {
        id: p.id,
        order_id: orderRef ? orderRef.id || orderRef._id?.toString() : '',
        order_no: orderRef?.order_no || '',
        customer_name: customerRef?.full_name || '',
        amount,
        method: p.method,
        paid_at: p.paid_at,
      };
    });

    const total_revenue = Number((nakit + kredi_karti + havale).toFixed(2));
    const orders = await hydrateOrders(orderDocs);

    return res.json({
      date: dateStr,
      total_revenue,
      nakit: Number(nakit.toFixed(2)),
      kredi_karti: Number(kredi_karti.toFixed(2)),
      havale: Number(havale.toFixed(2)),
      payments,
      orders,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

module.exports = router;
