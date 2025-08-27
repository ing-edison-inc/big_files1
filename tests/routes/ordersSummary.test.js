const request = require('supertest');
const app = require('../../index');

describe('Orders Summary API Routes', () => {
  const testSummary = {
    anio: 9999,
    mes: 12,
    numero_ventas: 555,
    maximo: 8888.88,
    minimo: 111.11,
    media: 3333.33,
    desviacion_tipica: 1111.11
  };

  let createdSummaryId;

  describe('POST /api/orders-summary', () => {
    test('should create a new orders summary', async () => {
      const response = await request(app)
        .post('/api/orders-summary')
        .send(testSummary)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(response.body.data.anio).toBe(testSummary.anio);
      expect(response.body.data.mes).toBe(testSummary.mes);
      expect(response.body.data.id).toBeDefined();
      
      createdSummaryId = response.body.data.id;
    });

    test('should return 400 for invalid data', async () => {
      const invalidSummary = { anio: 9999 };
      
      const response = await request(app)
        .post('/api/orders-summary')
        .send(invalidSummary)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Validation error');
    });

    test('should return 400 for invalid year', async () => {
      const invalidSummary = {
        ...testSummary,
        anio: 1800
      };
      
      const response = await request(app)
        .post('/api/orders-summary')
        .send(invalidSummary)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Validation error');
    });
  });

  describe('GET /api/orders-summary', () => {
    test('should get all summaries with pagination', async () => {
      const response = await request(app)
        .get('/api/orders-summary?page=1&limit=5&year=9999')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(response.body.data.data).toBeDefined();
      expect(response.body.data.pagination).toBeDefined();
      expect(Array.isArray(response.body.data.data)).toBe(true);
    });

    test('should filter summaries by year', async () => {
      const response = await request(app)
        .get('/api/orders-summary?year=9999')
        .expect(200);

      expect(response.body.success).toBe(true);
      response.body.data.data.forEach(summary => {
        expect(summary.anio).toBe(9999);
      });
    });

    test('should filter summaries by month', async () => {
      const response = await request(app)
        .get('/api/orders-summary?year=9999&month=12')
        .expect(200);

      expect(response.body.success).toBe(true);
      response.body.data.data.forEach(summary => {
        expect(summary.anio).toBe(9999);
        expect(summary.mes).toBe(12);
      });
    });
  });

  describe('GET /api/orders-summary/:id', () => {
    test('should get summary by ID', async () => {
      const response = await request(app)
        .get(`/api/orders-summary/${createdSummaryId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(response.body.data.id).toBe(createdSummaryId);
    });

    test('should return 404 for non-existent summary', async () => {
      const response = await request(app)
        .get('/api/orders-summary/999999')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Orders summary not found');
    });

    test('should return 400 for invalid ID', async () => {
      const response = await request(app)
        .get('/api/orders-summary/invalid')
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Invalid ID');
    });
  });

  describe('GET /api/orders-summary/year/:year/month/:month', () => {
    test('should get summaries by year and month', async () => {
      const response = await request(app)
        .get('/api/orders-summary/year/9999/month/12')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(Array.isArray(response.body.data)).toBe(true);
    });
  });

  describe('GET /api/orders-summary/year/:year', () => {
    test('should get monthly summary for year', async () => {
      const response = await request(app)
        .get('/api/orders-summary/year/9999')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(Array.isArray(response.body.data)).toBe(true);
    });
  });

  describe('PUT /api/orders-summary/:id', () => {
    test('should update summary', async () => {
      const updateData = { numero_ventas: 777 };
      
      const response = await request(app)
        .put(`/api/orders-summary/${createdSummaryId}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(response.body.data.numero_ventas).toBe(777);
    });

    test('should return 404 for non-existent summary', async () => {
      const response = await request(app)
        .put('/api/orders-summary/999999')
        .send({ numero_ventas: 100 })
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Orders summary not found');
    });

    test('should return 400 for invalid data', async () => {
      const response = await request(app)
        .put(`/api/orders-summary/${createdSummaryId}`)
        .send({ mes: 15 })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Validation error');
    });
  });

  describe('GET /api/orders-summary/statistics', () => {
    test('should get yearly statistics', async () => {
      const response = await request(app)
        .get('/api/orders-summary/statistics')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    test('should get statistics for specific year', async () => {
      const response = await request(app)
        .get('/api/orders-summary/statistics?year=9999')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(Array.isArray(response.body.data)).toBe(true);
    });
  });

  describe('GET /api/orders-summary/top-months', () => {
    test('should get top performing months', async () => {
      const response = await request(app)
        .get('/api/orders-summary/top-months?limit=5')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeLessThanOrEqual(5);
    });
  });

  describe('DELETE /api/orders-summary/:id', () => {
    test('should delete summary', async () => {
      const response = await request(app)
        .delete(`/api/orders-summary/${createdSummaryId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Orders summary deleted successfully');
    });

    test('should return 404 for non-existent summary', async () => {
      const response = await request(app)
        .delete('/api/orders-summary/999999')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Orders summary not found');
    });

    test('should return 400 for invalid ID', async () => {
      const response = await request(app)
        .delete('/api/orders-summary/invalid')
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Invalid ID');
    });
  });
});
