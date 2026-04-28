import { useTaskContext } from '../context/TaskContext';

const FILTERS = [
  { value: 'all', label: 'Todas' },
  { value: 'pending', label: 'Pendientes' },
  { value: 'completed', label: 'Completadas' },
];

function FilterButtons() {
  const { filter, setFilter } = useTaskContext();

  return (
    <div className="filter-buttons" role="group" aria-label="Filtrar tareas">
      {FILTERS.map((f) => (
        <button
          key={f.value}
          type="button"
          className={filter === f.value ? 'active' : ''}
          onClick={() => setFilter(f.value)}
          aria-pressed={filter === f.value}
        >
          {f.label}
        </button>
      ))}
    </div>
  );
}

export default FilterButtons;
