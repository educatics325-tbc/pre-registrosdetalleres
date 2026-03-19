const URL = "https://script.google.com/macros/s/AKfycbyWAnsHucALiWzTwySt0KNlz188o9woYKg9IDTI9N_y2PP5PQg6yU0IQYP93PKK4ZlW/exec";

let usuarioActual = {
  id: "",
  nombre: ""
};

let ultimoRegistro = {};

// Navegación
function mostrarRegistro() {
  ocultarTodo();
  document.getElementById("registro").classList.remove("hidden");
}

function mostrarLogin() {
  ocultarTodo();
  document.getElementById("login").classList.remove("hidden");
}

function volverInicio() {
  ocultarTodo();
  document.getElementById("inicio").classList.remove("hidden");
}

function ocultarTodo() {
  const secciones = document.querySelectorAll(".container > div");
  secciones.forEach(div => div.classList.add("hidden"));
}

// Crear cuenta
async function crearCuenta() {
  const nombre = document.getElementById("nombre").value.trim().toUpperCase();
  const edad = document.getElementById("edad").value;
  const localidad = document.getElementById("localidad").value.trim().toUpperCase();
  const celular = document.getElementById("celular").value.trim();

  if (!nombre || !edad || !localidad || !celular) {
    alert("Completa todos los campos");
    return;
  }

  const datos = {
    accion: "crearUsuario",
    nombre,
    edad,
    localidad,
    celular
  };

  const res = await fetch(URL, {
    method: "POST",
    body: JSON.stringify(datos)
  });

  const data = await res.json();

  usuarioActual.id = data.id;
  usuarioActual.nombre = nombre;

  ultimoRegistro = {
    nombre: nombre,
    id: data.id
  };

  if (data.existe) {
    mostrarModal(`
      ⚠️ Ya estás registrado<br><br>
      Nombre: ${nombre}<br>
      Tu ID es: <b>${data.id}</b>
    `);
  } else {
    mostrarModal(`
      ✅ Registro exitoso<br><br>
      Nombre: ${nombre}<br>
      Tu ID es: <b>${data.id}</b><br><br>
      Toma captura de este ID
    `);
  }
}

// Login
async function entrar() {
  const id = document.getElementById("idUsuario").value.trim();

  if (!id) {
    alert("Ingresa tu ID");
    return;
  }

  const res = await fetch(URL, {
    method: "POST",
    body: JSON.stringify({ accion: "validarID", id: id })
  });

  const data = await res.json();

  if (data.valido) {
    usuarioActual.id = id;
    usuarioActual.nombre = data.nombre;

    cargarTalleres();
  } else {
    alert("ID no válido");
  }
}

// Talleres
async function cargarTalleres() {
  ocultarTodo();
  document.getElementById("talleres").classList.remove("hidden");

  const res = await fetch(URL, {
    method: "POST",
    body: JSON.stringify({ accion: "obtenerTalleres" })
  });

  const talleres = await res.json();

  const contenedor = document.getElementById("listaTalleres");
  contenedor.innerHTML = "";

  talleres.forEach(t => {
    let div = document.createElement("div");
    div.classList.add("card");

    div.innerHTML = `
      <p><b>${t.nombre}</b></p>
      <p>${t.fecha} - ${t.hora}</p>
      <p>Cupo: ${t.cupo}</p>
      <button onclick="inscribirse('${t.nombre}', '${t.fecha}')">Inscribirse</button>
    `;

    contenedor.appendChild(div);
  });
}

// Inscribirse
async function inscribirse(taller, fecha) {

  if (!usuarioActual.id) {
    alert("Debes iniciar sesión primero");
    return;
  }

  const res = await fetch(URL, {
    method: "POST",
    body: JSON.stringify({
      accion: "registrarTaller",
      id: usuarioActual.id,
      taller: taller
    })
  });

  const data = await res.json();

  if (data.success) {

    ultimoRegistro = {
      nombre: usuarioActual.nombre,
      id: usuarioActual.id,
      taller: taller,
      fecha: fecha
    };

    mostrarModal(`
      ✅ Inscripción exitosa<br><br>
      Nombre: ${usuarioActual.nombre}<br>
      ID: ${usuarioActual.id}<br>
      Taller: ${taller}<br>
      Fecha: ${fecha}
    `);

  } else {
    alert("Sin cupo disponible");
  }
}

// Modal
function mostrarModal(texto) {
  document.getElementById("datosRegistro").innerHTML = texto;
  document.getElementById("modal").classList.remove("hidden");
}

function cerrarModal() {
  document.getElementById("modal").classList.add("hidden");
}

// WhatsApp
function enviarWhatsApp() {
  let numero = "527297345453";

  let mensaje = `Hola, me inscribí al taller de: ${ultimoRegistro.taller}
El día: ${ultimoRegistro.fecha}
Mi nombre es: ${ultimoRegistro.nombre}
Mi ID es: ${ultimoRegistro.id}`;

  window.open(`https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`);
}