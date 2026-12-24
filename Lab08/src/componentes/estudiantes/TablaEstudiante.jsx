function TablaEstudiante({ students, handleEdit, handleDelete }) {
  return (
    <div>
      <h2>Estudiantes</h2>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Apellido</th>
              <th>Correo</th>
              <th>Carrera</th>
              <th>Fecha Nacimiento</th>
              <th>Acciones</th>
            </tr>
          </thead>

          <tbody>
            {students.length === 0 ? (
              <tr>
                <td colSpan="6">
                  No hay estudiantes registrados
                </td>
              </tr>
            ) : (
              students.map((student) => (
                <tr key={student.id}>
                  <td>{student.nombre}</td>
                  <td>{student.apellido}</td>
                  <td>{student.correo}</td>
                  <td>{student.carrera}</td>
                  <td>{student.fecha_nacimiento}</td>

                  <td>
                    <button
                      type="button"
                      className="btnActualizar"
                      onClick={() => handleEdit(student)}
                    >
                      Editar
                    </button>

                    {" "}

                    <button
                      type="button"
                      className="btnEliminar"
                      onClick={() => handleDelete(student.id)}
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default TablaEstudiante;