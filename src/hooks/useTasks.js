import { useReducer, useEffect, useMemo, useCallback } from 'react';

const STORAGE_KEY = 'tasks';

// Tipos de acciones del reducer.
// Los centralizo aquí como constantes para evitar errores de tipeo.
export const ACTIONS = {
  SET: 'SET',
  ADD: 'ADD',
  TOGGLE: 'TOGGLE',
  DELETE: 'DELETE',
  UPDATE: 'UPDATE',
};

// Reducer puro: recibe un estado y una acción, devuelve un nuevo estado.
// Lo exporto para poder testearlo de forma aislada.
export function tasksReducer(state, action) {
  switch (action.type) {
    case ACTIONS.SET:
      return action.payload;

    case ACTIONS.ADD: {
      const newTask = {
        id:
          typeof crypto !== 'undefined' && crypto.randomUUID
            ? crypto.randomUUID()
            : Date.now().toString(),
        title: action.payload.title,
        description: action.payload.description ?? '',
        completed: false,
        createdAt: new Date().toISOString(),
      };
      return [...state, newTask];
    }

    case ACTIONS.TOGGLE:
      return state.map((task) =>
        task.id === action.payload
          ? { ...task, completed: !task.completed }
          : task
      );

    case ACTIONS.DELETE:
      return state.filter((task) => task.id !== action.payload);

    case ACTIONS.UPDATE:
      return state.map((task) =>
        task.id === action.payload.id
          ? { ...task, ...action.payload.changes }
          : task
      );

    default:
      return state;
  }
}

// Inicializador perezoso: lee de localStorage solo en el primer render.
// Si el JSON está corrupto, devolvemos un array vacío en lugar de crashear.
function init(initialTasks) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (err) {
    console.warn('No se pudo leer las tareas de localStorage:', err);
  }
  return initialTasks;
}

/**
 * Custom hook que encapsula la lógica de las tareas:
 *  - Estado gestionado con useReducer.
 *  - Persistencia automática en localStorage.
 *  - API de acciones (addTask, toggleTask, deleteTask, updateTask).
 *  - Filtro por estado (all, completed, pending).
 *
 * @param {Array} initialTasks - Tareas iniciales (por defecto, [])
 * @returns API del hook
 */
export function useTasks(initialTasks = []) {
  const [tasks, dispatch] = useReducer(tasksReducer, initialTasks, init);

  // Persistimos en localStorage cada vez que cambian las tareas.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (err) {
      console.warn('No se pudo guardar las tareas en localStorage:', err);
    }
  }, [tasks]);

  // Acciones expuestas. Las envuelvo en useCallback para mantener
  // referencias estables y evitar renders innecesarios en los consumidores.
  const addTask = useCallback((title, description = '') => {
    const cleanTitle = (title ?? '').trim();
    if (!cleanTitle) return; // No permitimos tareas sin título
    dispatch({
      type: ACTIONS.ADD,
      payload: { title: cleanTitle, description: (description ?? '').trim() },
    });
  }, []);

  const toggleTask = useCallback((id) => {
    dispatch({ type: ACTIONS.TOGGLE, payload: id });
  }, []);

  const deleteTask = useCallback((id) => {
    dispatch({ type: ACTIONS.DELETE, payload: id });
  }, []);

  const updateTask = useCallback((id, changes) => {
    dispatch({ type: ACTIONS.UPDATE, payload: { id, changes } });
  }, []);

  // Función de filtrado. Memorizada para no crear una nueva referencia
  // cada render; los consumidores pueden usarla sin preocuparse.
  const filterTasks = useCallback(
    (filter) => {
      switch (filter) {
        case 'completed':
          return tasks.filter((t) => t.completed);
        case 'pending':
          return tasks.filter((t) => !t.completed);
        case 'all':
        default:
          return tasks;
      }
    },
    [tasks]
  );

  // Pequeño resumen de estadísticas, útil para mostrar en la UI.
  const stats = useMemo(
    () => ({
      total: tasks.length,
      completed: tasks.filter((t) => t.completed).length,
      pending: tasks.filter((t) => !t.completed).length,
    }),
    [tasks]
  );

  return {
    tasks,
    addTask,
    toggleTask,
    deleteTask,
    updateTask,
    filterTasks,
    stats,
  };
}
