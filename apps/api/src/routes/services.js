const express = require('express');
const Service = require('../models/Service');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.query.active === '1' || req.query.active === 'true') {
      filter.is_active = true;
    }
    const services = await Service.find(filter).sort({ category: 1, name: 1 });
    return res.json(services.map((s) => s.toJSON()));
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { name, category, unit, price, is_active } = req.body || {};
    if (!name || !category || price === undefined) {
      return res.status(400).json({ message: 'Hizmet adı, kategori ve fiyat zorunludur.' });
    }

    const service = await Service.create({
      name: String(name).trim(),
      category,
      unit: unit || 'adet',
      price: Number(price),
      is_active: is_active !== undefined ? Boolean(is_active) : true,
    });

    return res.status(201).json(service.toJSON());
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { name, category, unit, price, is_active } = req.body || {};
    const update = {};
    if (name !== undefined) update.name = String(name).trim();
    if (category !== undefined) update.category = category;
    if (unit !== undefined) update.unit = unit;
    if (price !== undefined) update.price = Number(price);
    if (is_active !== undefined) update.is_active = Boolean(is_active);

    const service = await Service.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!service) {
      return res.status(404).json({ message: 'Hizmet bulunamadı.' });
    }
    return res.json(service.toJSON());
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

module.exports = router;
