const express = require('express');
const OrdersSummary = require('../models/OrdersSummary');
const router = express.Router();

const ok = (res, data, message = 'OK', status = 200) => res.status(status).json({ success: true, message, data });
const fail = (res, err, status = 500) => res.status(status).json({ success: false, error: err.message });

router.get('/', async (req, res) => {
  try { const { page, limit } = req.query; ok(res, await OrdersSummary.findAll({ page, limit })); }
  catch (e) { fail(res, e); }
});

router.get('/:id', async (req, res) => {
  try { const row = await OrdersSummary.findById(req.params.id); return row ? ok(res, row) : fail(res, new Error('Not found'), 404); }
  catch (e) { fail(res, e, e.message === 'Invalid ID' ? 400 : 500); }
});

router.post('/', async (req, res) => {
  try { ok(res, await OrdersSummary.create(req.body), 'Created', 201); }
  catch (e) { fail(res, e, e.message.startsWith('Validation') ? 400 : 500); }
});

router.patch('/:id', async (req, res) => {
  try { const out = await OrdersSummary.update(req.params.id, req.body); return out ? ok(res, out, 'Updated') : fail(res, new Error('Not found'), 404); }
  catch (e) { fail(res, e, e.message === 'Invalid ID' || e.message.startsWith('Validation') ? 400 : 500); }
});

router.delete('/:id', async (req, res) => {
  try { const del = await OrdersSummary.remove(req.params.id); return del ? ok(res, null, 'Deleted', 204) : fail(res, new Error('Not found'), 404); }
  catch (e) { fail(res, e, e.message === 'Invalid ID' ? 400 : 500); }
});

module.exports = router;

