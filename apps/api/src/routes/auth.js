const express = require('express');
const User = require('../models/User');
const { createToken } = require('../middleware/auth');

const router = express.Router();

router.post('/login', async (req, res) => {
  try {
    const { username, password, portal } = req.body || {};
    if (!username || !password) {
      return res.status(400).json({ message: 'Kullanıcı adı ve şifre zorunludur.' });
    }

    const user = await User.findOne({ username: String(username).trim() });
    if (!user || user.password !== String(password)) {
      return res.status(401).json({ message: 'Geçersiz kullanıcı adı veya şifre.' });
    }

    if (portal === 'web_admin' && user.role !== 'admin') {
      return res.status(403).json({
        message:
          'Bu yönetim paneli yalnızca Admin kullanıcılar içindir. Kasiyer işlemleri için masaüstü uygulamasını kullanınız.',
      });
    }

    const userObj = {
      id: user.id,
      full_name: user.full_name,
      username: user.username,
      role: user.role,
      phone: user.phone,
    };

    const token = createToken(userObj);
    return res.json({ token, user: userObj });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Giriş hatası.' });
  }
});

module.exports = router;
