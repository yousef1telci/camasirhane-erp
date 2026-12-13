const mongoose = require('mongoose');
const { applyToJsonTransform } = require('./schemaOptions');
const { ORDER_STATUSES } = require('./Order');

const orderStatusHistorySchema = new mongoose.Schema({
  order_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  status: { type: String, enum: ORDER_STATUSES, required: true },
  changed_by_name: { type: String, required: true },
  changed_at: { type: Date, default: Date.now },
  note: { type: String, default: '' },
});

applyToJsonTransform(orderStatusHistorySchema);

module.exports = mongoose.model('OrderStatusHistory', orderStatusHistorySchema);
