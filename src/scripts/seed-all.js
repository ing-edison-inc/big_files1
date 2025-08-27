/* Ejecuta ambos seeds en secuencia */
require('dotenv').config();
(async () => {
  console.log('==> Seed ORDERS');
  await require('./seed-orders'); // por ser CJS, require ejecuta el script
  console.log('==> Seed SUMMARY');
  await require('./seed-summary');
})();
