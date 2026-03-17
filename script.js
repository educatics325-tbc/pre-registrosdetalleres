const form = document.getElementById("registroForm");
const mensaje = document.getElementById("mensaje");

form.addEventListener("submit", function(e) {

e.preventDefault();

const nombre = document.getElementById("nombre").value;
const celular = document.getElementById("celular").value;
const ciudad = document.getElementById("ciudad").value;
const edad = document.getElementById("edad").value;
const taller = document.getElementById("taller").value;

// 🚫 VALIDAR TALLER
if (!taller || taller === "") {
mensaje.textContent = "⚠️ Selecciona un taller del calendario";
mensaje.style.color = "red";
return;
}

// SOLO GENERAMOS PIN (EL ID VIENE DEL SERVIDOR)
const datos = {
nombre,
celular,
ciudad,
edad,
taller
};

// ENVIAR A GOOGLE SHEETS
fetch("https://script.google.com/macros/s/AKfycbyODgb2YNB8dy6W8OMJJbZZM6hTyc06pJBpOdTYNk_yNqfWI96LKa7d28e57VGZK_9s0A/exec", {
method: "POST",
body: JSON.stringify(datos)
})
.then(res => res.json()) // 👈 IMPORTANTE
.then(respuesta => {

// 🔥 USAR DATOS REALES DEL SERVIDOR
const id = respuesta.id;
const pin = respuesta.pin;

// ===== MODAL =====
const modal = document.getElementById("modalID");
const textoID = document.getElementById("textoID");
const contador = document.getElementById("contador");
const btnWA = document.getElementById("btnWA");

textoID.innerHTML =
"👤 <b>Nombre:</b> " + nombre + "<br>" +
"📚 <b>Taller:</b> " + taller + "<br>" +
"🔑 <b>ID:</b> " + id + "<br>" +
"🔒 <b>PIN:</b> " + pin;

modal.style.display = "flex";

// ===== BOTÓN WHATSAPP =====
const telefono = "527297345453";

const mensajeWA =
"Hola, me registré al taller.\n\n" +
"Nombre: " + nombre + "\n" +
"Taller: " + taller + "\n" +
"PIN: " + pin + "\n" +
"ID: " + id;

const url = "https://api.whatsapp.com/send?phone=" + telefono + "&text=" + encodeURIComponent(mensajeWA);

btnWA.onclick = function(){
window.open(url, "_blank");
};

// ===== CUENTA REGRESIVA 30 SEG =====
let tiempo = 30;
contador.textContent = tiempo;

const intervalo = setInterval(() => {
tiempo--;
contador.textContent = tiempo;

if (tiempo === 0) {
clearInterval(intervalo);
modal.style.display = "none";
}
}, 1000);

// LIMPIAR FORM
form.reset();
document.getElementById("taller").value = "";

})
.catch(error => {
mensaje.textContent = "❌ Error, intenta de nuevo";
mensaje.style.color = "red";
});

});


// ===== CALENDARIO =====

const calendario = document.getElementById("calendario");

fetch("https://script.google.com/macros/s/AKfycbwvouTmQAkQVRwmvoFR4DnJj8WV45GNHb6mnnYd8XVZ0hs0Gv-2xf2cVvh4vop1IbNKBw/exec")
.then(res => res.json())
.then(data => {

data.forEach(t => {

const div = document.createElement("div");
div.className = "dia";

let fecha = new Date(t.fecha);

let fechaBonita = fecha.toLocaleDateString("es-MX", {
day: "numeric",
month: "long",
year: "numeric"
});

let cuposTexto = "";

if (t.cupos <= 0) {
cuposTexto = "❌ AGOTADO";
div.style.background = "#ffd6d6";
} else {
cuposTexto = "Quedan " + t.cupos + " lugares";
div.style.background = "#eaffea";
}

div.innerHTML =
"<strong>" + fechaBonita + "</strong> - " +
t.taller + " (" + t.hora + ")" +
"<br><small>" + cuposTexto + "</small>";

if (t.cupos > 0) {

div.style.cursor = "pointer";

div.onclick = function(){

document.getElementById("taller").value =
t.taller + " | " + fechaBonita + " | " + t.hora;

mensaje.textContent =
"✅ Taller seleccionado: " + t.taller + " (" + t.hora + ")";
mensaje.style.color = "green";

};

}

calendario.appendChild(div);

});

});