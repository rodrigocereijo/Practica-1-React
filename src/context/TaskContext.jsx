import { createContext, useContext, useState, useMemo } from 'react';
import { useTasks } from '../hooks/useTasks';

// Creamos el contexto con valor nulo para detectar usos fuera del Provider.
const TaskContext = createContext(null);

/**
 * Provider que envuelve la aplicación (o las partes que necesiten acceso
 * a las tareas). Combina el custom hook useTasks con el estado del filtro
 * activo, de modo que cualquier componente hijo pueda leer/modificar
 * ambas cosas sin pasar props manualmente.
 */
export function TaskProvider({ children }) {
  const tasksApi = useTasks();
  const [filter, setFilter] = useState('all');

  // Calculamos las tareas visibles según el filtro activo.
  const visibleTasks = useMemo(
    () => tasksApi.filterTasks(filter),
    [tasksApi, filter]
  );

  // Memorizamos el value para evitar renders innecesarios cuando
  // el padre se re-renderiza sin cambios reales en el contenido.
  const value = useMemo(
    () => ({
      ...tasksApi,
      filter,
      setFilter,
      visibleTasks,
    }),
    [tasksApi, filter, visibleTasks]
  );

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

/**
 * Hook de conveniencia para consumir el contexto.
 * Lanza un error explícito si se usa fuera del Provider; así detectamos
 * errores de configuración cuanto antes.
 */
export function useTaskContext() {
  const ctx = useContext(TaskContext);
  if (!ctx) {
    throw new Error('useTaskContext debe usarse dentro de un <TaskProvider>');
  }
  return ctx;
}

export default TaskContext;
