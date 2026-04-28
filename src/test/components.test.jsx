import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TaskProvider } from '../context/TaskContext';
import TaskForm from '../components/TaskForm';
import TaskList from '../components/TaskList';
import TaskItem from '../components/TaskItem';
import FilterButtons from '../components/FilterButtons';

// Helper para renderizar componentes con el provider
function renderWithProvider(ui) {
  return render(<TaskProvider>{ui}</TaskProvider>);
}

describe('TaskForm', () => {
  it('renderiza los inputs y el botón', () => {
    renderWithProvider(<TaskForm />);
    expect(screen.getByLabelText(/título/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/descripción/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /añadir tarea/i })).toBeInTheDocument();
  });

  it('el botón está deshabilitado si el título está vacío', () => {
    renderWithProvider(<TaskForm />);
    const btn = screen.getByRole('button', { name: /añadir tarea/i });
    expect(btn).toBeDisabled();
  });

  it('al enviar, añade la tarea y limpia el formulario', async () => {
    const user = userEvent.setup();
    renderWithProvider(
      <>
        <TaskForm />
        <TaskList />
      </>
    );

    const titleInput = screen.getByLabelText(/título/i);
    const descInput = screen.getByLabelText(/descripción/i);

    await user.type(titleInput, 'Sacar la basura');
    await user.type(descInput, 'Antes de las 22h');
    await user.click(screen.getByRole('button', { name: /añadir tarea/i }));

    expect(await screen.findByText('Sacar la basura')).toBeInTheDocument();
    expect(screen.getByText('Antes de las 22h')).toBeInTheDocument();
    // Los inputs deben estar limpios
    expect(titleInput).toHaveValue('');
    expect(descInput).toHaveValue('');
  });
});

describe('TaskItem y TaskList', () => {
  it('TaskList muestra un mensaje cuando no hay tareas', () => {
    renderWithProvider(<TaskList />);
    expect(screen.getByText(/no hay tareas/i)).toBeInTheDocument();
  });

  it('marcar como completada cambia el estado visual', async () => {
    const user = userEvent.setup();
    renderWithProvider(
      <>
        <TaskForm />
        <TaskList />
      </>
    );

    await user.type(screen.getByLabelText(/título/i), 'Hacer la cama');
    await user.click(screen.getByRole('button', { name: /añadir tarea/i }));

    const item = await screen.findByTestId('task-item');
    expect(item).not.toHaveClass('completed');

    const checkbox = screen.getByRole('checkbox');
    await user.click(checkbox);
    expect(item).toHaveClass('completed');
    expect(checkbox).toBeChecked();
  });

  it('eliminar una tarea la quita de la lista', async () => {
    const user = userEvent.setup();
    renderWithProvider(
      <>
        <TaskForm />
        <TaskList />
      </>
    );

    await user.type(screen.getByLabelText(/título/i), 'Tarea a borrar');
    await user.click(screen.getByRole('button', { name: /añadir tarea/i }));

    expect(await screen.findByText('Tarea a borrar')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /eliminar "tarea a borrar"/i }));

    expect(screen.queryByText('Tarea a borrar')).not.toBeInTheDocument();
  });

  it('TaskItem renderiza correctamente las props', () => {
    const task = {
      id: '1',
      title: 'Tarea de prueba',
      description: 'Descripción de prueba',
      completed: false,
    };
    renderWithProvider(
      <ul>
        <TaskItem task={task} />
      </ul>
    );

    expect(screen.getByText('Tarea de prueba')).toBeInTheDocument();
    expect(screen.getByText('Descripción de prueba')).toBeInTheDocument();
  });
});

describe('FilterButtons', () => {
  it('cambia el filtro y oculta tareas no coincidentes', async () => {
    const user = userEvent.setup();
    renderWithProvider(
      <>
        <TaskForm />
        <FilterButtons />
        <TaskList />
      </>
    );

    // Añadimos dos tareas
    const titleInput = screen.getByLabelText(/título/i);
    const submitBtn = screen.getByRole('button', { name: /añadir tarea/i });

    await user.type(titleInput, 'Tarea uno');
    await user.click(submitBtn);
    await user.type(titleInput, 'Tarea dos');
    await user.click(submitBtn);

    // Marcamos la primera como completada
    const checkboxes = screen.getAllByRole('checkbox');
    await user.click(checkboxes[0]);

    // Filtro "Completadas": solo se ve "Tarea uno"
    await user.click(screen.getByRole('button', { name: /completadas/i }));
    expect(screen.getByText('Tarea uno')).toBeInTheDocument();
    expect(screen.queryByText('Tarea dos')).not.toBeInTheDocument();

    // Filtro "Pendientes": solo se ve "Tarea dos"
    await user.click(screen.getByRole('button', { name: /pendientes/i }));
    expect(screen.queryByText('Tarea uno')).not.toBeInTheDocument();
    expect(screen.getByText('Tarea dos')).toBeInTheDocument();

    // Filtro "Todas": se ven las dos
    await user.click(screen.getByRole('button', { name: /todas/i }));
    expect(screen.getByText('Tarea uno')).toBeInTheDocument();
    expect(screen.getByText('Tarea dos')).toBeInTheDocument();
  });

  it('marca como activo el botón del filtro seleccionado', async () => {
    const user = userEvent.setup();
    renderWithProvider(<FilterButtons />);

    const allBtn = screen.getByRole('button', { name: /todas/i });
    const pendingBtn = screen.getByRole('button', { name: /pendientes/i });

    expect(allBtn).toHaveClass('active');
    expect(pendingBtn).not.toHaveClass('active');

    await user.click(pendingBtn);
    expect(pendingBtn).toHaveClass('active');
    expect(allBtn).not.toHaveClass('active');
  });
});

describe('Persistencia entre renders', () => {
  it('las tareas guardadas en localStorage se cargan al montar', () => {
    // Simulamos una sesión anterior dejando datos en localStorage
    localStorage.setItem(
      'tasks',
      JSON.stringify([
        {
          id: 'persisted-1',
          title: 'Tarea persistente',
          description: '',
          completed: false,
        },
      ])
    );

    renderWithProvider(<TaskList />);
    expect(screen.getByText('Tarea persistente')).toBeInTheDocument();
  });

  it('al añadir una tarea, queda guardada en localStorage', async () => {
    const user = userEvent.setup();
    renderWithProvider(
      <>
        <TaskForm />
        <TaskList />
      </>
    );

    await user.type(screen.getByLabelText(/título/i), 'Tarea guardada');
    await user.click(screen.getByRole('button', { name: /añadir tarea/i }));

    // Esperamos a que aparezca en pantalla, lo que garantiza que el efecto se ejecutó
    expect(await screen.findByText('Tarea guardada')).toBeInTheDocument();

    const stored = JSON.parse(localStorage.getItem('tasks'));
    expect(stored).toHaveLength(1);
    expect(stored[0].title).toBe('Tarea guardada');
  });
});
