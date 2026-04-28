import { useTaskContext } from '../context/TaskContext';

function TaskItem({ task }) {
  const { toggleTask, deleteTask } = useTaskContext();

  return (
    <li
      className={`task-item ${task.completed ? 'completed' : ''}`}
      data-testid="task-item"
    >
      <input
        type="checkbox"
        checked={task.completed}
        onChange={() => toggleTask(task.id)}
        aria-label={`Marcar "${task.title}" como ${task.completed ? 'pendiente' : 'completada'}`}
      />
      <div className="task-content">
        <h3>{task.title}</h3>
        {task.description && <p>{task.description}</p>}
      </div>
      <button
        type="button"
        className="delete-btn"
        onClick={() => deleteTask(task.id)}
        aria-label={`Eliminar "${task.title}"`}
      >
        Eliminar
      </button>
    </li>
  );
}

export default TaskItem;
