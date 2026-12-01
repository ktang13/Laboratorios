import { useEffect, useState } from "react";
import {
  obtenerCursos,
  guardarCurso,
  eliminarCurso,
} from "./cursoService";
import FormCurso from "./componentes/curso/FormCurso";
import BuscarCurso from "./componentes/curso/BuscarCurso";
import TablaCurso from "./componentes/curso/TablaCurso";

const initialForm = {
  id: "",
  codigo: "",
  nombre: "",
  creditos: "",
  profesor: "",
  cuatrimestre: "",
};

function App() {
  const [form, setForm] = useState(initialForm);
  const [cursos, setCursos] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const loadCursos = async (searchText = "") => {
    try {
      setLoading(true);
      const data = await obtenerCursos(searchText);
      setCursos(data);
    } catch (error) {
      console.error(error);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCursos();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (
        !form.codigo.trim() ||
        !form.nombre.trim() ||
        !String(form.creditos).trim() ||
        !form.profesor.trim() ||
        !form.cuatrimestre.trim()
      ) {
        alert("Debe completar todos los campos del curso");
        return;
      }

      if (Number(form.creditos) <= 0) {
        alert("Los créditos deben ser mayores a 0");
        return;
      }

      await guardarCurso(form);
      setForm(initialForm);
      await loadCursos(search);
    } catch (error) {
      console.error(error);
      alert(error.message);
    }
  };

  const handleEdit = (curso) => {
    setForm({
      id: curso.id ?? "",
      codigo: curso.codigo ?? "",
      nombre: curso.nombre ?? "",
      creditos: curso.creditos ?? "",
      profesor: curso.profesor ?? "",
      cuatrimestre: curso.cuatrimestre ?? "",
    });
  };

  const handleDelete = async (id) => {
    const ok = window.confirm("¿Desea eliminar este curso?");
    if (!ok) return;

    try {
      await eliminarCurso(id);
      await loadCursos(search);
    } catch (error) {
      console.error(error);
      alert(error.message);
    }
  };

  const handleCancel = () => {
    setForm(initialForm);
  };

  const handleSearch = async () => {
    await loadCursos(search);
  };

  const handleClearSearch = async () => {
    setSearch("");
    await loadCursos("");
  };

  return (
    <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "20px" }}>
      <h1>Laboratorio 8 - React LMS</h1>
      <p>Introducción a React con separación de responsabilidades.</p>

      <hr />

      <FormCurso
        form={form}
        onChange={handleChange}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
      />

      <hr />

      <BuscarCurso
        search={search}
        onSearchChange={setSearch}
        onSearch={handleSearch}
        onClearSearch={handleClearSearch}
      />

      {loading ? (
        <p>Cargando cursos...</p>
      ) : (
        <TablaCurso
          cursos={cursos}
          handleEdit={handleEdit}
          handleDelete={handleDelete}
        />
      )}
    </div>
  );
}

export default App;