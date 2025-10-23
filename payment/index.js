const express = require('express');
const pino = require('pino');

const log = pino({ base: null });

const app = express();
app.use(express.json());

app.post('/api/pay', (req, res) => {
  // Simulate success/failure based on env toggle or random
  const failRate = parseFloat(process.env.FAIL_RATE || '0.0'); // e.g., 0.3 = 30% failures
  if (Math.random() < failRate) {
    log.warn({ route: '/api/pay', success: false }, 'payment failing (simulated)');
    return res.status(500).json({ success: false, message: 'simulated payment failure' });
  }
  log.info({ route: '/api/pay', success: true }, 'payment success');
  res.status(200).json({ success: true, tx: Date.now() });
});

const port = process.env.PORT || 3000;
app.listen(port, () => log.info({ port }, 'payment listening'));
