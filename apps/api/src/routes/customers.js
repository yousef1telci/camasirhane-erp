const express = require('express');
const Customer = require('../models/Customer');
const { Order } = require('../models/Order');
const { hydrateOrders } = require('../utils/orderSerializer');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const q = (req.query.q || '').trim();
    const filter = q
      ? {
          $or: [
            { full_name: { $regex: q, $options: 'i' } },
            { phone: { $regex: q, $options: 'i' } },
            { district: { $regex: q, $options: 'i' } },
          ],
        }
      : {};

    const customers = await Customer.find(filter).sort({ full_name: 1 });
    return res.json(customers.map((c) => c.toJSON()));
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) {
      return res.status(404).json({ message: 'Müşteri bulunamadı.' });
    }

    const orderDocs = await Order.find({ customer_id: customer._id })
      .populate('customer_id')
      .sort({ created_at: -1 });
    const orders = await hydrateOrders(orderDocs);
    const total_spent = orders.reduce((sum, o) => sum + Number(o.total_amount || 0), 0);

    return res.json({
      ...customer.toJSON(),
      orders,
      total_spent,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { full_name, phone, district, address } = req.body || {};
    if (!full_name || !phone) {
      return res.status(400).json({ message: 'Ad soyad ve telefon zorunludur.' });
    }

    const customer = await Customer.create({
      full_name: String(full_name).trim(),
      phone: String(phone).trim(),
      district: district ? String(district).trim() : '',
      address: address ? String(address).trim() : '',
    });

    return res.status(201).json(customer.toJSON());
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { full_name, phone, district, address } = req.body || {};
    const update = {};
    if (full_name !== undefined) update.full_name = String(full_name).trim();
    if (phone !== undefined) update.phone = String(phone).trim();
    if (district !== undefined) update.district = String(district).trim();
    if (address !== undefined) update.address = String(address).trim();

    const customer = await Customer.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!customer) {
      return res.status(404).json({ message: 'Müşteri bulunamadı.' });
    }
    return res.json(customer.toJSON());
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

module.exports = router;
