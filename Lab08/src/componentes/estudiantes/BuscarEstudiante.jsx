function BuscarEstudiante({
  search = "",
  setSearch,
  handleSearch,
  handleClearSearch,
}) {
  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSearch();
    }
  };

  return (
    <div>
      <h2>Consulta de estudiantes</h2>

      <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
        <input
          type="text"
          placeholder="Buscar por nombre o apellido"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={handleKeyDown}
        />

        <button
          type="button"
          onClick={handleSearch}
          className="btn btn-primary"
        >
          Buscar
        </button>

        <button
          type="button"
          onClick={handleClearSearch}
          className="btn btn-secondary"
        >
          Limpiar
        </button>
      </div>
    </div>
  );
}

export default BuscarEstudiante;