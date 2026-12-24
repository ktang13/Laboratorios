import { createContext, useContext, useState } from "react";

import {
  obtenerEstudiantes,
  guardarEstudiante,
  eliminarEstudiante,
} from "../services/estudianteService";

// Crear el contexto
const EstudiantesContext = createContext();

// Proveedor del contexto
export function EstudiantesProvider({ children }) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);

  // Consultar estudiantes
  const loadStudents = async (searchText = "") => {
    try {
      setLoading(true);

      const data = await obtenerEstudiantes(searchText);
      setStudents(data);

    } catch (error) {
      console.error(error);
      alert(error.message);

    } finally {
      setLoading(false);
    }
  };

  // Guardar o actualizar estudiante
  const saveStudent = async (form) => {
    await guardarEstudiante(form);
  };

  // Eliminar estudiante
  const deleteStudent = async (id) => {
    await eliminarEstudiante(id);
  };

  return (
    <EstudiantesContext.Provider
      value={{
        students,
        loading,
        loadStudents,
        saveStudent,
        deleteStudent,
      }}
    >
      {children}
    </EstudiantesContext.Provider>
  );
}

// Permitir el acceso al contexto
export function useEstudiantes() {
  return useContext(EstudiantesContext);
}