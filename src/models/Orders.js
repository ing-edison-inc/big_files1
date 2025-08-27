const { pool } = require('../config/database');
const { orderSchema, orderUpdateSchema, idSchema } = require('../utils/validation');

class Orders {
  
  /**
   * Create a new order
   * @param {Object} orderData - Order data
   * @returns {Object} Created order with ID
   */
  static async create(orderData) {
    // Validate input data
    const { error, value } = orderSchema.validate(orderData);
    if (error) {
      throw new Error(`Validation error: ${error.details[0].message}`);
    }

    const { order_id, customer_id, total, fecha } = value;

    try {
      const [result] = await pool.execute(
        'INSERT INTO orders (order_id, customer_id, total, fecha) VALUES (?, ?, ?, ?)',
        [order_id, customer_id, total, fecha]
      );

      return await this.findById(result.insertId);
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        throw new Error(`Order with order_id '${order_id}' already exists`);
      }
      throw new Error(`Database error: ${error.message}`);
    }
  }

  /**
   * Find order by ID
   * @param {number} id - Order ID
   * @returns {Object|null} Order data or null if not found
   */
  static async findById(id) {
    // Validate ID
    const { error } = idSchema.validate(id);
    if (error) {
      throw new Error(`Invalid ID: ${error.details[0].message}`);
    }

    try {
      const [rows] = await pool.execute(
        'SELECT * FROM orders WHERE id = ?',
        [id]
      );
      
      return rows[0] || null;
    } catch (error) {
      throw new Error(`Database error: ${error.message}`);
    }
  }

  /**
   * Find order by order_id
   * @param {string} orderId - Order ID string
   * @returns {Object|null} Order data or null if not found
   */
  static async findByOrderId(orderId) {
    try {
      const [rows] = await pool.execute(
        'SELECT * FROM orders WHERE order_id = ?',
        [orderId]
      );
      
      return rows[0] || null;
    } catch (error) {
      throw new Error(`Database error: ${error.message}`);
    }
  }

  /**
   * Get all orders with pagination and filtering
   * @param {Object} options - Query options
   * @returns {Object} Orders data with pagination info
   */
  static async findAll({ page = 1, limit = 20 } = {}) {
    page = Math.max(1, Number(page) || 1);
    limit = Math.min(200, Math.max(1, Number(limit) || 20));
    const offset = (page - 1) * limit;
  
    const conn = await pool.getConnection();
    try {
      const [rows] = await conn.execute(
        `SELECT * FROM orders
         ORDER BY id DESC
         LIMIT ? OFFSET ?`,
        [Number(limit), Number(offset)]
      );
      const [cRows] = await conn.execute(`SELECT COUNT(*) AS total FROM orders`);
      const total = cRows[0].total;
      return { data: rows, page, limit, total, pages: Math.ceil(total / limit) };
    } finally { conn.release(); }
  }

  static async findAllWithFilters({ page = 1, limit = 20, customer_id, dateFrom, dateTo, sortBy = 'fecha', sortOrder = 'DESC' }) {
    // Validate pagination parameters
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(Math.max(1, parseInt(limit)), 100); // Max 100 records per page
    const offset = (pageNum - 1) * limitNum;

    // Build WHERE clause
    let whereClause = 'WHERE 1=1';
    const queryParams = [];

    if (customer_id) {
      whereClause += ' AND customer_id = ?';
      queryParams.push(customer_id);
    }

    if (dateFrom) {
      whereClause += ' AND fecha >= ?';
      queryParams.push(dateFrom);
    }

    if (dateTo) {
      whereClause += ' AND fecha <= ?';
      queryParams.push(dateTo);
    }

    // Validate sort parameters
    const allowedSortFields = ['id', 'order_id', 'customer_id', 'total', 'fecha', 'created_at'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'fecha';
    const sortDirection = ['ASC', 'DESC'].includes(sortOrder.toUpperCase()) ? sortOrder.toUpperCase() : 'DESC';

    try {
      // Get total count
      const [countRows] = await pool.execute(
        `SELECT COUNT(*) as total FROM orders ${whereClause}`,
        queryParams
      );
      const total = countRows[0].total;

      // Get paginated data
      const [rows] = await pool.execute(
        `SELECT * FROM orders ${whereClause} ORDER BY ${sortField} ${sortDirection} LIMIT ? OFFSET ?`,
        [...queryParams, limitNum, offset]
      );

      return {
        data: rows,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum)
        }
      };
    } catch (error) {
      throw new Error(`Database error: ${error.message}`);
    }
  }

  /**
   * Update order by ID
   * @param {number} id - Order ID
   * @param {Object} updateData - Data to update
   * @returns {Object|null} Updated order or null if not found
   */
  static async update(id, updateData) {
    // Validate ID
    const { error: idError } = idSchema.validate(id);
    if (idError) {
      throw new Error(`Invalid ID: ${idError.details[0].message}`);
    }

    // Validate update data
    const { error, value } = orderUpdateSchema.validate(updateData);
    if (error) {
      throw new Error(`Validation error: ${error.details[0].message}`);
    }

    // Check if order exists
    const existingOrder = await this.findById(id);
    if (!existingOrder) {
      return null;
    }

    // Build update query
    const updateFields = Object.keys(value);
    const setClause = updateFields.map(field => `${field} = ?`).join(', ');
    const updateValues = updateFields.map(field => value[field]);

    try {
      await pool.execute(
        `UPDATE orders SET ${setClause} WHERE id = ?`,
        [...updateValues, id]
      );

      return await this.findById(id);
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        throw new Error(`Order with order_id '${value.order_id}' already exists`);
      }
      throw new Error(`Database error: ${error.message}`);
    }
  }

  /**
   * Delete order by ID
   * @param {number} id - Order ID
   * @returns {boolean} True if deleted, false if not found
   */
  static async delete(id) {
    // Validate ID
    const { error } = idSchema.validate(id);
    if (error) {
      throw new Error(`Invalid ID: ${error.details[0].message}`);
    }

    try {
      const [result] = await pool.execute(
        'DELETE FROM orders WHERE id = ?',
        [id]
      );

      return result.affectedRows > 0;
    } catch (error) {
      throw new Error(`Database error: ${error.message}`);
    }
  }

  /**
   * Get orders statistics
   * @returns {Object} Statistics about orders
   */
  static async getStatistics() {
    try {
      const [rows] = await pool.execute(`
        SELECT 
          COUNT(*) as total_orders,
          MIN(total) as min_order_value,
          MAX(total) as max_order_value,
          AVG(total) as avg_order_value,
          SUM(total) as total_value,
          COUNT(DISTINCT customer_id) as unique_customers
        FROM orders
      `);

      return rows[0];
    } catch (error) {
      throw new Error(`Database error: ${error.message}`);
    }
  }
}

module.exports = Orders;
