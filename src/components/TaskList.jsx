import { useTaskContext } from '../context/TaskContext';
import TaskItem from './TaskItem';

function TaskList() {
  const { visibleTasks, filter } = useTaskContext();

  if (visibleTasks.length === 0) {
    const messages = {
      all: 'No hay tareas todavía. Añade la primera arriba 👆',
      pending: 'No tienes tareas pendientes. ¡Buen trabajo! 🎉',
      completed: 'Aún no has completado ninguna tarea.',
    };
    return (
      <ul className="task-list">
        <li className="empty">{messages[filter]}</li>
      </ul>
    );
  }

  return (
    <ul className="task-list" data-testid="task-list">
      {visibleTasks.map((task) => (
        <TaskItem key={task.id} task={task} />
      ))}
    </ul>
  );
}

export default TaskList;
