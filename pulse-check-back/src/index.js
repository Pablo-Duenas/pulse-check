require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const redis = require('./config/redis');
const { startMonitor } = require('./services/monitor');// Importa la lista de proyectos desde donde la tengas definida
const { PROJECTS } = require('./services/monitor'); 



const app = express();
app.use(cors());

// --- 1. DEFINICIÓN DE RUTAS (Siempre antes del listen) ---

// Ruta básica
app.get('/health', (req, res) => {
  res.json({ status: 'API is running' });
});

// Ruta de prueba rápida para SmartRecruit
app.get('/test-data', async (req, res) => {
  try {
    const data = await redis.get('status:SmartRecruit');
    if (!data) {
      return res.status(404).json({ message: "No hay datos aún. Espera el primer ping del monitor." });
    }
    res.json(JSON.parse(data));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Endpoint para el historial (lo usará tu futuro Frontend)
app.get('/metrics/:project', async (req, res) => {
  try {
    const { project } = req.params;
    const history = await redis.lrange(`history:${project}`, 0, 49);
    res.json(history.map(item => JSON.parse(item)));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
app.get('/services/monitor', (req, res) => {
  try {
    // Intentamos usar los proyectos del monitor
    const { PROJECTS } = require('./monitor'); 
    console.log("Proyectos cargados desde monitor.js");
    res.json(PROJECTS);
  } catch (error) {
    console.error("⚠️ Error crítico al importar monitor.js:", error.message);
    
    // Si falla, enviamos una lista de emergencia para que el Front no de error 500
    const fallbackProjects = [
      { name: 'TaskMaster', url: '...' },
      { name: 'SmartRecruit', url: '...' }
    ];
    res.json(fallbackProjects);
  }
});

// --- 2. CONFIGURACIÓN DE SERVIDORES ---

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173", // URL exacta de tu Frontend (Vite suele usar la 5173)
    methods: ["GET", "POST"]
  }
});

// Arrancar el monitor pasando el socket
startMonitor(io);

const PORT = process.env.PORT || 3001;

// --- 3. ARRANCAR (Al final de todo) ---
server.listen(PORT, () => {
  console.log(`🚀 Servidor PulseCheck corriendo en puerto ${PORT}`);
  console.log(`🔗 Prueba el monitor en: http://localhost:${PORT}/test-data`);
});