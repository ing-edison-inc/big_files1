const request = require('supertest');
const app = require('../../index');

describe('Orders API Routes', () => {
  const testOrder = {
    order_id: 'TEST_API_123',
    customer_id: 99999,
    total: 1234.56,
    fecha: '2023-12-01T10:00:00Z'
  };

  let createdOrderId;

  describe('POST /api/orders', () => {
    test('should create a new order', async () => {
      const response = await request(app)
        .post('/api/orders')
        .send(testOrder)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(response.body.data.order_id).toBe(testOrder.order_id);
      expect(response.body.data.id).toBeDefined();
      
      createdOrderId = response.body.data.id;
    });

    test('should return 400 for invalid data', async () => {
      const invalidOrder = { order_id: 'TEST_INVALID' };
      
      const response = await request(app)
        .post('/api/orders')
        .send(invalidOrder)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Validation error');
    });

    test('should return 400 for duplicate order_id', async () => {
      // First create an order
      await request(app)
        .post('/api/orders')
        .send({
          ...testOrder,
          order_id: 'TEST_DUPLICATE'
        })
        .expect(201);

      // Try to create another with same order_id
      const response = await request(app)
        .post('/api/orders')
        .send({
          ...testOrder,
          order_id: 'TEST_DUPLICATE'
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('already exists');
    });
  });

  describe('GET /api/orders', () => {
    test('should get all orders with pagination', async () => {
      const response = await request(app)
        .get('/api/orders?page=1&limit=5')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(response.body.data.data).toBeDefined();
      expect(response.body.data.pagination).toBeDefined();
      expect(Array.isArray(response.body.data.data)).toBe(true);
    });

    test('should filter orders by customer_id', async () => {
      const response = await request(app)
        .get('/api/orders?customer_id=99999')
        .expect(200);

      expect(response.body.success).toBe(true);
      response.body.data.data.forEach(order => {
        expect(order.customer_id).toBe(99999);
      });
    });
  });

  describe('GET /api/orders/:id', () => {
    test('should get order by ID', async () => {
      const response = await request(app)
        .get(`/api/orders/${createdOrderId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(response.body.data.id).toBe(createdOrderId);
    });

    test('should return 404 for non-existent order', async () => {
      const response = await request(app)
        .get('/api/orders/999999')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Order not found');
    });

    test('should return 400 for invalid ID', async () => {
      const response = await request(app)
        .get('/api/orders/invalid')
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Invalid ID');
    });
  });

  describe('GET /api/orders/order-id/:orderId', () => {
    test('should get order by order_id', async () => {
      const response = await request(app)
        .get('/api/orders/order-id/TEST_API_123')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(response.body.data.order_id).toBe('TEST_API_123');
    });

    test('should return 404 for non-existent order_id', async () => {
      const response = await request(app)
        .get('/api/orders/order-id/NON_EXISTENT')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Order not found');
    });
  });

  describe('PUT /api/orders/:id', () => {
    test('should update order', async () => {
      const updateData = { total: 9999.99 };
      
      const response = await request(app)
        .put(`/api/orders/${createdOrderId}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(parseFloat(response.body.data.total)).toBe(9999.99);
    });

    test('should return 404 for non-existent order', async () => {
      const response = await request(app)
        .put('/api/orders/999999')
        .send({ total: 100 })
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Order not found');
    });

    test('should return 400 for invalid data', async () => {
      const response = await request(app)
        .put(`/api/orders/${createdOrderId}`)
        .send({ total: -100 })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Validation error');
    });
  });

  describe('GET /api/orders/statistics', () => {
    test('should get orders statistics', async () => {
      const response = await request(app)
        .get('/api/orders/statistics')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(response.body.data.total_orders).toBeDefined();
      expect(response.body.data.min_order_value).toBeDefined();
      expect(response.body.data.max_order_value).toBeDefined();
      expect(response.body.data.avg_order_value).toBeDefined();
      expect(response.body.data.total_value).toBeDefined();
      expect(response.body.data.unique_customers).toBeDefined();
    });
  });

  describe('DELETE /api/orders/:id', () => {
    test('should delete order', async () => {
      const response = await request(app)
        .delete(`/api/orders/${createdOrderId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Order deleted successfully');
    });

    test('should return 404 for non-existent order', async () => {
      const response = await request(app)
        .delete('/api/orders/999999')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Order not found');
    });

    test('should return 400 for invalid ID', async () => {
      const response = await request(app)
        .delete('/api/orders/invalid')
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Invalid ID');
    });
  });
});
