const mongoose = require('mongoose');
const { applyToJsonTransform } = require('./schemaOptions');

const ORDER_STATUSES = ['alindi', 'yikamada', 'utude', 'hazir', 'teslim_edildi'];

const orderSchema = new mongoose.Schema({
  order_no: { type: String, required: true, unique: true, trim: true },
  customer_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
  status: { type: String, enum: ORDER_STATUSES, default: 'alindi' },
  delivery_type: { type: String, enum: ['subeden', 'kurye'], default: 'subeden' },
  promised_date: { type: Date, required: true },
  total_amount: { type: Number, required: true, default: 0 },
  paid_amount: { type: Number, default: 0 },
  created_at: { type: Date, default: Date.now },
});

applyToJsonTransform(orderSchema);

module.exports = {
  Order: mongoose.model('Order', orderSchema),
  ORDER_STATUSES,
};
