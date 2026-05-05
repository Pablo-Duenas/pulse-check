require('dotenv').config();
const Redis = require('ioredis');

// Usamos la URL que definiste en el .env
const redis = new Redis(process.env.REDIS_URL); 

redis.on('connect', () => {
  console.log('🚀 Conectado exitosamente a Redis Cloud');
});

redis.on('error', (err) => {
  console.error('❌ Error de conexión en Redis Cloud:', err);
});

module.exports = redis;