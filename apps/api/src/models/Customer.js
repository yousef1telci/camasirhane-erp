const mongoose = require('mongoose');
const { applyToJsonTransform } = require('./schemaOptions');

const customerSchema = new mongoose.Schema({
  full_name: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  district: { type: String, default: '', trim: true },
  address: { type: String, default: '', trim: true },
});

applyToJsonTransform(customerSchema);

module.exports = mongoose.model('Customer', customerSchema);
