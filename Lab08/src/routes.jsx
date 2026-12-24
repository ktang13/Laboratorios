import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import App from "./App";
import AppCurso from "./AppCurso";

function AppRoutes() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>

      {/* Menu de navegacion */}
      <nav>
        <Link to="/">Inicio</Link>
        {" | "}
        <Link to="/estudiantes">Estudiantes</Link>
        {" | "}
        <Link to="/cursos">Cursos</Link>
      </nav>

      {/* Rutas de la plataforma */}
      <Routes>
        <Route path="/" element={<h1>Bienvenidos a React LMS</h1>} />
        <Route path="/estudiantes" element={<App />} />
        <Route path="/cursos" element={<CursosPage />} />
      </Routes>

    </BrowserRouter>
  );
}

export default AppRoutes;

