
// Pagina de Mi cuenta. Usa las funciones de app.js

const formulario = document.getElementById("formCliente");
const formularioLogin = document.getElementById("formLogin");
const formularioVehiculo = document.getElementById("formVehiculo");
const tabla = document.getElementById("tablaVehiculos");

const seccionLogin = document.getElementById("seccionLogin");
const seccionRegistro = document.getElementById("seccionRegistro");
const seccionPerfil = document.getElementById("seccionPerfil");


// ---------- Funciones generales ----------

// Agrega una celda con texto a una fila
function agregarCelda(fila, texto) {
  const celda = document.createElement("td");
  celda.textContent = texto;
  fila.appendChild(celda);
}

// Muestra una seccion y oculta las demas
function mostrarSeccion(seccion) {
  seccionLogin.classList.add("d-none");
  seccionRegistro.classList.add("d-none");
  seccionPerfil.classList.add("d-none");

  seccion.classList.remove("d-none");
}


// ---------- Mostrar formularios ----------

// Muestra el formulario de registro
document.getElementById("mostrarRegistro").addEventListener("click", function () {
  mostrarSeccion(seccionRegistro);
});

// Regresa al formulario de inicio de sesion
document.getElementById("mostrarLogin").addEventListener("click", function () {
  mostrarSeccion(seccionLogin);
});


// ---------- Vehiculos ----------

// Muestra los vehiculos del cliente conectado
async function cargarVehiculos() {
  const vehiculos = await obtenerVehiculos();
  tabla.innerHTML = "";

  for (let i = 0; i < vehiculos.length; i++) {
    const v = vehiculos[i];
    const fila = document.createElement("tr");

    agregarCelda(fila, v.placa);
    agregarCelda(fila, v.marca);
    agregarCelda(fila, v.modelo);
    agregarCelda(fila, v.tipovehiculo);

    tabla.appendChild(fila);
  }
}


// ---------- Perfil del usuario ----------

// Revisa el usuario conectado y su rol
async function cargarPerfil() {
  const usuario = await obtenerUsuarioActual();

  if (!usuario) {
    mostrarSeccion(seccionLogin);
    return false;
  }

  // Si es administrador, abre el panel administrativo
  if (usuario.rol === "Administrador") {
    window.location.href = "admin.html";
    return true;
  }

  // Si es cliente, muestra su perfil
  if (usuario.rol === "Cliente") {
    document.getElementById("nombreCliente").textContent = usuario.nombre;
    document.getElementById("correoCliente").textContent = usuario.correo;

    mostrarSeccion(seccionPerfil);
    await cargarVehiculos();

    return true;
  }

  mostrarSeccion(seccionLogin);
  return false;
}


// ---------- Inicio de sesion ----------

// Ingresar con correo y contrasena
formularioLogin.addEventListener("submit", async function (e) {
  e.preventDefault();

  const correo = document.getElementById("correoLogin").value.trim();
  const contrasena = document.getElementById("contrasenaLogin").value;

  const resultado = await iniciarSesion(correo, contrasena);

  if (resultado.error) {
    mostrarMensaje(
      "No se pudo iniciar sesion. Revise sus credenciales.",
      "danger",
      "mensajeLogin"
    );
    return;
  }

  formularioLogin.reset();

  const perfil = await cargarPerfil();

  if (!perfil) {
    await cerrarSesion();

    mostrarMensaje(
      "No se encontro un perfil activo para este usuario.",
      "danger",
      "mensajeLogin"
    );
  }
});


// ---------- Registro de clientes ----------

// Registra una cuenta nueva en Supabase
formulario.addEventListener("submit", async function (e) {
  e.preventDefault();

  const contrasena = document.getElementById("contrasena").value;
  const confirmar = document.getElementById("confirmarContrasena").value;

  // Revisa que las contrasenas sean iguales
  if (contrasena !== confirmar) {
    mostrarMensaje("Las contrasenas no coinciden.", "danger");
    return;
  }

  const datos = {
    nombre: document.getElementById("nombre").value.trim() + " " +
            document.getElementById("apellido").value.trim(),

    correo: document.getElementById("correo").value.trim(),
    contrasena: contrasena
  };

  const resultado = await registrarCliente(datos);

  if (resultado.error) {
    mostrarMensaje(resultado.error, "danger");
    return;
  }

  formulario.reset();

  // Si Supabase solicita confirmar el correo
  if (!resultado.sesion) {
    mostrarMensaje(
      "Revise su correo electronico para confirmar su cuenta.",
      "success"
    );
    return;
  }

  // Si la sesion ya esta activa
  const perfil = await cargarPerfil();

  if (!perfil) {
    await cerrarSesion();

    mostrarMensaje(
      "No se pudo cargar el perfil. Intente iniciar sesion.",
      "warning",
      "mensajeLogin"
    );
  }
});


// ---------- Registro de vehiculos ----------

// Guarda un vehiculo del cliente conectado
formularioVehiculo.addEventListener("submit", async function (e) {
  e.preventDefault();

  const datos = {
    placa: document.getElementById("placa").value.trim().toUpperCase(),
    marca: document.getElementById("marca").value.trim(),
    modelo: document.getElementById("modelo").value.trim(),
    tipo: document.getElementById("tipo").value
  };

  const resultado = await registrarVehiculo(datos);

  if (resultado.error) {
    mostrarMensaje(resultado.error, "danger", "mensajeVehiculo");
    return;
  }

  mostrarMensaje(
    "Vehiculo registrado correctamente.",
    "success",
    "mensajeVehiculo"
  );

  formularioVehiculo.reset();
  await cargarVehiculos();
});


// ---------- Cerrar sesion ----------

// Cierra la sesion del usuario
document.getElementById("cerrarSesion").addEventListener("click", async function () {

  const resultado = await cerrarSesion();

  if (resultado.error) {
    mostrarMensaje(resultado.error, "danger", "mensajeVehiculo");
    return;
  }

  // Limpia los datos del cliente
  document.getElementById("nombreCliente").textContent = "";
  document.getElementById("correoCliente").textContent = "";

  tabla.innerHTML = "";

  formularioLogin.reset();
  formulario.reset();
  formularioVehiculo.reset();

  document.getElementById("mensaje").classList.add("d-none");
  document.getElementById("mensajeVehiculo").classList.add("d-none");

  mostrarSeccion(seccionLogin);

  mostrarMensaje(
    "Sesion cerrada correctamente.",
    "success",
    "mensajeLogin"
  );
});


// ---------- Al abrir la pagina ----------

if (revisarConfiguracion()) {
  cargarPerfil();
}
