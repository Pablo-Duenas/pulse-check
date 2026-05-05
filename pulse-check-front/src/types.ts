export interface Project {
  name: string;      // Nombre del proyecto (ej: 'SmartRecruit')
  url: string;       // URL que se está monitoreando
  online: boolean;   // true si respondió con 200 OK, false si falló
  status?: number;   // El código HTTP (ej: 200, 404, 500)
  latency?: number;  // Tiempo de respuesta en ms
  lastCheck?: string; // Fecha/hora del último ping
  error?: string;    // Mensaje de error en caso de que falle
}

// Opcional: Si quieres tipar el estado global de tu App
export type ProjectsState = { 
  [key: string]: Project 
};