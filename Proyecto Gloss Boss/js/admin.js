
// Panel administrativo. Usa las funciones de app.js

const panel = document.getElementById("panelAdmin");
const tabla = document.getElementById("tablaClientes");
const tablaReservas = document.getElementById("tablaReservas");
const buscar = document.getElementById("buscar");


// ---------- Funciones generales ----------

// Agrega una celda con texto a una fila
function agregarCelda(fila, texto) {
  const celda = document.createElement("td");
  celda.textContent = texto;
  fila.appendChild(celda);
}

// Muestra un mensaje dentro de una tabla
function mensajeTabla(tabla, texto, columnas) {
  const fila = document.createElement("tr");
  const celda = document.createElement("td");

  celda.colSpan = columnas;
  celda.textContent = texto;
  celda.className = "text-center";

  fila.appendChild(celda);
  tabla.appendChild(fila);
}


// ---------- Validacion del administrador ----------

// Revisa si el usuario conectado es administrador
async function validarAdministrador() {

  const usuario = await obtenerUsuarioActual();

  if (!usuario || usuario.rol !== "Administrador") {
    window.location.href = "registro.html";
    return;
  }

  // Muestra el nombre del administrador
  document.getElementById("nombreAdmin").textContent =
    usuario.nombre;

  // Muestra el panel administrativo
  panel.classList.remove("d-none");

  // Carga la informacion de las tablas
  await cargarClientes();
  await cargarReservas();
}


// ---------- Clientes ----------

// Carga los clientes registrados
async function cargarClientes() {

  const respuesta = await obtenerClientes();
  const texto = buscar.value.trim().toLowerCase();

  tabla.innerHTML = "";

  if (respuesta.error) {
    mensajeTabla(tabla, "Error al consultar los clientes.", 5);
    mostrarMensaje(respuesta.error, "danger");
    return;
  }

  const clientes = respuesta.datos;

  for (let i = 0; i < clientes.length; i++) {

    const cliente = clientes[i];

    // Busca por nombre del cliente
    if (cliente.nombre.toLowerCase().includes(texto)) {

      const vehiculos = cliente.vehiculo;

      // Si el cliente no tiene vehiculos
      if (!vehiculos || vehiculos.length === 0) {

        const fila = document.createElement("tr");

        agregarCelda(fila, cliente.nombre);
        agregarCelda(fila, cliente.correo);
        agregarCelda(fila, "Sin vehiculo");
        agregarCelda(fila, "-");
        agregarCelda(fila, "-");

        tabla.appendChild(fila);

      } else {

        // Recorre los vehiculos del cliente
        for (let j = 0; j < vehiculos.length; j++) {

          const vehiculo = vehiculos[j];
          const fila = document.createElement("tr");

          agregarCelda(fila, cliente.nombre);
          agregarCelda(fila, cliente.correo);
          agregarCelda(fila, vehiculo.marca + " " + vehiculo.modelo);
          agregarCelda(fila, vehiculo.placa);
          agregarCelda(fila, vehiculo.tipovehiculo);

          tabla.appendChild(fila);
        }
      }
    }
  }

  if (tabla.rows.length === 0) {
    mensajeTabla(tabla, "No se encontraron clientes.", 5);
  }
}


// ---------- Buscador ----------

// Consulta los clientes por nombre
document.getElementById("consultar").addEventListener(
  "click", async function () {

    await cargarClientes();

  }
);

// Limpia el buscador
document.getElementById("limpiar").addEventListener(
  "click", async function () {

    buscar.value = "";
    await cargarClientes();

  }
);


// ---------- Reservas ----------

// Carga las reservas registradas
async function cargarReservas() {

  const respuesta = await obtenerReservas();

  tablaReservas.innerHTML = "";

  if (respuesta.error) {
    mensajeTabla(tablaReservas, "Error al consultar las reservas.", 8);
    mostrarMensaje(respuesta.error, "danger");
    return;
  }

  const reservas = respuesta.datos;

  for (let i = 0; i < reservas.length; i++) {

    const reserva = reservas[i];
    const fila = document.createElement("tr");

    // Obtiene los servicios de la reserva
    const servicios = [];

    for (let j = 0; j < reserva.detallereserva.length; j++) {

      const detalle = reserva.detallereserva[j];

      if (detalle.servicio) {
        servicios.push(detalle.servicio.nombre);
      }
    }

    // Agrega los datos a la tabla
    agregarCelda(fila, reserva.usuario ? reserva.usuario.nombre : "-");

    agregarCelda(fila, reserva.vehiculo
      ? reserva.vehiculo.marca + " " + reserva.vehiculo.modelo
      : "-");

    agregarCelda(fila, reserva.vehiculo
      ? reserva.vehiculo.placa
      : "-");

    agregarCelda(fila, servicios.join(", ") || "-");

    agregarCelda(fila, reserva.horario
      ? reserva.horario.fecha
      : "-");

    agregarCelda(fila, reserva.horario
      ? reserva.horario.hora.slice(0, 5)
      : "-");

    agregarCelda(fila, "₡" + Number(reserva.total).toLocaleString("es-CR"));

    agregarEstado(fila, reserva);

    tablaReservas.appendChild(fila);
  }

  if (tablaReservas.rows.length === 0) {
    mensajeTabla(tablaReservas, "No hay reservas registradas.", 8);
  }
}


// ---------- Cerrar sesion ----------

document.getElementById("cerrarSesion").addEventListener(
  "click", async function () {

    const resultado = await cerrarSesion();

    if (resultado.error) {
      mostrarMensaje(resultado.error, "danger");
      return;
    }

    window.location.href = "registro.html";

  }
);


// ---------- Al abrir la pagina ----------

if (revisarConfiguracion()) {
  validarAdministrador();
}

// Crea la lista de estados de una reserva
function agregarEstado(fila, reserva) {

  const celda = document.createElement("td");
  const lista = document.createElement("select");

  lista.className = "form-select form-select-sm";

  const estados = [
    "Pendiente",
    "Confirmada",
    "En proceso",
    "Finalizada",
    "Cancelada"
  ];

  for (let i = 0; i < estados.length; i++) {

    const opcion = document.createElement("option");

    opcion.value = estados[i];
    opcion.textContent = estados[i];

    lista.appendChild(opcion);
  }

  lista.value = reserva.estado;

  // Guarda el estado cuando el administrador lo cambia
  lista.addEventListener("change", async function () {

    lista.disabled = true;

    try {

      const resultado = await actualizarEstadoReserva(
        reserva.idreserva,
        lista.value
      );

      if (resultado.error) {

        alert(resultado.error);
        lista.value = reserva.estado;

      } else {

        reserva.estado = lista.value;
        alert("Estado actualizado correctamente.");

      }

    } catch (error) {

      lista.value = reserva.estado;
      alert("No se pudo actualizar el estado.");

    } finally {

      lista.disabled = false;

    }
  });

  celda.appendChild(lista);
  fila.appendChild(celda);
}