const URL = "https://script.google.com/macros/s/AKfycbxedtrjwED6XLyF4eFRy22qoAdoywuLeGThcbj_PedKOU2h-MhldSa4SsNEwrhgkUqy/exec";

let usuarioActual = {
  id: "",
  nombre: ""
};

let ultimoRegistro = {};

// 🔥 NOTIFICACIÓN TIPO APP
function mostrarToast(texto) {
  let toast = document.createElement("div");
  toast.innerText = texto;
  toast.className = "toast";

  document.body.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3000);
}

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

// 🔥 LIMPIAR TEXTO
function limpiarTexto(input) {
  let valor = input.value;

  valor = valor.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  valor = valor.replace(/[^A-Za-z\s]/g, "");
  valor = valor.replace(/^\s+/, "");
  valor = valor.replace(/\s+/g, " ");
  valor = valor.toUpperCase();

  input.value = valor;
}

// Crear cuenta
async function crearCuenta() {
  const nombre = document.getElementById("nombre").value.trim();
  const edad = document.getElementById("edad").value;
  const localidad = document.getElementById("localidad").value.trim();
  const celular = document.getElementById("celular").value.trim();

  if (!nombre || !edad || !localidad || !celular) {
    mostrarToast("Completa todos los campos");
    return;
  }

  mostrarToast("Registrando...");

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
    mostrarToast("Ingresa tu ID");
    return;
  }

  mostrarToast("Validando...");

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
    mostrarToast("ID no válido");
  }
}

// 🔥 CALENDARIO NIVEL DIOS
async function cargarTalleres() {
  ocultarTodo();
  document.getElementById("talleres").classList.remove("hidden");

  const res = await fetch(URL, {
    method: "POST",
    body: JSON.stringify({ accion: "obtenerTalleres" })
  });

  const talleres = await res.json();

  const res2 = await fetch(URL, {
    method: "POST",
    body: JSON.stringify({
      accion: "obtenerMisTalleres",
      id: usuarioActual.id
    })
  });

  const misTalleres = await res2.json();

  const contenedor = document.getElementById("listaTalleres");
  contenedor.innerHTML = "";

  let grupos = {};

  talleres.forEach(t => {
    if (!grupos[t.fecha]) grupos[t.fecha] = [];
    grupos[t.fecha].push(t);
  });

  for (let fecha in grupos) {

    let grupoDiv = document.createElement("div");
    grupoDiv.classList.add("fecha-grupo");

    grupoDiv.innerHTML = `<div class="fecha-titulo">📅 ${fecha}</div>`;

    grupos[fecha].forEach(t => {

      let yaInscrito = misTalleres.includes(t.nombre);

      let card = document.createElement("div");
      card.classList.add("taller-card");

      card.innerHTML = `
        <p><b>${t.nombre}</b></p>
        <p>🕒 ${t.hora}</p>
        <p>👥 Cupo: ${t.cupo}</p>
        ${
          yaInscrito
            ? `<button disabled style="background:gray">YA INSCRITO</button>`
            : `<button onclick="inscribirse('${t.nombre}', '${t.fecha}', this)">
                Inscribirme
              </button>`
        }
      `;

      grupoDiv.appendChild(card);
    });

    contenedor.appendChild(grupoDiv);
  }
}

// Inscribirse
async function inscribirse(taller, fecha, btn) {

  if (!usuarioActual.id) {
    mostrarToast("Debes iniciar sesión primero");
    return;
  }

  // 🔥 EFECTO BOTÓN
  if (btn) {
    btn.innerText = "Cargando...";
    btn.disabled = true;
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

    mostrarToast("Registrado correctamente");

    cargarTalleres();

  } else if (data.mensaje === "YA INSCRITO") {
    mostrarToast("Ya estás inscrito en este taller");
  } else {
    mostrarToast("Sin cupo disponible");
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