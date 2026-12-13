const mongoose = require('mongoose');
const { applyToJsonTransform } = require('./schemaOptions');

const orderItemSchema = new mongoose.Schema({
  order_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  service_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
  item_name: { type: String, required: true, trim: true },
  quantity: { type: Number, required: true, min: 0.01 },
  unit_price: { type: Number, required: true, min: 0 },
  line_total: { type: Number, required: true, min: 0 },
  barcode: { type: String, required: true, unique: true, trim: true },
  notes: { type: String, default: '' },
});

applyToJsonTransform(orderItemSchema);

module.exports = mongoose.model('OrderItem', orderItemSchema);
