import { useState } from 'react';
import { useTaskContext } from '../context/TaskContext';

function TaskForm() {
  const { addTask } = useTaskContext();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return; // El hook también valida, pero así evitamos llamadas vacías
    addTask(trimmed, description.trim());
    setTitle('');
    setDescription('');
  };

  return (
    <form className="task-form" onSubmit={handleSubmit} aria-label="Añadir nueva tarea">
      <input
        type="text"
        placeholder="Título de la tarea"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        aria-label="Título"
        maxLength={120}
        required
      />
      <textarea
        placeholder="Descripción (opcional)"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        aria-label="Descripción"
        maxLength={500}
      />
      <button type="submit" disabled={!title.trim()}>
        Añadir tarea
      </button>
    </form>
  );
}

export default TaskForm;
