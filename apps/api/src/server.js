require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const { attachUser } = require('./middleware/auth');

const authRoutes = require('./routes/auth');
const customerRoutes = require('./routes/customers');
const serviceRoutes = require('./routes/services');
const orderRoutes = require('./routes/orders');
const paymentRoutes = require('./routes/payments');
const reportRoutes = require('./routes/reports');
const trackRoutes = require('./routes/track');

const app = express();

app.use(cors());
app.use(express.json());
app.use(attachUser);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'camasirhane-erp-api' });
});

app.use('/api/auth', authRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/track', trackRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: err.message || 'Sunucu hatası.' });
});

const PORT = Number(process.env.PORT || 3101);
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/laundry_erp';

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log(`MongoDB bağlandı: ${MONGO_URI}`);
    app.listen(PORT, () => {
      console.log(`API sunucusu http://localhost:${PORT} adresinde çalışıyor`);
    });
  })
  .catch((err) => {
    console.error('MongoDB bağlantı hatası:', err.message);
    process.exit(1);
  });
