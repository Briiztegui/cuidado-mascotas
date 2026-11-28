
import { serviciosAPI } from "./api.js";
import { obtenerUsuario } from "./auth-guard.js";

const usuario = obtenerUsuario();

/*
 VARIABLES
*/

const servicios = [];
let servicioSeleccionado = null;
let fechaCalendario = new Date();

/*
 SELECTORES DEL DOM
*/

const formularioServicio = document.getElementById("formularioServicio");
const nombreServicio = document.getElementById("nombreServicio");
const descripcion = document.getElementById("descripcion");
const precio = document.getElementById("precio");
const categoria = document.getElementById("categoria");
const serviciosActivos = document.getElementById("serviciosActivos");
const mensajeSinServicios = document.getElementById("mensajeSinServicios");
const diasDisponibles = document.querySelectorAll('input[name="diasDisponibles"]');
const modalCalendario = document.getElementById("modalCalendario");
const tituloCalendario = document.getElementById("tituloCalendario");
const calendario = document.getElementById("calendario");

/*
 FUNCIONES
*/

function mostrarServicio(servicio) {

    const columna = document.createElement("div");
    columna.classList.add("col-12", "col-md-6", "col-lg-4");

    const tarjeta = document.createElement("div");
    tarjeta.classList.add("card", "filter-card", "shadow-sm", "h-100", "p-3");

    const titulo = document.createElement("h3");
    titulo.classList.add("h5");
    titulo.textContent = servicio.nombre;

    const textoDescripcion = document.createElement("p");
    textoDescripcion.textContent = servicio.descripcion;

    const textoCategoria = document.createElement("p");
    textoCategoria.textContent = "Categoría: " + servicio.categoria;

    const textoPrecio = document.createElement("p");
    textoPrecio.textContent = "Precio: $" + servicio.precio;

    // Botón eliminar
    const botonEliminar = document.createElement("button");
    botonEliminar.classList.add("btn", "btn-link", "text-danger", "p-0");
    botonEliminar.type = "button";
    botonEliminar.title = "Eliminar servicio";

    const iconoEliminar = document.createElement("i");
    iconoEliminar.classList.add("bi", "bi-trash3-fill");

    botonEliminar.appendChild(iconoEliminar);

    // Evento para eliminar el servicio

    botonEliminar.addEventListener("click", async function () {
        if (!confirm("¿Estás seguro de que querés eliminar este servicio?")) {
            return;
        }

        botonEliminar.disabled = true;

        try {
            await serviciosAPI.eliminar(servicio._id);

            const indice = servicios.indexOf(servicio);
            if (indice !== -1) {
                servicios.splice(indice, 1);
            }
            botonEliminar.closest(".col-12").remove();

            if (servicios.length === 0) {
                mensajeSinServicios.classList.remove("d-none");
            }
        } catch (error) {
            botonEliminar.disabled = false;
            alert("No se pudo eliminar el servicio: " + error.message);
        }
    });

    const botonCalendario = document.createElement("button");
    botonCalendario.classList.add("btn", "btn-pet-outline", "mt-2");
    botonCalendario.type = "button";
    botonCalendario.textContent = "Administrar disponibilidad";

    botonCalendario.addEventListener("click", function () {
    servicioSeleccionado = servicio;
    tituloCalendario.textContent = "Disponibilidad: " + servicio.nombre;

    mostrarCalendario();

    const modal = bootstrap.Modal.getOrCreateInstance(modalCalendario);
    modal.show();
    });

    // Agregar elementos a la tarjeta

    tarjeta.appendChild(titulo);
    tarjeta.appendChild(textoDescripcion);
    tarjeta.appendChild(textoCategoria);
    tarjeta.appendChild(textoPrecio);
    tarjeta.appendChild(botonEliminar);
    tarjeta.appendChild(botonCalendario);

    columna.appendChild(tarjeta);

    serviciosActivos.appendChild(columna);

    mensajeSinServicios.classList.add("d-none");
}


// Limpiar el formulario

function limpiarFormulario() {
    formularioServicio.reset();
}

