/* Seed de tabla: orders_summary_full */
const { pool } = require('../config/database');
require('dotenv').config();

const START_YEAR = Number(process.env.SEED_SUM_START_YEAR || 2023);
const END_YEAR   = Number(process.env.SEED_SUM_END_YEAR   || 2024);

function twoDecimals(n) { return Number(n.toFixed(2)); }

async function main() {
  const conn = await pool.getConnection();
  try {
    // Asegurar tabla
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS orders_summary_full (
        id INT PRIMARY KEY AUTO_INCREMENT,
        anio INT NOT NULL,
        mes INT NOT NULL,
        numero_ventas INT NOT NULL,
        maximo DECIMAL(12,2) NULL,
        minimo DECIMAL(12,2) NULL,
        media DECIMAL(12,2) NULL,
        desviacion_tipica DECIMAL(12,2) NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uk_summary_year_month (anio, mes)
      )
    `);

    console.log(`Seeding resumen mensual ${START_YEAR}..${END_YEAR}...`);
    const sql = `
      INSERT INTO orders_summary_full
        (anio, mes, numero_ventas, maximo, minimo, media, desviacion_tipica)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        numero_ventas = VALUES(numero_ventas),
        maximo = VALUES(maximo),
        minimo = VALUES(minimo),
        media  = VALUES(media),
        desviacion_tipica = VALUES(desviacion_tipica)
    `;

    for (let year = START_YEAR; year <= END_YEAR; year++) {
      for (let month = 1; month <= 12; month++) {
        const ventas = Math.floor(Math.random() * 900) + 100;       // 100..999
        const min = twoDecimals(Math.random() * 40 + 10);           // 10..50
        const max = twoDecimals(min + Math.random() * 400 + 50);    // min+50..min+450
        const media = twoDecimals((min + max) / 2);
        const desv = twoDecimals((max - min) / 6);

        await conn.execute(sql, [year, month, ventas, max, min, media, desv]);
        process.stdout.write(` + ${year}-${String(month).padStart(2,'0')}\r`);
      }
    }
    console.log('\n✅ Seed de orders_summary_full finalizado.');
  } catch (e) {
    console.error('❌ Error seed summary:', e.message);
    process.exitCode = 1;
  } finally {
    conn.release();
    pool.end().catch(()=>{});
  }
}

main();
