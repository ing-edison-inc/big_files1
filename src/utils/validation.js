const Joi = require('joi');

// Orders
const orderSchema = Joi.object({
  order_id: Joi.string().trim().min(1).max(50).required(),
  customer_id: Joi.number().integer().positive().required(),
  total: Joi.number().precision(2).positive().required(),
  fecha: Joi.alternatives().try(
    Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/),
    Joi.date().iso()
  ).required()
});

const orderUpdateSchema = Joi.object({
  order_id: Joi.string().trim().min(1).max(50),
  customer_id: Joi.number().integer().positive(),
  total: Joi.number().precision(2).positive(),
  fecha: Joi.alternatives().try(
    Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/),
    Joi.date().iso()
  )
}).min(1);

// Monthly summary
const ordersSummarySchema = Joi.object({
  anio: Joi.number().integer().min(1900).max(9999).required(),
  mes: Joi.number().integer().min(1).max(12).required(),
  numero_ventas: Joi.number().integer().min(0).required(),
  maximo: Joi.number().precision(2).min(0).allow(null),
  minimo: Joi.number().precision(2).min(0).allow(null),
  media: Joi.number().precision(2).min(0).allow(null),
  desviacion_tipica: Joi.number().precision(2).min(0).allow(null)
});

const ordersSummaryUpdateSchema = Joi.object({
  anio: Joi.number().integer().min(1900).max(9999),
  mes: Joi.number().integer().min(1).max(12),
  numero_ventas: Joi.number().integer().min(0),
  maximo: Joi.number().precision(2).min(0).allow(null),
  minimo: Joi.number().precision(2).min(0).allow(null),
  media: Joi.number().precision(2).min(0).allow(null),
  desviacion_tipica: Joi.number().precision(2).min(0).allow(null)
}).min(1);

const idSchema = Joi.number().integer().positive().required();

module.exports = {
  orderSchema,
  orderUpdateSchema,
  ordersSummarySchema,
  ordersSummaryUpdateSchema,
  idSchema
};

