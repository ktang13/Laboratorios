function FormCurso({
  form,
  onChange,
  onSubmit,
  onCancel,
}) {
  const isEditing = Boolean(form.id);

  return (
    <div>
      <h2>{isEditing ? "Editar curso" : "Agregar curso"}</h2>

      <form onSubmit={onSubmit}>
        <div style={{ display: "grid", gap: "10px", marginBottom: "20px" }}>
          <input
            type="text"
            name="codigo"
            placeholder="Código"
            value={form.codigo}
            onChange={onChange}
          />

          <input
            type="text"
            name="nombre"
            placeholder="Nombre del curso"
            value={form.nombre}
            onChange={onChange}
          />

          <input
            type="number"
            name="creditos"
            placeholder="Créditos"
            value={form.creditos}
            onChange={onChange}
          />

          <input
            type="text"
            name="profesor"
            placeholder="Profesor"
            value={form.profesor}
            onChange={onChange}
          />

          <input
            type="text"
            name="cuatrimestre"
            placeholder="Cuatrimestre"
            value={form.cuatrimestre}
            onChange={onChange}
          />
        </div>

        <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
          <button type="submit" className="btn btn-primary">
            {isEditing ? "Actualizar" : "Agregar"}
          </button>
          <button type="button" onClick={onCancel} className="btn btn-danger">
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}

export default FormCurso;
