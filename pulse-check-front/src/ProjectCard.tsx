import { motion } from 'framer-motion';
import { Activity, Globe, Zap } from 'lucide-react';
import type { Project } from './types';

const ProjectCard = ({ project }: { project: Project }) => {
  const isOnline = project.online;

  return (
    <motion.div
      // Animación de "shake" y escala cuando cambia el estado o llega un ping
      key={project.lastCheck} 
      initial={{ scale: 1 }}
      animate={{ 
        scale: [1, 1.02, 1],
        x: isOnline ? 0 : [0, -2, 2, -2, 2, 0] 
      }}
      transition={{ duration: 0.3 }}
      className={`relative bg-[#111] border-2 ${isOnline ? 'border-cyber/30' : 'border-red-500/50'} p-6 rounded-2xl overflow-hidden shadow-2xl`}
    >
      {/* Efecto de destello de fondo */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.2, 0] }}
        className={`absolute inset-0 ${isOnline ? 'bg-cyber' : 'bg-red-600'}`}
      />

      <div className="relative z-10">
        <div className="flex justify-between items-start mb-4">
          <div className="p-3 bg-[#1a1a1a] rounded-lg">
            <Globe className={isOnline ? 'text-cyber' : 'text-red-500'} size={24} />
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-tighter ${
            isOnline ? 'bg-cyber/10 text-cyber' : 'bg-red-500/10 text-red-500'
          }`}>
            {isOnline ? 'Live' : 'Offline'}
          </span>
        </div>

        <h3 className="text-xl font-bold text-white mb-1">{project.name}</h3>
        <p className="text-gray-500 text-sm mb-4 truncate">{project.url}</p>

        <div className="grid grid-cols-2 gap-4 mt-6">
          <div className="bg-[#0a0a0a] p-3 rounded-xl border border-white/5">
            <div className="flex items-center gap-2 text-gray-400 mb-1">
              <Zap size={14} />
              <span className="text-[10px] uppercase font-bold">Latencia</span>
            </div>
            <p className="text-lg font-mono text-white">
              {project.latency ? `${project.latency}ms` : '--'}
            </p>
          </div>
          <div className="bg-[#0a0a0a] p-3 rounded-xl border border-white/5">
            <div className="flex items-center gap-2 text-gray-400 mb-1">
              <Activity size={14} />
              <span className="text-[10px] uppercase font-bold">Status</span>
            </div>
            <p className="text-lg font-mono text-white">{project.status || '---'}</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ProjectCard;