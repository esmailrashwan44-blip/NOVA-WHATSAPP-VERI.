const express = require('express');
const helmet = require('helmet');
const path = require('path');
const { parsePhoneNumberFromString } = require('libphonenumber-js');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:"]
    }
  }
}));

app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public')));

let stats = {
  total: 0,
  valid: 0,
  invalid: 0
};

app.post('/api/check', (req, res) => {
  const raw = String(req.body.phone || '').trim();

  if (raw.length > 30) {
    return res.status(400).json({
      success: false,
      message: 'رقم الهاتف طويل جداً'
    });
  }

  const phone = parsePhoneNumberFromString(raw);

  if (!phone || !phone.isValid()) {
    stats.total++;
    stats.invalid++;

    return res.json({
      success: true,
      valid: false,
      status: 'invalid',
      title: 'رقم غير صالح',
      message: 'تأكد من رقم الهاتف ومفتاح الدولة.'
    });
  }

  stats.total++;
  stats.valid++;

  res.json({
    success: true,
    valid: true,
    status: 'unknown',
    number: phone.formatInternational(),
    country: phone.country || 'غير محدد',
    title: 'الرقم صحيح من ناحية التنسيق',
    message: 'لم يتم التأكد من حالة الحظر على واتساب.',
    details: 'واتساب لا يوفر خدمة عامة تكشف حظر أرقام الآخرين. لا يمكن تأكيد أن الرقم محظور أو غير محظور من خلال هذا الفحص.'
  });
});

app.get('/api/stats', (req, res) => {
  res.json(stats);
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'online', name: 'NOVA' });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log('================================');
  console.log(' NOVA WHATSAPP VERIFY PRO');
  console.log('================================');
  console.log(`Website: http://localhost:${PORT}`);
});
