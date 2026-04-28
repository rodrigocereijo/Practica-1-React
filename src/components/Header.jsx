import { useTaskContext } from '../context/TaskContext';

function Header() {
  const { stats } = useTaskContext();

  return (
    <header className="header">
      <h1>📋 Mi Lista de Tareas</h1>
      <p>
        {stats.total === 0
          ? 'Aún no has añadido ninguna tarea. ¡Empieza por la primera!'
          : `${stats.pending} pendiente${stats.pending !== 1 ? 's' : ''} · ${stats.completed} completada${stats.completed !== 1 ? 's' : ''}`}
      </p>
    </header>
  );
}

export default Header;
