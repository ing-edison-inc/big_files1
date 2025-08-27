const mysql = require('mysql2/promise');
require('dotenv').config();

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'orders_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  connectTimeout: 20000,
};

const pool = mysql.createPool(dbConfig);

const testConnection = async () => {
  try {
    const conn = await pool.getConnection();
    await conn.ping();
    conn.release();
    console.log('✅ Database connection OK');
    return true;
  } catch (e) {
    console.error('❌ Database connection error:', e.message);
    return false;
  }
};

const initializeTables = async () => {
  try {
    const c = await pool.getConnection();

    await c.execute(`
      CREATE TABLE IF NOT EXISTS orders (
        id INT PRIMARY KEY AUTO_INCREMENT,
        order_id VARCHAR(50) NOT NULL,
        customer_id INT NOT NULL,
        total DECIMAL(12, 2) NOT NULL,
        fecha DATETIME NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uk_orders_order_id (order_id)
      )
    `);

    await c.execute(`
      CREATE TABLE IF NOT EXISTS orders_summary_full (
        id INT PRIMARY KEY AUTO_INCREMENT,
        anio INT NOT NULL,
        mes INT NOT NULL,
        numero_ventas INT NOT NULL,
        maximo DECIMAL(12, 2) NULL,
        minimo DECIMAL(12, 2) NULL,
        media DECIMAL(12, 2) NULL,
        desviacion_tipica DECIMAL(12, 2) NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uk_summary_year_month (anio, mes)
      )
    `);

    c.release();
    console.log('✅ Database tables initialized successfully');
  } catch (e) {
    console.error('❌ Error initializing tables:', e.message);
    throw e;
  }
};

module.exports = { pool, testConnection, initializeTables };

