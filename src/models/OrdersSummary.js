const { pool } = require('../config/database');
const { ordersSummarySchema, ordersSummaryUpdateSchema, idSchema } = require('../utils/validation');

class OrdersSummary {
  
  /**
   * Create a new orders summary record
   * @param {Object} summaryData - Summary data
   * @returns {Object} Created summary with ID
   */
  static async create(summaryData) {
    // Validate input data
    const { error, value } = ordersSummarySchema.validate(summaryData);
    if (error) {
      throw new Error(`Validation error: ${error.details[0].message}`);
    }

    const { anio, mes, numero_ventas, maximo, minimo, media, desviacion_tipica } = value;

    try {
      const [result] = await pool.execute(
        'INSERT INTO orders_summary_full (anio, mes, numero_ventas, maximo, minimo, media, desviacion_tipica) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [anio, mes, numero_ventas, maximo, minimo, media, desviacion_tipica]
      );

      return await this.findById(result.insertId);
    } catch (error) {
      throw new Error(`Database error: ${error.message}`);
    }
  }

  /**
   * Find summary by ID
   * @param {number} id - Summary ID
   * @returns {Object|null} Summary data or null if not found
   */
  static async findById(id) {
    // Validate ID
    const { error } = idSchema.validate(id);
    if (error) {
      throw new Error(`Invalid ID: ${error.details[0].message}`);
    }

    try {
      const [rows] = await pool.execute(
        'SELECT * FROM orders_summary_full WHERE id = ?',
        [id]
      );
      
      return rows[0] || null;
    } catch (error) {
      throw new Error(`Database error: ${error.message}`);
    }
  }

  /**
   * Find summary by year and month
   * @param {number} year - Year
   * @param {number} month - Month
   * @returns {Array} Summary data for the specified year and month
   */
  static async findByYearMonth(year, month) {
    try {
      const [rows] = await pool.execute(
        'SELECT * FROM orders_summary_full WHERE anio = ? AND mes = ? ORDER BY id DESC',
        [year, month]
      );
      
      return rows;
    } catch (error) {
      throw new Error(`Database error: ${error.message}`);
    }
  }

  /**
   * Get all summaries with pagination and filtering
   * @param {Object} options - Query options
   * @returns {Object} Summaries data with pagination info
   */
  static async findAll({ page = 1, limit = 20 } = {}) {
    // defaults seguros
    page = Math.max(1, Number(page) || 1);
    limit = Math.min(200, Math.max(1, Number(limit) || 20));
    const offset = (page - 1) * limit;
  
    const c = await pool.getConnection();
    try {
      const [rows] = await c.execute(
        `SELECT * FROM orders_summary_full
         ORDER BY anio DESC, mes DESC
         LIMIT ? OFFSET ?`,
        [Number(limit), Number(offset)]
      );
      const [cr] = await c.execute(`SELECT COUNT(*) AS total FROM orders_summary_full`);
      const total = cr[0].total;
      return { data: rows, page, limit, total, pages: Math.ceil(total / limit) };
    } finally { c.release(); }
  }

  /**
   * Update summary by ID
   * @param {number} id - Summary ID
   * @param {Object} updateData - Data to update
   * @returns {Object|null} Updated summary or null if not found
   */
  static async update(id, updateData) {
    // Validate ID
    const { error: idError } = idSchema.validate(id);
    if (idError) {
      throw new Error(`Invalid ID: ${idError.details[0].message}`);
    }

    // Validate update data
    const { error, value } = ordersSummaryUpdateSchema.validate(updateData);
    if (error) {
      throw new Error(`Validation error: ${error.details[0].message}`);
    }

    // Check if summary exists
    const existingSummary = await this.findById(id);
    if (!existingSummary) {
      return null;
    }

    // Build update query
    const updateFields = Object.keys(value);
    const setClause = updateFields.map(field => `${field} = ?`).join(', ');
    const updateValues = updateFields.map(field => value[field]);

    try {
      await pool.execute(
        `UPDATE orders_summary_full SET ${setClause} WHERE id = ?`,
        [...updateValues, id]
      );

      return await this.findById(id);
    } catch (error) {
      throw new Error(`Database error: ${error.message}`);
    }
  }

  /**
   * Delete summary by ID
   * @param {number} id - Summary ID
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
        'DELETE FROM orders_summary_full WHERE id = ?',
        [id]
      );

      return result.affectedRows > 0;
    } catch (error) {
      throw new Error(`Database error: ${error.message}`);
    }
  }

  /**
   * Get summary statistics by year
   * @param {number} year - Year (optional)
   * @returns {Object} Statistics about summaries
   */
  static async getYearlyStatistics(year = null) {
    let whereClause = '';
    const queryParams = [];

    if (year) {
      whereClause = 'WHERE anio = ?';
      queryParams.push(year);
    }

    try {
      const [rows] = await pool.execute(`
        SELECT 
          anio,
          COUNT(*) as records_count,
          SUM(numero_ventas) as total_sales,
          MAX(maximo) as highest_max,
          MIN(minimo) as lowest_min,
          AVG(media) as avg_mean,
          AVG(desviacion_tipica) as avg_std_dev
        FROM orders_summary_full 
        ${whereClause}
        GROUP BY anio
        ORDER BY anio DESC
      `, queryParams);

      return rows;
    } catch (error) {
      throw new Error(`Database error: ${error.message}`);
    }
  }

  /**
   * Get monthly summary for a specific year
   * @param {number} year - Year
   * @returns {Array} Monthly summaries for the year
   */
  static async getMonthlyByYear(year) {
    try {
      const [rows] = await pool.execute(`
        SELECT 
          mes,
          SUM(numero_ventas) as total_sales,
          MAX(maximo) as highest_max,
          MIN(minimo) as lowest_min,
          AVG(media) as avg_mean,
          AVG(desviacion_tipica) as avg_std_dev,
          COUNT(*) as records_count
        FROM orders_summary_full 
        WHERE anio = ?
        GROUP BY mes
        ORDER BY mes ASC
      `, [year]);

      return rows;
    } catch (error) {
      throw new Error(`Database error: ${error.message}`);
    }
  }

  /**
   * Get top performing months
   * @param {number} limit - Number of top months to return
   * @returns {Array} Top performing months by sales
   */
  static async getTopPerformingMonths(limit = 10) {
    try {
      const [rows] = await pool.execute(`
        SELECT 
          anio,
          mes,
          SUM(numero_ventas) as total_sales,
          MAX(maximo) as highest_max,
          AVG(media) as avg_mean
        FROM orders_summary_full 
        GROUP BY anio, mes
        ORDER BY total_sales DESC
        LIMIT ?
      `, [limit]);

      return rows;
    } catch (error) {
      throw new Error(`Database error: ${error.message}`);
    }
  }
}

module.exports = OrdersSummary;
