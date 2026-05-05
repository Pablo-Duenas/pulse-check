import { useState, useEffect } from 'react';
import { io, Socket } from 'socket.io-client';
import ProjectCard from './ProjectCard';
import type { Project } from './types'; // Importamos la interfaz que creamos antes

// Definimos que el estado es un objeto donde la clave es un string y el valor es un Project
type ProjectsState = { [key: string]: Project };

// Tipamos la instancia del socket
const socket: Socket = io('http://localhost:3001');

function App() {
  // 1. Empezamos con un estado vacío
  const [projects, setProjects] = useState<ProjectsState>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 2. Función para obtener los proyectos iniciales del Backend
    const fetchInitialProjects = async () => {
      try {
        const response = await fetch('http://localhost:3001/services/monitor');
        const data: Project[] = await response.json();
        
        // Convertimos el Array de proyectos en el objeto que usa nuestro estado
        const initialMap: ProjectsState = {};
        data.forEach(p => {
          initialMap[p.name] = { ...p, online: false }; // Empezamos en false hasta que llegue el primer socket
        });
        
        setProjects(initialMap);
        setLoading(false);
      } catch (error) {
        console.error("Error cargando proyectos:", error);
        setLoading(false);
      }
    };

    fetchInitialProjects();

    // 3. Tu lógica de Socket actual se mantiene igual
    socket.on('pulse-update', (data: Project) => {
      setProjects((prev) => ({
        ...prev,
        [data.name]: data
      }));
    });

    return () => { socket.off('pulse-update'); };
  }, []);

  if (loading) return (
    <div className="bg-black h-screen flex items-center justify-center text-cyber font-mono animate-pulse">
      LOADING SYSTEMS...
    </div>
  );

  return (
    <div className="min-h-screen bg-[#000] text-white p-4 sm:p-8 font-['Urbanist']">
      <header className="max-w-6xl mx-auto mb-8 sm:mb-12 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tighter">
            PULSE<span className="text-cyber">CHECK</span>
          </h1>
          <p className="text-gray-500 mt-2 text-sm sm:text-base">
            Sistemas de monitoreo en tiempo real
          </p>
        </div>
        
        {/* Badge de conexión optimizado para móvil */}
        <div className="flex items-center gap-2 text-cyber text-[10px] sm:text-xs font-mono border border-cyber/30 px-3 py-1 rounded-full">
          <div className="w-1.5 h-1.5 bg-cyber rounded-full animate-pulse" />
          SOCKET CONNECTED
        </div>
      </header>

      {/* Grid responsivo mejorado */}
      <main className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {Object.values(projects).map((project) => (
          <ProjectCard key={project.name} project={project} />
        ))}
      </main>

      <footer className="max-w-6xl mx-auto mt-12 sm:mt-20 pt-8 border-t border-white/10 text-center text-gray-600 text-[10px] tracking-widest uppercase">
        &copy; 2026 PulseCheck Infrastructure Monitor
      </footer>
    </div>
  );
}

export default App;