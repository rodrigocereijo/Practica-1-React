# 📋 Lista de Tareas Avanzada con React

Aplicación web de gestión de tareas (To-Do List) desarrollada con **React 18** y **Vite**, como práctica de la asignatura *Desarrollo front con frameworks I*.

## 🚀 Descripción

La aplicación permite:

- ✅ **Añadir tareas** con título y descripción.
- ✅ **Marcar tareas como completadas** mediante un checkbox.
- ✅ **Eliminar tareas** individualmente.
- ✅ **Filtrar tareas** por estado: todas, pendientes o completadas.
- ✅ **Persistencia automática** en `localStorage`: las tareas sobreviven a recargas y al cerrar el navegador.
- ✅ **Carga perezosa** del formulario y los filtros mediante `React.lazy` y `<Suspense>`.
- ✅ **Diseño responsive** y accesible (etiquetas ARIA, contraste cuidado, etc.).

## 🛠️ Stack técnico

- **React 18** con hooks modernos (`useReducer`, `useContext`, `useMemo`, `useCallback`).
- **Vite** como bundler y servidor de desarrollo.
- **Vitest** + **Testing Library** para pruebas unitarias y de integración.
- CSS puro con variables (sin dependencias de estilos externas).

## 📦 Instalación

Necesitas Node.js 18 o superior.

```bash
# Clonar el repositorio
git clone <url-del-repositorio>
cd todo-react

# Instalar dependencias
npm install
```

## 🧑‍💻 Uso

```bash
# Servidor de desarrollo
npm run dev

# Compilar para producción
npm run build

# Previsualizar el build de producción
npm run preview
```

Por defecto Vite abrirá la app en `http://localhost:5173`.

## 🧪 Tests

```bash
# Ejecutar todas las pruebas una vez
npm test

# Modo watch (re-ejecuta al guardar cambios)
npm run test:watch

# Cobertura
npm run coverage
```

Las pruebas incluyen:

- **Hook `useTasks`**: añadir, marcar, eliminar, filtrar, persistencia y recuperación.
- **Reducer `tasksReducer`**: pruebas puras de cada acción (`SET`, `ADD`, `TOGGLE`, `DELETE`).
- **Componentes**: `TaskForm`, `TaskItem`, `TaskList`, `FilterButtons`.
- **Integración**: flujo completo de añadir → marcar → filtrar → eliminar.

## 📁 Estructura del proyecto

```
todo-react/
├── index.html
├── package.json
├── vite.config.js
├── README.md
└── src/
    ├── main.jsx              # Punto de entrada
    ├── App.jsx               # Componente raíz (lazy loading aquí)
    ├── styles.css            # Estilos globales
    ├── components/
    │   ├── Header.jsx        # Cabecera con título y stats
    │   ├── TaskForm.jsx      # Formulario para añadir tareas (lazy)
    │   ├── FilterButtons.jsx # Botones de filtro (lazy)
    │   ├── TaskList.jsx      # Lista de tareas filtradas
    │   └── TaskItem.jsx      # Tarea individual
    ├── context/
    │   └── TaskContext.jsx   # Provider y hook de consumo
    ├── hooks/
    │   └── useTasks.js       # Custom hook con useReducer + localStorage
    └── test/
        ├── setup.js                # Configuración global de tests
        ├── useTasks.test.jsx       # Tests del hook y del reducer
        └── components.test.jsx     # Tests de componentes e integración
```

## 🧠 Decisiones de diseño

### `useReducer` + `Context`

He optado por **`useReducer` dentro del custom hook `useTasks`** en lugar de varios `useState` separados. Razones:

1. Las acciones sobre las tareas (añadir, eliminar, marcar) son **transiciones bien definidas** que encajan perfectamente con un reducer.
2. El reducer es una **función pura**, lo que lo hace trivial de testear de forma aislada (sin necesidad de renderizar nada).
3. Si la app crece (etiquetas, prioridades, fechas...), añadir nuevas acciones al reducer es directo y mantiene la lógica centralizada.

El estado del **filtro** sí está como `useState` separado en el `TaskContext`, porque es estado de UI distinto al de los datos.

### Separación hook ↔ contexto

`useTasks` no depende de React Context: se puede usar directamente en cualquier componente. El contexto solo lo *envuelve* para evitar prop drilling. Esto facilita testear el hook de forma aislada con `renderHook`.

### Carga perezosa

He aplicado `React.lazy` a `TaskForm` y `FilterButtons` (no a `TaskList`, que es lo primero que el usuario espera ver). Cada uno está envuelto en su propio `<Suspense>` con un fallback ligero, para que la lista pueda renderizarse sin esperar a que carguen los demás bundles.

### Persistencia robusta

El acceso a `localStorage` está envuelto en `try/catch` por dos motivos:

- En modo navegación privada algunos navegadores lanzan al escribir.
- Si el JSON guardado está corrupto, devolvemos `[]` en lugar de romper la app.

## 🌐 Despliegue (opcional)

Para desplegar en Vercel o Netlify basta con:

1. Subir el repositorio a GitHub/GitLab.
2. Conectar el repositorio en Vercel/Netlify.
3. Configurar el comando de build a `npm run build` y el directorio de salida a `dist`.

## 📄 Licencia

Proyecto académico — Universidad Europea.
