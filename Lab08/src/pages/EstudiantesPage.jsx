import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { useEstudiantes } from "../context/EstudiantesContext";

import FormEstudiante from "../componentes/estudiantes/FormEstudiante";
import BuscarEstudiante from "../componentes/estudiantes/BuscarEstudiante";
import TablaEstudiante from "../componentes/estudiantes/TablaEstudiante";

const initialForm = {
  id: "",
  nombre: "",
  apellido: "",
  correo: "",
  carrera: "",
  fecha_nacimiento: "",
};

export function EstudiantesPage() {

  // Información compartida mediante Context
  const {
    students,
    loading,
    loadStudents,
    saveStudent,
    deleteStudent,
  } = useEstudiantes();

  const [form, setForm] = useState(initialForm);
  const [search, setSearch] = useState("");

  // Control de navegación
  const location = useLocation();
  const navigate = useNavigate();

  const esNuevo = location.pathname === "/estudiantes/nuevo";

  // Cargar estudiantes
  useEffect(() => {
    setForm(location.state?.student || initialForm);
    setSearch("");
    loadStudents();
  }, [location.key]);

  // Guardar estudiante
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (
        !form.nombre.trim() ||
        !form.apellido.trim() ||
        !form.correo.trim() ||
        !form.carrera.trim() ||
        !form.fecha_nacimiento.trim()
      ) {
        alert("Debe completar todos los campos");
        return;
      }

      await saveStudent(form);
      setForm(initialForm);

      navigate("/estudiantes/nuevo", {
        replace: true,
        state: null,
      });

    } catch (error) {
      console.error(error);
      alert(error.message);
    }
  };

  // Editar estudiante
  const handleEdit = (student) => {
    const estudiante = {
      id: student.id || "",
      nombre: student.nombre || "",
      apellido: student.apellido || "",
      correo: student.correo || "",
      carrera: student.carrera || "",
      fecha_nacimiento: student.fecha_nacimiento || "",
    };

    navigate("/estudiantes/nuevo", {
      state: { student: estudiante },
    });
  };

  // Eliminar estudiante
  const handleDelete = async (id) => {
    const ok = confirm("¿Desea eliminar este estudiante?");
    if (!ok) return;

    try {
      await deleteStudent(id);

      if (form.id === id) {
        handleCancel();
      } else {
        await loadStudents(search);
      }

    } catch (error) {
      console.error(error);
      alert(error.message);
    }
  };

  // Cancelar formulario
  const handleCancel = () => {
    setForm(initialForm);

    navigate("/estudiantes/nuevo", {
      replace: true,
      state: null,
    });
  };

  // Buscar estudiantes
  const handleSearch = async () => {
    await loadStudents(search);
  };

  // Limpiar búsqueda
  const handleClearSearch = async () => {
    setSearch("");
    await loadStudents("");
  };

  return (
    <div>

      {esNuevo ? (
        <FormEstudiante
          form={form}
          setForm={setForm}
          handleSubmit={handleSubmit}
          handleCancel={handleCancel}
        />
      ) : (
        <BuscarEstudiante
          search={search}
          setSearch={setSearch}
          handleSearch={handleSearch}
          handleClearSearch={handleClearSearch}
        />
      )}

      {loading ? (
        <p>Cargando estudiantes...</p>
      ) : (
        <TablaEstudiante
          students={students}
          handleEdit={handleEdit}
          handleDelete={handleDelete}
        />
      )}

    </div>
  );
}