function mostrarCalendario() {
  calendario.textContent = "";

  const anio = fechaCalendario.getFullYear();
  const mes = fechaCalendario.getMonth();

  const primerDia = new Date(anio, mes, 1).getDay();
  const cantidadDias = new Date(anio, mes + 1, 0).getDate();

    const encabezado = document.createElement("div");
    encabezado.classList.add("d-flex", "justify-content-between", "align-items-center", "mb-3");

    const botonAnterior = document.createElement("button");
    botonAnterior.classList.add("btn", "btn-pet-outline", "btn-sm");
    botonAnterior.type = "button";
    botonAnterior.textContent = "‹";

    const nombreMes = document.createElement("h3");
    nombreMes.classList.add("h5", "mb-0", "text-capitalize");
    nombreMes.textContent = fechaCalendario.toLocaleDateString("es-AR", {
    month: "long",
    year: "numeric"
    });

    const botonSiguiente = document.createElement("button");
    botonSiguiente.classList.add("btn", "btn-pet-outline", "btn-sm");
    botonSiguiente.type = "button";
    botonSiguiente.textContent = "›";

    botonAnterior.addEventListener("click", function () {
    fechaCalendario = new Date(
        fechaCalendario.getFullYear(),
        fechaCalendario.getMonth() - 1,
        1
    );

    mostrarCalendario();
    });

    botonSiguiente.addEventListener("click", function () {
    fechaCalendario = new Date(
        fechaCalendario.getFullYear(),
        fechaCalendario.getMonth() + 1,
        1
    );

    mostrarCalendario();
    });

    encabezado.appendChild(botonAnterior);
    encabezado.appendChild(nombreMes);
    encabezado.appendChild(botonSiguiente);

    calendario.appendChild(encabezado);

    const grilla = document.createElement("div");
    grilla.classList.add("calendario-grilla", "text-center");

    const nombresDias = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

    nombresDias.forEach(function (dia) {
        const columna = document.createElement("div");
        columna.classList.add("col", "fw-bold", "small");
        columna.textContent = dia;
        grilla.appendChild(columna);
    });

    for (let i = 0; i < primerDia; i++) {
        const espacio = document.createElement("div");
        espacio.classList.add("col");
        grilla.appendChild(espacio);
    }

    for (let dia = 1; dia <= cantidadDias; dia++) {
        const columna = document.createElement("div");
        columna.classList.add("col");

        const botonDia = document.createElement("button");
        botonDia.type = "button";
        botonDia.classList.add("btn", "btn-sm", "w-100");

        const fecha = new Date(anio, mes, dia);
        const nombreDia = fecha.toLocaleDateString("es-AR", {
        weekday: "long"
        });

        const fechaTexto = anio + "-" +
        String(mes + 1).padStart(2, "0") + "-" +
        String(dia).padStart(2, "0");

        const nombreDiaCompleto = nombreDia.charAt(0).toUpperCase() + nombreDia.slice(1);

        const diaDisponible = servicioSeleccionado.diasDisponibles.includes(nombreDiaCompleto);
        const bloqueado = servicioSeleccionado.fechasBloqueadas.includes(fechaTexto);

        if (diaDisponible && !bloqueado) {
        botonDia.classList.add("btn-success");
        } else {
        botonDia.classList.add("btn-secondary");
        }

        botonDia.disabled = !diaDisponible;

        botonDia.textContent = dia;

        botonDia.addEventListener("click", async function () {
        const fechasBloqueadas = [...servicioSeleccionado.fechasBloqueadas];

        if (bloqueado) {
            const indice = fechasBloqueadas.indexOf(fechaTexto);
            fechasBloqueadas.splice(indice, 1);
        } else {
            fechasBloqueadas.push(fechaTexto);
        }

        botonDia.disabled = true;
        try {
            const actualizado = await serviciosAPI.actualizarDisponibilidad(
                servicioSeleccionado._id,
                {
                    diasDisponibles: servicioSeleccionado.diasDisponibles,
                    fechasBloqueadas
                }
            );
            servicioSeleccionado.fechasBloqueadas = actualizado.fechasBloqueadas;
            mostrarCalendario();
        } catch (error) {
            botonDia.disabled = false;
            alert("No se pudo guardar la disponibilidad: " + error.message);
        }
        });

        columna.appendChild(botonDia);
        grilla.appendChild(columna);
    }

    calendario.appendChild(grilla);
}

/* =================================
   4. EVENTOS
================================= */


// Publicar un servicio
formularioServicio.addEventListener("submit", async function (evento) {
    evento.preventDefault();

    if (!usuario || !usuario.profesionalId) {
        alert("No se encontró el perfil de oferente. Revisá que hayas completado tu perfil.");
        return;
    }

    const diasSeleccionados = Array.from(diasDisponibles)
        .filter((dia) => dia.checked)
        .map((dia) => dia.value);

    const datosServicio = {
        profesional: usuario.profesionalId,
        nombre: nombreServicio.value.trim(),
        descripcion: descripcion.value.trim(),
        precio: Number(precio.value),
        categoria: categoria.value,
        diasDisponibles: diasSeleccionados,
        fechasBloqueadas: []
    };

    try {
        const respuesta = await serviciosAPI.crear(datosServicio);

        const servicio = {
            ...respuesta,
            diasDisponibles: diasSeleccionados,
            fechasBloqueadas: []
        };

        servicios.push(servicio);
        mostrarServicio(servicio);
        limpiarFormulario();
    } catch (error) {
        alert("No se pudo guardar el servicio: " + error.message);
    }
});

async function cargarMisServicios() {
    if (!usuario || !usuario.profesionalId) {
        alert("No se encontró el perfil de oferente. Revisá que hayas completado tu perfil.");
        return;
    }

    try {
        const misServicios = await serviciosAPI.listar(
            `profesional=${encodeURIComponent(usuario.profesionalId)}`
        );

        misServicios.forEach((servicio) => {
            servicio.diasDisponibles = Array.isArray(servicio.diasDisponibles)
                ? servicio.diasDisponibles
                : [];
            servicio.fechasBloqueadas = Array.isArray(servicio.fechasBloqueadas)
                ? servicio.fechasBloqueadas
                : [];

            servicios.push(servicio);
            mostrarServicio(servicio);
        });
    } catch (error) {
        alert("No se pudieron cargar tus servicios: " + error.message);
    }
}

cargarMisServicios();