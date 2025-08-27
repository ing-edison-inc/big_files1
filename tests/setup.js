const { pool } = require('../src/config/database');

// Set test timeout
jest.setTimeout(30000);

// Clean up database before each test
beforeEach(async () => {
  try {
    // Clear test data
    await pool.execute('DELETE FROM orders WHERE order_id LIKE "TEST%"');
    await pool.execute('DELETE FROM orders_summary_full WHERE anio = 9999');
  } catch (error) {
    console.error('Setup error:', error.message);
  }
});

// Close database connection after all tests
afterAll(async () => {
  try {
    // Final cleanup
    await pool.execute('DELETE FROM orders WHERE order_id LIKE "TEST%"');
    await pool.execute('DELETE FROM orders_summary_full WHERE anio = 9999');
    
    // Close the connection pool
    await pool.end();
  } catch (error) {
    console.error('Teardown error:', error.message);
  }
});
