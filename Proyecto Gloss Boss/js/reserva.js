
// ---------- Variables generales ----------

const formulario = document.getElementById("formReserva");
const calendario = document.getElementById("calendario");
const textoElegido = document.getElementById("seleccion");
const aviso = document.getElementById("aviso");
const listaServicios = document.getElementById("servicio");
const listaVehiculos = document.getElementById("vehiculo");
const campoPrecio = document.getElementById("precio");
const btnReservar = document.getElementById("btnReservar");

let elegido = null;
let clienteActual = null;
let vehiculos = [];
let precioActual = null;
let consultandoPrecio = false;
let guardando = false;
let consultaPrecio = 0;


// ---------- Validacion del cliente ----------

// Verifica que el usuario haya iniciado sesion
async function validarCliente() {

  clienteActual = await obtenerUsuarioActual();

  if (!clienteActual || clienteActual.rol !== "Cliente") {

    document.getElementById("sinSesion")
      .classList.remove("d-none");

    return;
  }

  // Muestra el contenido de la reserva
  document.getElementById("contenidoReserva")
    .classList.remove("d-none");

  // Muestra los datos del cliente conectado
  document.getElementById("nombreCliente").value =
    clienteActual.nombre;

  document.getElementById("correoCliente").value =
    clienteActual.correo;

  await cargarVehiculos();
  await cargarServicios();
  await cargarCalendario();
}


// ---------- Vehiculos ----------

// Llena la lista con los vehiculos del cliente
async function cargarVehiculos() {

  vehiculos = await obtenerVehiculos();

  if (vehiculos.length === 0) {

    document.getElementById("sinVehiculos")
      .classList.remove("d-none");

    return;
  }

  for (let i = 0; i < vehiculos.length; i++) {

    const opcion = document.createElement("option");

    opcion.value = vehiculos[i].idvehiculo;

    opcion.textContent =
      vehiculos[i].placa + " - " +
      vehiculos[i].marca + " " +
      vehiculos[i].modelo + " (" +
      vehiculos[i].tipovehiculo + ")";

    listaVehiculos.appendChild(opcion);
  }
}


// ---------- Servicios ----------

// Llena el select con los servicios de la base de datos
async function cargarServicios() {

  const servicios = await obtenerServicios();

  for (let i = 0; i < servicios.length; i++) {

    const opcion = document.createElement("option");

    opcion.value = servicios[i].idservicio;
    opcion.textContent = servicios[i].nombre;

    listaServicios.appendChild(opcion);
  }
}


// ---------- Precio del servicio ----------

// Consulta el precio segun el vehiculo y servicio
async function actualizarPrecio() {

  const numeroConsulta = ++consultaPrecio;

  precioActual = null;
  campoPrecio.value = "₡0";
  consultandoPrecio = false;

  actualizarBoton();

  if (listaVehiculos.value === "" ||
      listaServicios.value === "") {
    return;
  }

  let vehiculoSeleccionado = null;

  for (let i = 0; i < vehiculos.length; i++) {

    if (String(vehiculos[i].idvehiculo) ===
        listaVehiculos.value) {

      vehiculoSeleccionado = vehiculos[i];
      break;
    }
  }

  if (vehiculoSeleccionado === null) {
    return;
  }

  consultandoPrecio = true;
  campoPrecio.value = "Consultando...";

  const precio = await obtenerPrecio(
    Number(listaServicios.value),
    vehiculoSeleccionado.tipovehiculo
  );

  // Evita mostrar el precio de una seleccion anterior
  if (numeroConsulta !== consultaPrecio) {
    return;
  }

  consultandoPrecio = false;

  if (precio === null) {

    campoPrecio.value = "No disponible";

    mostrarMensaje(
      "No se encontro el precio del servicio.",
      "warning"
    );

    actualizarBoton();
    return;
  }

  precioActual = Number(precio);

  campoPrecio.value =
    "₡" + precioActual.toLocaleString("es-CR");

  document.getElementById("mensaje")
    .classList.add("d-none");

  actualizarBoton();
}


// Consulta el precio cuando cambia el vehiculo
listaVehiculos.addEventListener(
  "change", actualizarPrecio
);

// Consulta el precio cuando cambia el servicio
listaServicios.addEventListener(
  "change", actualizarPrecio
);


// ---------- Calendario ----------

