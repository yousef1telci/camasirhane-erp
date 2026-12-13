const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const mongoose = require('mongoose');

const User = require('../src/models/User');
const Customer = require('../src/models/Customer');
const Service = require('../src/models/Service');
const { Order } = require('../src/models/Order');
const OrderItem = require('../src/models/OrderItem');
const OrderStatusHistory = require('../src/models/OrderStatusHistory');
const { Payment } = require('../src/models/Payment');

async function seed() {
  const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/laundry_erp';
  await mongoose.connect(MONGO_URI);
  console.log('MongoDB bağlantısı kuruldu:', MONGO_URI);

  await Promise.all([
    User.deleteMany({}),
    Customer.deleteMany({}),
    Service.deleteMany({}),
    Order.deleteMany({}),
    OrderItem.deleteMany({}),
    OrderStatusHistory.deleteMany({}),
    Payment.deleteMany({}),
  ]);

  const users = await User.insertMany([
    {
      full_name: 'YOUSEF TALJBINI',
      username: 'admin',
      password: '123456',
      role: 'admin',
      phone: '0532 110 20 30',
    },
    {
      full_name: 'Zeynep Kaya',
      username: 'kasiyer1',
      password: '123456',
      role: 'kasiyer',
      phone: '0533 220 30 40',
    },
  ]);

  const customers = await Customer.insertMany([
    {
      full_name: 'Ahmet Yılmaz',
      phone: '0532 456 78 90',
      district: 'Kadıköy',
      address: 'Caferağa Mah. Moda Cad. No:42 D:5',
    },
    {
      full_name: 'Fatma Demir',
      phone: '0535 789 12 34',
      district: 'Beşiktaş',
      address: 'Sinanpaşa Mah. Ihlamur Dere Cad. No:18',
    },
    {
      full_name: 'Mehmet Özkan',
      phone: '0542 321 65 87',
      district: 'Şişli',
      address: 'Halaskargazi Cad. No:112 K:3',
    },
    {
      full_name: 'Elif Çelik',
      phone: '0505 654 32 10',
      district: 'Üsküdar',
      address: 'Mimar Sinan Mah. Çavuşdere Cad. No:27',
    },
  ]);

  const services = await Service.insertMany([
    {
      name: 'Gömlek Yıkama Ütü',
      category: 'utu',
      unit: 'adet',
      price: 45,
      is_active: true,
    },
    {
      name: 'Takım Elbise Kuru Temizleme',
      category: 'kuru_temizleme',
      unit: 'adet',
      price: 250,
      is_active: true,
    },
    {
      name: 'Palto / Kaban',
      category: 'kuru_temizleme',
      unit: 'adet',
      price: 320,
      is_active: true,
    },
    {
      name: 'Gelinlik',
      category: 'kuru_temizleme',
      unit: 'adet',
      price: 900,
      is_active: true,
    },
    {
      name: 'Battaniye',
      category: 'yikama',
      unit: 'adet',
      price: 180,
      is_active: true,
    },
    {
      name: 'Perde',
      category: 'yikama',
      unit: 'kg',
      price: 90,
      is_active: true,
    },
  ]);

  const [gomlek, takim, palto, gelinlik, battaniye, perde] = services;

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 1, 0, 0);
  const minsAgo = (m) => {
    const candidate = new Date(now.getTime() - m * 60 * 1000);
    return candidate < startOfToday ? startOfToday : candidate;
  };
  const daysFromNow = (d) => new Date(now.getTime() + d * 24 * 60 * 60 * 1000);

  const demoOrders = [
    {
      order_no: 'SP-2026-00001',
      customer: customers[0],
      status: 'teslim_edildi',
      delivery_type: 'subeden',
      promised_date: daysFromNow(0),
      created_at: minsAgo(35),
      items: [
        { service: takim, quantity: 1, notes: 'Ceket kolunda hafif kahve lekesi' },
        { service: gomlek, quantity: 3, notes: 'Kola istemiyor' },
      ],
      payments: [{ amount: 385, method: 'Kredi Kartı', paid_at: minsAgo(10) }],
      historySteps: ['alindi', 'yikamada', 'utude', 'hazir', 'teslim_edildi'],
    },
    {
      order_no: 'SP-2026-00002',
      customer: customers[1],
      status: 'hazir',
      delivery_type: 'kurye',
      promised_date: daysFromNow(1),
      created_at: minsAgo(28),
      items: [
        { service: gelinlik, quantity: 1, notes: 'Etek ucu hassas işlemeli' },
        { service: palto, quantity: 1, notes: 'Kürk yaka çıkarıldı' },
      ],
      payments: [{ amount: 600, method: 'Havale', paid_at: minsAgo(15) }],
      historySteps: ['alindi', 'yikamada', 'utude', 'hazir'],
    },
    {
      order_no: 'SP-2026-00003',
      customer: customers[2],
      status: 'utude',
      delivery_type: 'subeden',
      promised_date: daysFromNow(1),
      created_at: minsAgo(22),
      items: [
        { service: gomlek, quantity: 4, notes: 'Askılı teslim edilecek' },
        { service: perde, quantity: 3, notes: 'Tül perde hassas program' },
      ],
      payments: [{ amount: 200, method: 'Nakit', paid_at: minsAgo(12) }],
      historySteps: ['alindi', 'yikamada', 'utude'],
    },
    {
      order_no: 'SP-2026-00004',
      customer: customers[3],
      status: 'yikamada',
      delivery_type: 'kurye',
      promised_date: daysFromNow(2),
      created_at: minsAgo(14),
      items: [
        { service: battaniye, quantity: 2, notes: 'Çift kişilik yün battaniye' },
      ],
      payments: [],
      historySteps: ['alindi', 'yikamada'],
    },
    {
      order_no: 'SP-2026-00005',
      customer: customers[0],
      status: 'alindi',
      delivery_type: 'subeden',
      promised_date: daysFromNow(3),
      created_at: minsAgo(6),
      items: [
        { service: palto, quantity: 1, notes: 'Düğmeler kontrol edilsin' },
        { service: takim, quantity: 1, notes: 'Acil sipariş' },
      ],
      payments: [{ amount: 150, method: 'Nakit', paid_at: minsAgo(5) }],
      historySteps: ['alindi'],
    },
  ];

  for (const spec of demoOrders) {
    const total_amount = spec.items.reduce(
      (sum, it) => sum + it.service.price * it.quantity,
      0
    );
    const paid_amount = spec.payments.reduce((sum, p) => sum + p.amount, 0);

    const order = await Order.create({
      order_no: spec.order_no,
      customer_id: spec.customer._id,
      status: spec.status,
      delivery_type: spec.delivery_type,
      promised_date: spec.promised_date,
      total_amount,
      paid_amount,
      created_at: spec.created_at,
    });

    await OrderItem.insertMany(
      spec.items.map((it, idx) => ({
        order_id: order._id,
        service_id: it.service._id,
        item_name: it.service.name,
        quantity: it.quantity,
        unit_price: it.service.price,
        line_total: it.service.price * it.quantity,
        barcode: `${spec.order_no}-${String(idx + 1).padStart(2, '0')}`,
        notes: it.notes,
      }))
    );

    const stageNotes = {
      alindi: 'Sipariş teslim alındı',
      yikamada: 'Yıkama / temizleme işlemine alındı',
      utude: 'Ütüleme ve kalite kontrol aşamasında',
      hazir: 'Paketleme tamamlandı, teslimata hazır',
      teslim_edildi: 'Müşteriye teslim edildi',
    };

    await OrderStatusHistory.insertMany(
      spec.historySteps.map((st, idx) => ({
        order_id: order._id,
        status: st,
        changed_by_name: idx === 0 ? users[1].full_name : users[0].full_name,
        changed_at: new Date(spec.created_at.getTime() + idx * 45 * 60 * 1000),
        note: stageNotes[st],
      }))
    );

    if (spec.payments.length > 0) {
      await Payment.insertMany(
        spec.payments.map((p) => ({
          order_id: order._id,
          amount: p.amount,
          method: p.method,
          paid_at: p.paid_at,
        }))
      );
    }
  }

  console.log('Seed tamamlandı:');
  console.log(`- ${users.length} kullanıcı`);
  console.log(`- ${customers.length} müşteri`);
  console.log(`- ${services.length} hizmet`);
  console.log(`- ${demoOrders.length} sipariş`);

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed hatası:', err);
  process.exit(1);
});
