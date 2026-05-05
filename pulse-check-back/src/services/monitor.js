const axios = require('axios');
const cron = require('node-cron');
const redis = require('../config/redis'); // Importamos la configuración que creamos

const projects = [
  { name: 'TaskMaster', url: 'https://tu-taskmaster.com' },
  { name: 'ViralChallenge', url: 'https://tu-viral.com' },
  { name: 'SmartRecruit', url: 'https://smart-recruit-kappa.vercel.app/' },
  { name: 'Portfolio', url: 'https://pablo-duenas.github.io/Portafolio/' }
];

/**
 * Función principal que inicia el monitoreo.
 * @param {Object} io - Instancia de Socket.io para emitir cambios en tiempo real.
 */
const startMonitor = (io) => {
  
  const checkHealth = async () => {
    console.log(`\n--- Pulso de monitoreo: ${new Date().toLocaleTimeString()} ---`);

    for (const project of projects) {
      const start = Date.now();

      try {
        // Hacemos el ping
        const response = await axios.get(project.url, { 
          timeout: 8000,
          headers: { 'User-Agent': 'PulseCheck-Monitor/1.0' } 
        });
        
        const latency = Date.now() - start;

        const metrics = {
          name: project.name,
          status: response.status,
          latency: latency, // Guardamos número para facilitar gráficas después
          lastCheck: new Date().toISOString(),
          online: true
        };

        // 1. Guardar estado actual en Redis (String)
        await redis.set(`status:${project.name}`, JSON.stringify(metrics));

        // 2. Guardar en el historial (List) - Máximo 50 registros
        await redis.lpush(`history:${project.name}`, JSON.stringify(metrics));
        await redis.ltrim(`history:${project.name}`, 0, 49);

        // 3. Emitir por WebSockets si el servidor está activo
        if (io) {
          io.emit('pulse-update', metrics);
        }

        console.log(`✅ ${project.name}: UP (${latency}ms)`);

      } catch (error) {
        const errorMetrics = {
          name: project.name,
          status: error.response?.status || 500,
          latency: null,
          lastCheck: new Date().toISOString(),
          online: false,
          error: error.message
        };

        // Guardar error en Redis y avisar al Front
        await redis.set(`status:${project.name}`, JSON.stringify(errorMetrics));
        if (io) io.emit('pulse-update', errorMetrics);

        console.log(`❌ ${project.name}: DOWN - ${error.message}`);
      }
    }
  };

  // Programar: Cada minuto
  cron.schedule('* * * * *', checkHealth);

  // Ejecución inmediata al arrancar el servidor
  checkHealth();
};

module.exports = { startMonitor };