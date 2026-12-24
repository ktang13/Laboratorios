import {
  BrowserRouter,
  NavLink,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { EstudiantesPage } from "./pages/EstudiantesPage";
import { CursosPage } from "./pages/CursosPage";
import { EstudiantesProvider } from "./context/EstudiantesContext";

function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <EstudiantesProvider>

        <div className="container">

          <header className="header">
            <div>II-51 Programación Internet</div>

            <h1 className="header-title">
              Laboratorio 08 - Arquitectura en React
            </h1>

            <p className="header-subtitle">
              Router + Context + Componentes + Supabase
            </p>
          </header>

          <nav className="card controls">

            <NavLink
              to="/estudiantes"
              end
              className={({ isActive }) =>
                isActive ? "btn btn-primary" : "btn btn-secondary"
              }
              style={{ textDecoration: "none" }}
            >
              Lista de estudiantes
            </NavLink>

            <NavLink
              to="/estudiantes/nuevo"
              className={({ isActive }) =>
                isActive ? "btn btn-primary" : "btn btn-secondary"
              }
              style={{ textDecoration: "none" }}
            >
              Nuevo estudiante
            </NavLink>

            <NavLink
              to="/cursos"
              className={({ isActive }) =>
                isActive ? "btn btn-primary" : "btn btn-secondary"
              }
              style={{ textDecoration: "none" }}
            >
              Lista de cursos
            </NavLink>

          </nav>

          <main className="card">
            <Routes>

              <Route
                path="/"
                element={<Navigate to="/estudiantes" replace />}
              />

              <Route
                path="/estudiantes"
                element={<EstudiantesPage />}
              />

              <Route
                path="/estudiantes/nuevo"
                element={<EstudiantesPage />}
              />

              <Route
                path="/cursos"
                element={<CursosPage />}
              />

            </Routes>
          </main>

        </div>

      </EstudiantesProvider>
    </BrowserRouter>
  );
}

export default App;