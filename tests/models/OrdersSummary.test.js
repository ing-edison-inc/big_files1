const { pool } = require('../config/database');
const { ordersSummarySchema, ordersSummaryUpdateSchema, idSchema } = require('../utils/validation');

class OrdersSummary {
  static async create(data) {
    const { error, value } = ordersSummarySchema.validate(data);
    if (error) throw new Error(`Validation error: ${error.details[0].message}`);

    const sql = `INSERT INTO orders_summary_full (anio, mes, numero_ventas, maximo, minimo, media, desviacion_tipica)
                 VALUES (?, ?, ?, ?, ?, ?, ?)`;
    const params = [
      value.anio, value.mes, value.numero_ventas,
      value.maximo, value.minimo, value.media, value.desviacion_tipica
    ];

    const c = await pool.getConnection();
    try {
      const [r] = await c.execute(sql, params);
      return { id: r.insertId, ...value };
    } finally { c.release(); }
  }

  static async findAll({ page = 1, limit = 20 } = {}) {
    page = Math.max(1, Number(page)); limit = Math.min(200, Math.max(1, Number(limit)));
    const offset = (page - 1) * limit;

    const c = await pool.getConnection();
    try {
      const [rows] = await c.execute(
        `SELECT * FROM orders_summary_full ORDER BY anio DESC, mes DESC LIMIT ? OFFSET ?`,
        [limit, offset]
      );
      const [cr] = await c.execute(`SELECT COUNT(*) AS total FROM orders_summary_full`);
      const total = cr[0].total;
      return { data: rows, page, limit, total, pages: Math.ceil(total / limit) };
    } finally { c.release(); }
  }

  static async findById(id) {
    if (idSchema.validate(id).error) throw new Error('Invalid ID');
    const c = await pool.getConnection();
    try {
      const [rows] = await c.execute(`SELECT * FROM orders_summary_full WHERE id = ?`, [id]);
      return rows[0] || null;
    } finally { c.release(); }
  }

  static async update(id, data) {
    if (idSchema.validate(id).error) throw new Error('Invalid ID');
    const { error, value } = ordersSummaryUpdateSchema.validate(data);
    if (error) throw new Error(`Validation error: ${error.details[0].message}`);

    const fields = [], params = [];
    for (const [k, v] of Object.entries(value)) { fields.push(`${k} = ?`); params.push(v); }
    if (!fields.length) throw new Error('Nothing to update');
    params.push(id);

    const c = await pool.getConnection();
    try {
      const [r] = await c.execute(`UPDATE orders_summary_full SET ${fields.join(', ')} WHERE id = ?`, params);
      if (r.affectedRows === 0) return null;
      return await this.findById(id);
    } finally { c.release(); }
  }

  static async remove(id) {
    if (idSchema.validate(id).error) throw new Error('Invalid ID');
    const c = await pool.getConnection();
    try {
      const [r] = await c.execute(`DELETE FROM orders_summary_full WHERE id = ?`, [id]);
      return r.affectedRows > 0;
    } finally { c.release(); }
  }
}
module.exports = OrdersSummary;

