const SUPABASE_URL = "https://qemapenoukfuyvymmkjp.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFlbWFwZW5vdWtmdXl2eW1ta2pwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTI2Mjk4ODIsImV4cCI6MjEwODIwNTg4Mn0.uZCnb4BUJkn3SfHGrkaJ5pnrjTwStuOGUzE7Uim1DKw";

//  Conexion a la base de datos de Supabase

const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);


// ---------- Funciones generales ----------

// Muestra un mensaje en la caja
function mostrarMensaje(texto, tipo, id = "mensaje") {
  const caja = document.getElementById(id);

  if (caja) {
    caja.className = "alert alert-" + tipo;
    caja.textContent = texto;
  }
}

// Avisa si todavia no se pusieron los datos de Supabase
function revisarConfiguracion() {
  if (SUPABASE_URL.indexOf("TU-PROYECTO") !== -1) {
    mostrarMensaje("Falta poner la URL y la clave de Supabase en js/app.js", "warning");
    return false;
  }
  return true;
}

// ---------- Autenticacion ----------

// Inicia la sesion del usuario
async function iniciarSesion(correo, contrasena) {
  const respuesta = await db.auth.signInWithPassword({
    email: correo,
    password: contrasena
  });

  if (respuesta.error) {
    return { error: respuesta.error.message };
  }

  return { ok: true };
}

// Obtiene los datos del usuario conectado
async function obtenerUsuarioActual() {
  const sesion = await db.auth.getUser();

  if (sesion.error || !sesion.data.user) {
    return null;
  }

  const respuesta = await db
    .from("usuario")
    .select("idusuario, nombre, correo, rol, activo")
    .eq("auth_id", sesion.data.user.id)
    .eq("activo", true);

  if (respuesta.error || respuesta.data.length === 0) {
    return null;
  }

  return respuesta.data[0];
}

// Cierra la sesion del usuario
async function cerrarSesion() {
  const respuesta = await db.auth.signOut();

  if (respuesta.error) {
    return { error: respuesta.error.message };
  }

  return { ok: true };
}



// ---------- Servicios ----------

// Trae los servicios activos
async function obtenerServicios() {
  const respuesta = await db
    .from("servicio")
    .select("idservicio, nombre")
    .eq("activo", true)
    .order("nombre");

  if (respuesta.error) {
    console.log(respuesta.error.message);
    return [];
  }
  return respuesta.data;
}

// Trae el precio de un servicio segun el tipo de vehiculo
async function obtenerPrecio(idservicio, tipovehiculo) {
  const respuesta = await db
    .from("precioservicio")
    .select("precio")
    .eq("idservicio_fk", idservicio)
    .eq("tipovehiculo", tipovehiculo);

  if (respuesta.error || respuesta.data.length === 0) {
    return null;
  }
  return respuesta.data[0].precio;
}



// ---------- Clientes ----------


// Trae todos los clientes junto con sus vehiculos
async function obtenerClientes() {
  const respuesta = await db
    .from("usuario")
    .select(`
      idusuario,
      nombre,
      correo,
      vehiculo(placa, marca, modelo, tipovehiculo)
    `)
    .eq("rol", "Cliente")
    .order("nombre");

  if (respuesta.error) {
    console.log(respuesta.error.message);
    return { error: respuesta.error.message };
  }

  return { datos: respuesta.data };
}

// Registra un cliente nuevo
// c = { nombre, correo, contrasena }
async function registrarCliente(c) {
  const respuesta = await db.auth.signUp({
    email: c.correo,
    password: c.contrasena,
    options: {
      data: {
        nombre: c.nombre
      }
    }
  });

  if (respuesta.error) {
    return { error: respuesta.error.message };
  }

  return {
    ok: true,
    sesion: respuesta.data.session
  };
}


// ---------- Vehiculos ----------

// Guarda un vehiculo del cliente conectado
// v = { placa, marca, modelo, tipo }
async function registrarVehiculo(v) {
  const usuario = await obtenerUsuarioActual();

  if (!usuario || usuario.rol !== "Cliente") {
    return { error: "Debe iniciar sesion como cliente." };
  }

  const vehiculo = await db
    .from("vehiculo")
    .insert({
      idusuario_fk: usuario.idusuario,
      placa: v.placa,
      marca: v.marca,
      modelo: v.modelo,
      tipovehiculo: v.tipo
    });

  if (vehiculo.error) {
    if (vehiculo.error.code === "23505") {
      return { error: "Esa placa ya esta registrada." };
    }

    return { error: vehiculo.error.message };
  }

  return { ok: true };
}

// Trae los vehiculos del cliente conectado
async function obtenerVehiculos() {
  const usuario = await obtenerUsuarioActual();

  if (!usuario || usuario.rol !== "Cliente") {
    return [];
  }

  const respuesta = await db
    .from("vehiculo")
    .select("idvehiculo, placa, marca, modelo, tipovehiculo")
    .eq("idusuario_fk", usuario.idusuario)
    .order("idvehiculo");

  if (respuesta.error) {
    console.log(respuesta.error.message);
    return [];
  }

  return respuesta.data;
}



// ---------- Horarios y reservas ----------

// Trae todos los horarios desde hoy (libres y ocupados)
async function obtenerHorarios() {
  const hoy = new Date().toISOString().slice(0, 10);   // formato AAAA-MM-DD

  const respuesta = await db
    .from("horario")
    .select("idhorario, fecha, hora, disponible")
    .gte("fecha", hoy)
    .order("fecha")
    .order("hora");

  if (respuesta.error) {
    console.log(respuesta.error.message);
    return [];
  }
  return respuesta.data;
}


// Crea una reserva del cliente conectado
// r = { idvehiculo, idhorario, idservicio }

async function crearReserva(r) {

  const respuesta = await db.rpc("registrar_reserva", {

    p_idvehiculo: r.idvehiculo,
    p_idhorario: r.idhorario,
    p_idservicio: r.idservicio

  });

  if (respuesta.error) {

    return {
      error: respuesta.error.message,
      ocupado:
        respuesta.error.code === "23505" ||
        respuesta.error.message.includes(
          "horario no esta disponible"
        )
    };
  }

  return {
    ok: true,
    idreserva: respuesta.data
  };
}

// Trae las reservas registradas
async function obtenerReservas() {
  const respuesta = await db
    .from("reserva")
    .select(`
      idreserva,
      total,
      estado,
      usuario(nombre),
      vehiculo(placa, marca, modelo),
      horario(fecha, hora),
      detallereserva(
        servicio(nombre)
      )
    `)
    .order("idreserva", { ascending: false });

  if (respuesta.error) {
    console.log(respuesta.error.message);
    return { error: respuesta.error.message };
  }

  return { datos: respuesta.data };
}

// Actualiza el estado de una reserva
async function actualizarEstadoReserva(idreserva, estado) {
  const respuesta = await db
    .from("reserva")
    .update({ estado: estado })
    .eq("idreserva", idreserva)
    .select("idreserva, estado")
    .single();

  if (respuesta.error) {
    return { error: respuesta.error.message };
  }

  return { ok: true };
}