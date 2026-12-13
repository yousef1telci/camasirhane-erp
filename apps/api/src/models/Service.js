const mongoose = require('mongoose');
const { applyToJsonTransform } = require('./schemaOptions');

const serviceSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  category: { type: String, enum: ['yikama', 'kuru_temizleme', 'utu'], required: true },
  unit: { type: String, enum: ['adet', 'kg'], default: 'adet' },
  price: { type: Number, required: true, min: 0 },
  is_active: { type: Boolean, default: true },
});

applyToJsonTransform(serviceSchema);

module.exports = mongoose.model('Service', serviceSchema);
