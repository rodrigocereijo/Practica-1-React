import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useTasks, tasksReducer, ACTIONS } from '../hooks/useTasks';

describe('tasksReducer', () => {
  it('SET reemplaza el estado por completo', () => {
    const next = tasksReducer([], {
      type: ACTIONS.SET,
      payload: [{ id: '1', title: 'a', completed: false }],
    });
    expect(next).toHaveLength(1);
  });

  it('ADD añade una tarea con id y completed=false', () => {
    const next = tasksReducer([], {
      type: ACTIONS.ADD,
      payload: { title: 'Comprar pan', description: '' },
    });
    expect(next).toHaveLength(1);
    expect(next[0].title).toBe('Comprar pan');
    expect(next[0].completed).toBe(false);
    expect(next[0].id).toBeTruthy();
  });

  it('TOGGLE invierte el estado completed de la tarea correcta', () => {
    const initial = [
      { id: '1', title: 'a', completed: false },
      { id: '2', title: 'b', completed: false },
    ];
    const next = tasksReducer(initial, { type: ACTIONS.TOGGLE, payload: '1' });
    expect(next[0].completed).toBe(true);
    expect(next[1].completed).toBe(false);
  });

  it('DELETE elimina la tarea por id', () => {
    const initial = [
      { id: '1', title: 'a', completed: false },
      { id: '2', title: 'b', completed: false },
    ];
    const next = tasksReducer(initial, { type: ACTIONS.DELETE, payload: '1' });
    expect(next).toHaveLength(1);
    expect(next[0].id).toBe('2');
  });
});

describe('useTasks (hook)', () => {
  it('arranca con array vacío si no hay nada en localStorage', () => {
    const { result } = renderHook(() => useTasks());
    expect(result.current.tasks).toEqual([]);
    expect(result.current.stats.total).toBe(0);
  });

  it('addTask añade una tarea', () => {
    const { result } = renderHook(() => useTasks());

    act(() => {
      result.current.addTask('Estudiar React', 'Repasar hooks');
    });

    expect(result.current.tasks).toHaveLength(1);
    expect(result.current.tasks[0].title).toBe('Estudiar React');
    expect(result.current.tasks[0].description).toBe('Repasar hooks');
    expect(result.current.tasks[0].completed).toBe(false);
  });

  it('addTask ignora títulos vacíos o solo con espacios', () => {
    const { result } = renderHook(() => useTasks());

    act(() => {
      result.current.addTask('   ');
      result.current.addTask('');
    });

    expect(result.current.tasks).toHaveLength(0);
  });

  it('toggleTask marca/desmarca como completada', () => {
    const { result } = renderHook(() => useTasks());

    act(() => {
      result.current.addTask('Tarea 1');
    });
    const id = result.current.tasks[0].id;

    act(() => {
      result.current.toggleTask(id);
    });
    expect(result.current.tasks[0].completed).toBe(true);

    act(() => {
      result.current.toggleTask(id);
    });
    expect(result.current.tasks[0].completed).toBe(false);
  });

  it('deleteTask elimina la tarea correcta', () => {
    const { result } = renderHook(() => useTasks());

    act(() => {
      result.current.addTask('Tarea A');
      result.current.addTask('Tarea B');
    });
    const idA = result.current.tasks[0].id;

    act(() => {
      result.current.deleteTask(idA);
    });

    expect(result.current.tasks).toHaveLength(1);
    expect(result.current.tasks[0].title).toBe('Tarea B');
  });

  it('filterTasks devuelve solo las completadas o las pendientes según el filtro', () => {
    const { result } = renderHook(() => useTasks());

    act(() => {
      result.current.addTask('Pendiente 1');
      result.current.addTask('Pendiente 2');
      result.current.addTask('Completada');
    });
    const idCompletada = result.current.tasks[2].id;
    act(() => {
      result.current.toggleTask(idCompletada);
    });

    expect(result.current.filterTasks('all')).toHaveLength(3);
    expect(result.current.filterTasks('pending')).toHaveLength(2);
    expect(result.current.filterTasks('completed')).toHaveLength(1);
    expect(result.current.filterTasks('completed')[0].title).toBe('Completada');
  });

  it('persiste las tareas en localStorage', () => {
    const { result } = renderHook(() => useTasks());

    act(() => {
      result.current.addTask('Persistente');
    });

    const stored = JSON.parse(localStorage.getItem('tasks'));
    expect(stored).toHaveLength(1);
    expect(stored[0].title).toBe('Persistente');
  });

  it('recupera las tareas guardadas en localStorage al iniciar', () => {
    localStorage.setItem(
      'tasks',
      JSON.stringify([
        { id: 'x', title: 'Recuperada', description: '', completed: true },
      ])
    );

    const { result } = renderHook(() => useTasks());

    expect(result.current.tasks).toHaveLength(1);
    expect(result.current.tasks[0].title).toBe('Recuperada');
    expect(result.current.tasks[0].completed).toBe(true);
  });

  it('stats refleja totales correctamente', () => {
    const { result } = renderHook(() => useTasks());

    act(() => {
      result.current.addTask('a');
      result.current.addTask('b');
      result.current.addTask('c');
    });
    const id = result.current.tasks[0].id;
    act(() => {
      result.current.toggleTask(id);
    });

    expect(result.current.stats).toEqual({
      total: 3,
      completed: 1,
      pending: 2,
    });
  });
});
