import { lazy, Suspense } from 'react';
import { TaskProvider } from './context/TaskContext';
import Header from './components/Header';
import TaskList from './components/TaskList';

// Carga perezosa de los componentes que no son críticos en el primer pintado.
// La lista de tareas (TaskList) se ve antes; el formulario y los filtros
// se cargan en cuanto el navegador puede.
const TaskForm = lazy(() => import('./components/TaskForm'));
const FilterButtons = lazy(() => import('./components/FilterButtons'));

function App() {
  return (
    <TaskProvider>
      <main className="app">
        <Header />
        <Suspense fallback={<div className="loader">Cargando formulario…</div>}>
          <TaskForm />
        </Suspense>
        <Suspense fallback={<div className="loader">Cargando filtros…</div>}>
          <FilterButtons />
        </Suspense>
        <TaskList />
      </main>
    </TaskProvider>
  );
}

export default App;
