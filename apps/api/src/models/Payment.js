const mongoose = require('mongoose');
const { applyToJsonTransform } = require('./schemaOptions');

const PAYMENT_METHODS = ['Nakit', 'Kredi Kartı', 'Havale'];

const paymentSchema = new mongoose.Schema({
  order_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  amount: { type: Number, required: true, min: 0.01 },
  method: { type: String, enum: PAYMENT_METHODS, required: true },
  paid_at: { type: Date, default: Date.now },
});

applyToJsonTransform(paymentSchema);

module.exports = {
  Payment: mongoose.model('Payment', paymentSchema),
  PAYMENT_METHODS,
};
