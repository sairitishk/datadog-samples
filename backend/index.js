// init tracing as early as possible
const tracer = require('dd-trace').init({
  service: 'demo-backend',
  analytics: true,
  env: process.env.DD_ENV || 'dev'
});

const express = require('express');
const axios = require('axios');
const pino = require('pino');

const log = pino({
  level: process.env.LOG_LEVEL || 'info',
  base: null, // avoid pid/hostname if you want
  timestamp: pino.stdTimeFunctions.isoTime
});

const app = express();

app.use(express.json());

// health
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// checkout endpoint — calls payment service
app.post('/api/checkout', async (req, res) => {
  const order = req.body || {};
  const traceId = tracer.scope().active() ? tracer.scope().active().toString() : null;

  try {
    const paymentUrl = process.env.PAYMENT_URL || 'http://payment:3000/api/pay';
    const response = await axios.post(paymentUrl, { amount: order.amount || 10 });

    // structured log: include fields we want to query in Datadog
    log.info({ route: '/api/checkout', status: response.status, success: true, orderId: order.id, traceId }, 'checkout success');
    res.status(200).json({ success: true, data: response.data });
  } catch (err) {
    const status = err.response?.status || 500;
    log.error({ route: '/api/checkout', status, success: false, error: err.message }, 'checkout failed');
    res.status(status).json({ success: false, error: 'payment failed' });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  log.info({ port }, 'backend listening');
});
