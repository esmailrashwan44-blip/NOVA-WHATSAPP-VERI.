
const express = require('express');
const helmet = require('helmet');
const path = require('path');
const { parsePhoneNumberFromString } = require('libphonenumber-js');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet());
app.use(express.json({ limit: '10kb' }));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/app.js', (req, res) => {
  res.sendFile(path.join(__dirname, 'app.js'));
});

let stats = { total: 0, valid: 0, invalid: 0 };

app.post('/api/check', (req, res) => {
  const raw = String(req.body.phone || '').trim();

  if (raw.length > 30) {
    return res.status(400).json({ success: false, message: 'رقم طويل جداً' });
  }

  const phone = parsePhoneNumberFromString(raw);

  if (!phone || !phone.isValid()) {
    stats.total++;
    stats.invalid++;
    return res.json({
      success: true,
      valid: false,
      title: 'رقم غير صالح',
      message: 'راجع الرقم ومفتاح الدولة.'
    });
  }

  stats.total++;
  stats.valid++;

  res.json({
    success: true,
    valid: true,
    status: 'unknown',
    title: 'الرقم صحيح من ناحية التنسيق',
    message: 'تعذر تحديد حالة الحظر على واتساب.',
    details: 'لا توجد خدمة عامة رسمية تكشف حظر أرقام الآخرين.'
  });
});

app.get('/api/stats', (req, res) => res.json(stats));
app.get('/api/health', (req, res) => res.json({ status: 'online' }));

app.listen(PORT, '0.0.0.0', () => {
  console.log('NOVA SERVER ONLINE: ' + PORT);
});

