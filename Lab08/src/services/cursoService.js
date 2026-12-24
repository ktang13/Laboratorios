import { supabase } from "../supabaseClient";

// Obtener cursos
export async function obtenerCursos(searchText = "") {
  let query = supabase
    .from("cursos")
    .select("*")
    .order("nombre");

  if (searchText.trim()) {
    query = query.or(
      `codigo.ilike.%${searchText}%,nombre.ilike.%${searchText}%`
    );
  }

  const { data, error } = await query;

  if (error) throw error;

  return data;
}

// Guardar o actualizar curso
export async function guardarCurso(form) {
  const curso = {
    codigo: form.codigo,
    nombre: form.nombre,
    creditos: Number(form.creditos),
    profesor: form.profesor,
    cuatrimestre: form.cuatrimestre,
  };

  if (form.id) {
    const { error } = await supabase
      .from("cursos")
      .update(curso)
      .eq("id", form.id);

    if (error) throw error;
  } else {
    const { error } = await supabase
      .from("cursos")
      .insert(curso);

    if (error) throw error;
  }
}

// Eliminar curso
export async function eliminarCurso(id) {
  const { error } = await supabase
    .from("cursos")
    .delete()
    .eq("id", id);

  if (error) throw error;
}
