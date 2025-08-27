/* Seed de tabla: orders */
const { pool } = require('../config/database');
require('dotenv').config();

const TOTAL = Number(process.env.SEED_ORDERS_TOTAL || 50);   // cantidad de filas
const BATCH = 100;

function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function randomDateISO(year=2024) {
  const m = rand(1, 12);
  const d = rand(1, 28);
  // fecha a mediodía para evitar problemas de zona
  return new Date(`${year}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}T12:00:00.000Z`);
}

async function main() {
  const conn = await pool.getConnection();
  try {
    // Asegurar tabla
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS orders (
        id INT PRIMARY KEY AUTO_INCREMENT,
        order_id VARCHAR(50) NOT NULL,
        customer_id INT NOT NULL,
        total DECIMAL(12,2) NOT NULL,
        fecha DATETIME NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uk_orders_order_id (order_id)
      )
    `);

    console.log(`Seeding ${TOTAL} filas en orders...`);
    let batch = [];
    let inserted = 0;

    for (let i = 1; i <= TOTAL; i++) {
      const oid = `A-${String(i).padStart(5, '0')}`;
      const customer = rand(1, 500);
      const total = (Math.random() * 500 + 10).toFixed(2);
      const fecha = randomDateISO(2024);

      batch.push([oid, customer, total, fecha]);

      if (batch.length >= BATCH || i === TOTAL) {
        const sql = `INSERT INTO orders (order_id, customer_id, total, fecha) VALUES ?`;
        await conn.query(sql, [batch]);
        inserted += batch.length;
        console.log(` + Insertadas ${inserted}/${TOTAL}`);
        batch = [];
      }
    }

    console.log('✅ Seed de orders finalizado.');
  } catch (e) {
    console.error('❌ Error seed orders:', e.message);
    process.exitCode = 1;
  } finally {
    conn.release();
    pool.end().catch(()=>{});
  }
}

main();
