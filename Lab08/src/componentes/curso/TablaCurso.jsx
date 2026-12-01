function TablaCurso({ cursos, handleEdit, handleDelete }) {
  return (
    <div>
      <h2>Cursos</h2>
       <table
          border="1"
          cellPadding="8"
          style={{ width: "100%", borderCollapse: "collapse" }}
        >
          <thead>
            <tr>
            <th>Código</th>
            <th>Nombre</th>
            <th>Créditos</th>
            <th>Profesor</th>
            <th>Cuatrimestre</th>
            <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {cursos.length === 0 ? (
              <tr>
                <td colSpan="6">No hay cursos registrados</td>
              </tr>
            ) : (
              cursos.map((curso) => (
                <tr key={curso.id}>
                  <td>{curso.codigo}</td>
                  <td>{curso.nombre}</td>
                  <td>{curso.creditos}</td>
                  <td>{curso.profesor}</td>
                  <td>{curso.cuatrimestre}</td>
                  <td>
                    <button type="button" className=" btn-primary" onClick={() => handleEdit(curso.id)}>
                      Editar
                    </button>{" "}
                    <button type="button" className=" btn-danger" onClick={() => handleDelete(curso.id)}>
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
    </div>
  );
}

export default TablaCurso;