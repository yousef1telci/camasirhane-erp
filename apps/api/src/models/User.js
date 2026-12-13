const mongoose = require('mongoose');
const { applyToJsonTransform } = require('./schemaOptions');

const userSchema = new mongoose.Schema({
  full_name: { type: String, required: true, trim: true },
  username: { type: String, required: true, unique: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'kasiyer'], default: 'kasiyer' },
  phone: { type: String, default: '' },
});

applyToJsonTransform(userSchema);

module.exports = mongoose.model('User', userSchema);
