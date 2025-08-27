const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { testConnection, initializeTables } = require('./src/config/database');
const ordersRoutes = require('./src/routes/orders');
const ordersSummaryRoutes = require('./src/routes/ordersSummary');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.use((req, _res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

app.get('/health', (_req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development'
  });
});

app.use('/api/orders', ordersRoutes);
app.use('/api/orders-summary', ordersSummaryRoutes);

app.get('/', (_req, res) => {
  res.json({
    message: 'Orders CRUD API',
    version: '1.0.0',
    endpoints: { orders: '/api/orders', ordersSummary: '/api/orders-summary' }
  });
});

app.use('*', (req, res) => {
  res.status(404).json({ success: false, error: 'Endpoint not found', path: req.originalUrl });
});

// eslint-disable-next-line no-unused-vars
app.use((error, _req, res, _next) => {
  console.error('Global error handler:', error);
  const msg = process.env.NODE_ENV === 'production' ? 'Internal server error' : error.message;
  res.status(500).json({ success: false, error: msg });
});

async function startServer() {
  try {
    console.log('🔄 Testing database connection...');
    const ok = await testConnection();
    if (!ok) { console.error('❌ DB connection failed'); process.exit(1); }

    console.log('🔄 Initializing database tables...');
    await initializeTables();

    app.listen(PORT, () => {
      console.log(`🚀 Server on :${PORT}`);
      console.log(`🏥 Health: http://localhost:${PORT}/health`);
      console.log(`📦 Orders: http://localhost:${PORT}/api/orders`);
      console.log(`📈 Summary: http://localhost:${PORT}/api/orders-summary`);
    });
  } catch (e) { console.error('❌ Failed to start server:', e); process.exit(1); }
}
startServer();

module.exports = app;

