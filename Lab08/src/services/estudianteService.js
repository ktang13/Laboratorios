import { supabase } from "../supabaseClient";

// Obtener estudiantes
export async function obtenerEstudiantes(searchText = "") {
  let query = supabase
    .from("estudiantes")
    .select("*")
    .order("nombre");

  if (searchText.trim()) {
    query = query.or(
      `nombre.ilike.%${searchText}%,apellido.ilike.%${searchText}%`
    );
  }

  const { data, error } = await query;

  if (error) throw error;

  return data;
}

// Guardar o actualizar estudiante
export async function guardarEstudiante(form) {
  const estudiante = {
    nombre: form.nombre,
    apellido: form.apellido,
    correo: form.correo,
    carrera: form.carrera,
    fecha_nacimiento: form.fecha_nacimiento,
  };

  if (form.id) {
    const { error } = await supabase
      .from("estudiantes")
      .update(estudiante)
      .eq("id", form.id);

    if (error) throw error;
  } else {
    const { error } = await supabase
      .from("estudiantes")
      .insert(estudiante);

    if (error) throw error;
  }
}

// Eliminar estudiante
export async function eliminarEstudiante(id) {
  const { error } = await supabase
    .from("estudiantes")
    .delete()
    .eq("id", id);

  if (error) throw error;
}