// Dibuja el calendario: una columna por dia
// y una fila por hora
async function cargarCalendario() {

  const horarios = await obtenerHorarios();

  let fechas = [];
  const horas = [];
  const mapa = {};

  // Sacar las fechas y horas sin repetir
  for (let i = 0; i < horarios.length; i++) {

    const h = horarios[i];
    const hora = h.hora.slice(0, 5);

    if (fechas.indexOf(h.fecha) === -1) {
      fechas.push(h.fecha);
    }

    if (horas.indexOf(hora) === -1) {
      horas.push(hora);
    }

    mapa[h.fecha + " " + hora] = h;
  }

  fechas.sort();
  horas.sort();

  fechas = fechas.slice(0, 6);

  // Encabezado con los dias
  let html = "<thead><tr><th>Hora</th>";

  for (let i = 0; i < fechas.length; i++) {

    html += "<th>" + nombreDia(fechas[i]) + "</th>";
  }

  html += "</tr></thead><tbody>";

  // Una fila por cada hora
  for (let i = 0; i < horas.length; i++) {

    html += "<tr><th scope='row'>" +
            horas[i] + "</th>";

    for (let j = 0; j < fechas.length; j++) {

      const h = mapa[fechas[j] + " " + horas[i]];

      if (!h) {

        html += "<td>-</td>";

      } else if (h.disponible) {

        html += "<td><button type='button' " +
          "class='btn btn-sm boton-espacio libre' " +
          "data-id='" + h.idhorario + "' " +
          "data-texto='" + nombreDia(fechas[j]) +
          " a las " + horas[i] +
          "'>Libre</button></td>";

      } else {

        html += "<td><button type='button' " +
          "class='btn btn-sm boton-espacio ocupado' " +
          "disabled>Ocupado</button></td>";
      }
    }

    html += "</tr>";
  }

  html += "</tbody>";

  if (horarios.length === 0) {

    html = "<tbody><tr><td>" +
      "No hay horarios disponibles para consultar." +
      "</td></tr></tbody>";
  }

  calendario.innerHTML = html;

  // Reinicia el espacio seleccionado
  elegido = null;
  textoElegido.textContent = "Ninguno";

  // Los botones libres se pueden elegir
  const libres = document.querySelectorAll(".libre");

  for (let i = 0; i < libres.length; i++) {

    libres[i].addEventListener(
      "click", elegirEspacio
    );
  }

  actualizarBoton();
}


// Convierte una fecha en el nombre del dia
function nombreDia(fecha) {

  const partes = fecha.split("-");

  const dia = new Date(fecha + "T00:00:00")
    .toLocaleDateString("es-CR", {
      weekday: "short"
    });

  return dia + " " + partes[2] + "/" + partes[1];
}


// Cuando el cliente toca un espacio libre
function elegirEspacio() {

  if (guardando) {
    return;
  }

  quitarSeleccion();

  elegido = this;

  this.className =
    "btn btn-sm boton-espacio elegido";

  this.textContent = "Elegido";

  textoElegido.textContent =
    this.getAttribute("data-texto");

  aviso.classList.add("d-none");

  actualizarBoton();
}


// Deja el espacio elegido como libre otra vez
function quitarSeleccion() {

  if (elegido !== null) {

    elegido.className =
      "btn btn-sm boton-espacio libre";

    elegido.textContent = "Libre";

    elegido = null;
  }

  textoElegido.textContent = "Ninguno";

  actualizarBoton();
}


// ---------- Validacion del formulario ----------

// Habilita el boton cuando los datos estan completos
function actualizarBoton() {

  if (clienteActual !== null &&
      listaVehiculos.value !== "" &&
      listaServicios.value !== "" &&
      elegido !== null &&
      precioActual !== null &&
      !consultandoPrecio &&
      !guardando) {

    btnReservar.disabled = false;

  } else {

    btnReservar.disabled = true;
  }
}


// ---------- Reservar ----------

formulario.addEventListener("submit", async function (e) {

  e.preventDefault();

  if (guardando) {
    return;
  }

  if (elegido === null) {

    aviso.classList.remove("d-none");
    return;
  }

  if (precioActual === null ||
      consultandoPrecio ||
      listaVehiculos.value === "" ||
      listaServicios.value === "") {

    mostrarMensaje(
      "Complete los datos de la reserva.",
      "warning"
    );

    return;
  }

  const datos = {

    idvehiculo: Number(listaVehiculos.value),

    idhorario: Number(
      elegido.getAttribute("data-id")
    ),

    idservicio: Number(listaServicios.value)
  };

  const textoFecha =
    elegido.getAttribute("data-texto");

  const nombreServicio =
    listaServicios.options[
      listaServicios.selectedIndex
    ].textContent;

  guardando = true;
  actualizarBoton();

  try {

    const resultado = await crearReserva(datos);

    if (resultado.error) {

      mostrarMensaje(resultado.error, "danger");

      if (resultado.ocupado) {
        await cargarCalendario();
      }

      return;
    }

    guardando = false;

    formulario.reset();

    await cargarCalendario();

    mostrarMensaje(
      "Reserva realizada: " +
      nombreServicio + ", " +
      textoFecha +
      ". Estado: pendiente.",
      "success"
    );

  } catch (error) {

    mostrarMensaje(
      "No se pudo completar la reserva.",
      "danger"
    );

  } finally {

    guardando = false;
    actualizarBoton();
  }
});


// ---------- Cancelar ----------

formulario.addEventListener("reset", function (e) {

  e.preventDefault();

  if (guardando) {
    return;
  }

  listaVehiculos.value = "";
  listaServicios.value = "";

  consultaPrecio++;
  consultandoPrecio = false;

  campoPrecio.value = "₡0";
  precioActual = null;

  quitarSeleccion();

  aviso.classList.add("d-none");

  document.getElementById("mensaje")
    .classList.add("d-none");

  actualizarBoton();
});


// ---------- Al abrir la pagina ----------

if (revisarConfiguracion()) {

  validarCliente();
}

