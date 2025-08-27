const { pool } = require('../config/database');
const { orderSchema, orderUpdateSchema, idSchema } = require('../utils/validation');

class Orders {
  static async create(data) {
    const { error, value } = orderSchema.validate(data);
    if (error) throw new Error(`Validation error: ${error.details[0].message}`);
    const { order_id, customer_id, total, fecha } = value;

    const sql = `INSERT INTO orders (order_id, customer_id, total, fecha) VALUES (?, ?, ?, ?)`;
    const conn = await pool.getConnection();
    try {
      const [r] = await conn.execute(sql, [order_id, customer_id, total, new Date(fecha)]);
      return { id: r.insertId, ...value };
    } finally { conn.release(); }
  }

  static async findAll({ page = 1, limit = 20 } = {}) {
    page = Math.max(1, Number(page)); limit = Math.min(200, Math.max(1, Number(limit)));
    const offset = (page - 1) * limit;

    const conn = await pool.getConnection();
    try {
      const [rows] = await conn.execute(`SELECT * FROM orders ORDER BY id DESC LIMIT ? OFFSET ?`, [limit, offset]);
      const [cRows] = await conn.execute(`SELECT COUNT(*) AS total FROM orders`);
      const total = cRows[0].total;
      return { data: rows, page, limit, total, pages: Math.ceil(total / limit) };
    } finally { conn.release(); }
  }

  static async findById(id) {
    if (idSchema.validate(id).error) throw new Error('Invalid ID');
    const conn = await pool.getConnection();
    try {
      const [rows] = await conn.execute(`SELECT * FROM orders WHERE id = ?`, [id]);
      return rows[0] || null;
    } finally { conn.release(); }
  }

  static async update(id, data) {
    if (idSchema.validate(id).error) throw new Error('Invalid ID');
    const { error, value } = orderUpdateSchema.validate(data);
    if (error) throw new Error(`Validation error: ${error.details[0].message}`);

    const fields = [], params = [];
    for (const [k, v] of Object.entries(value)) {
      fields.push(`${k} = ?`); params.push(k === 'fecha' ? new Date(v) : v);
    }
    if (!fields.length) throw new Error('Nothing to update');
    params.push(id);

    const conn = await pool.getConnection();
    try {
      const [r] = await conn.execute(`UPDATE orders SET ${fields.join(', ')} WHERE id = ?`, params);
      if (r.affectedRows === 0) return null;
      return await this.findById(id);
    } finally { conn.release(); }
  }

  static async remove(id) {
    if (idSchema.validate(id).error) throw new Error('Invalid ID');
    const conn = await pool.getConnection();
    try {
      const [r] = await conn.execute(`DELETE FROM orders WHERE id = ?`, [id]);
      return r.affectedRows > 0;
    } finally { conn.release(); }
  }
}
module.exports = Orders;

