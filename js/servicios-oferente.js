// =========================================================
// MÓDULO 4: Gestión de Servicios del Oferente
// =========================================================

import { STORAGE_KEYS } from "./config.js";
import { profesionalesAPI, serviciosAPI } from "./api.js";
import { obtenerUsuario } from "./auth-guard.js";

// =========================================================
// 1. VARIABLES Y SELECTORES DEL DOM
// =========================================================
const usuarioLogueado = obtenerUsuario();

let profesionalIdActual = usuarioLogueado?.profesionalId
  ? String(usuarioLogueado.profesionalId)
  : "";

let serviciosCache = [];
let servicioSeleccionado = null;
let fechaCalendario = new Date();
let servicioEditandoId = null;

const formularioServicio = document.getElementById("formularioServicio");
const nombreServicio = document.getElementById("nombreServicio");
const descripcion = document.getElementById("descripcion");
const precio = document.getElementById("precio");
const categoria = document.getElementById("categoria");
const btnPublicar = document.getElementById("btn-publicar-servicio");
const textoOriginalBtnPublicar = btnPublicar?.textContent || "Publicar servicio";
const serviciosActivos = document.getElementById("serviciosActivos");
const mensajeSinServicios = document.getElementById("mensajeSinServicios");
const alertaServicios = document.getElementById("alerta-servicios");
const tituloPanel = document.getElementById("titulo-panel-oferente");
const contenedorDiasServicio = document.getElementById("contenedorDiasServicio");
const modalCalendario = document.getElementById("modalCalendario");
const tituloCalendario = document.getElementById("tituloCalendario");
const calendario = document.getElementById("calendario");
const camposEditables = [
  nombreServicio,
  descripcion,
  precio,
  categoria
];

// =========================================================
// 2. HELPERS Y PERFIL DEL OFERENTE
// =========================================================
function mostrarAlerta(mensaje, tipo = "info") {
  if (!alertaServicios) {
    window.alert(mensaje);
    return;
  }

  alertaServicios.textContent = mensaje;
  alertaServicios.className = `alert alert-${tipo} d-block rounded-3`;
}

function ocultarAlerta() {
  if (!alertaServicios) return;
  alertaServicios.className = "alert d-none";
  alertaServicios.textContent = "";
}

function formatearCategoria(valor) {
  const clave = String(valor || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();

  if (
    clave === "guarderia" ||
    clave === "guarderia / cuidado" ||
    clave === "guarderia / cuidados" ||
    clave === "cuidado" ||
    clave === "cuidados"
  ) {
    return "Guardería / Cuidado";
  }

  const categorias = {
    paseo: "Paseo",
    veterinaria: "Veterinaria"
  };

  return categorias[clave] || valor || "General";
}

function obtenerIdRef(referencia) {
  if (!referencia) return "";
  if (typeof referencia === "string") return referencia;
  return String(referencia._id || referencia.id || "");
}

function obtenerRutaPerfilOferente() {
  return new URL("perfil-oferente.html", window.location.href).href;
}

function extraerPerfil(resp) {
  if (!resp || typeof resp !== "object") return null;
  if (resp.profesional && typeof resp.profesional === "object") {
    return resp.profesional;
  }
  if (resp.data && typeof resp.data === "object" && !Array.isArray(resp.data)) {
    return resp.data;
  }
  return resp._id ? resp : null;
}

function extraerListaProfesionales(lista) {
  if (Array.isArray(lista)) return lista;
  if (Array.isArray(lista?.profesionales)) return lista.profesionales;
  if (Array.isArray(lista?.data)) return lista.data;
  return [];
}

async function resolverProfesionalId() {
  if (profesionalIdActual) return profesionalIdActual;

  const usuarioId = usuarioLogueado?._id ?? usuarioLogueado?.id;
  if (!usuarioId) return "";

  try {
    const respuesta = await profesionalesAPI.listar();
    const profesionales = extraerListaProfesionales(respuesta);

    const encontrado = profesionales.find(
      (profesional) =>
        obtenerIdRef(profesional.usuario) === String(usuarioId)
    );

    if (encontrado?._id) {
      profesionalIdActual = String(encontrado._id);
      usuarioLogueado.profesionalId = encontrado._id;
      localStorage.setItem(STORAGE_KEYS.USUARIO, JSON.stringify(usuarioLogueado));
    }
  } catch (error) {
    console.warn("No se pudo resolver el perfil del oferente:", error);
  }

  return profesionalIdActual;
}

async function obtenerPerfilOferente() {
  const profesionalId = await resolverProfesionalId();
  const usuarioId = String(usuarioLogueado?._id ?? usuarioLogueado?.id ?? "");

  if (profesionalId) {
    try {
      const resp = await profesionalesAPI.obtenerPorId(profesionalId);
      const perfilDirecto = extraerPerfil(resp);
      if (perfilDirecto) return perfilDirecto;
    } catch {
      // Si falla por ID puntual, intentamos buscar en el listado general
    }
  }

  if (usuarioId) {
    const lista = await profesionalesAPI.listar();
    const profesionales = extraerListaProfesionales(lista);
    return (
      profesionales.find((p) => obtenerIdRef(p.usuario) === usuarioId) || null
    );
  }

  return null;
}

function agruparDisponibilidadPorDia(disponibilidadSemanal = []) {
  const mapa = new Map();

  for (const item of disponibilidadSemanal) {
    const texto = String(item || "").trim();
    if (!texto) continue;

    // Soporta formatos como "Martes - Noche" o solo "Martes"
    const partes = texto.split(/\s*-\s*/);
    const dia = partes[0]?.trim();
    const franja = partes.slice(1).join(" - ").trim();

    if (!dia) continue;
    if (!mapa.has(dia)) mapa.set(dia, []);
    if (franja && !mapa.get(dia).includes(franja)) {
      mapa.get(dia).push(franja);
    }
  }

  return mapa;
}

function renderizarOpcionesDiasServicio(disponibilidadSemanal = []) {
  if (!contenedorDiasServicio) return;
  contenedorDiasServicio.textContent = "";

  const agrupado = agruparDisponibilidadPorDia(disponibilidadSemanal);

  if (agrupado.size === 0) {
    const aviso = document.createElement("div");
    aviso.className = "alert alert-warning py-2 px-3 small mb-0";
    aviso.innerHTML =
      'No tenés días configurados en tu perfil. <a href="perfil-oferente.html" class="alert-link">Configurá tu disponibilidad acá</a> antes de publicar.';
    contenedorDiasServicio.appendChild(aviso);
    return;
  }

  agrupado.forEach((franjas, dia) => {
    const fila = document.createElement("div");
    fila.className = "border rounded-3 p-2 bg-white";

    const tituloDia = document.createElement("div");
    tituloDia.className = "fw-semibold small mb-1";
    tituloDia.textContent = dia;
    fila.appendChild(tituloDia);

    const opcionesWrap = document.createElement("div");
    opcionesWrap.className = "d-flex flex-wrap gap-3";

    const itemsArenderizar = franjas.length > 0 ? franjas : [""];

    itemsArenderizar.forEach((franja, idx) => {
      const valor = franja ? `${dia} - ${franja}` : dia;
      const etiquetaTexto = franja || dia;
      const idCheckbox = `disp-srv-${dia.toLowerCase().replace(/\s+/g, "-")}-${idx}`;

      const checkDiv = document.createElement("div");
      checkDiv.className = "form-check";

      const input = document.createElement("input");
      input.type = "checkbox";
      input.className = "form-check-input";
      input.name = "diasDisponibles";
      input.id = idCheckbox;
      input.value = valor;

      const label = document.createElement("label");
      label.className = "form-check-label small";
      label.htmlFor = idCheckbox;
      label.textContent = etiquetaTexto;

      checkDiv.append(input, label);
      opcionesWrap.appendChild(checkDiv);
    });

    fila.appendChild(opcionesWrap);
    contenedorDiasServicio.appendChild(fila);
  });
}

async function cargarDisponibilidadDesdePerfil() {
  try {
    const perfil = await obtenerPerfilOferente();
    renderizarOpcionesDiasServicio(perfil?.disponibilidadSemanal || []);
  } catch (error) {
    console.warn("No se pudo cargar la disponibilidad del perfil:", error);
    renderizarOpcionesDiasServicio([]);
  }
}

async function exigirPerfilProfesional() {
  if (!usuarioLogueado) return false;
  if (usuarioLogueado.rol !== "oferente") return true;

  const profesionalId = await resolverProfesionalId();
  if (!profesionalId) {
    window.location.href = obtenerRutaPerfilOferente();
    return false;
  }

  return true;
}

// =========================================================
// 3. SERVICIOS Y CALENDARIO DE DISPONIBILIDAD
// =========================================================
function actualizarMensajeVacio() {
  if (!mensajeSinServicios) return;
  mensajeSinServicios.classList.toggle("d-none", serviciosCache.length > 0);
}

function normalizarServicio(servicio) {
  return {
    ...servicio,
    diasDisponibles: Array.isArray(servicio.diasDisponibles)
      ? servicio.diasDisponibles
      : [],
    fechasBloqueadas: Array.isArray(servicio.fechasBloqueadas)
      ? servicio.fechasBloqueadas
      : []
  };
}

function limpiarFormulario() {
  formularioServicio?.reset();
}

function crearTarjetaServicio(servicio) {
  const columna = document.createElement("div");
  columna.classList.add("col-12", "col-md-6", "col-lg-4");

  const tarjeta = document.createElement("div");
  tarjeta.classList.add(
    "card",
    "filter-card",
    "rounded-4",
    "shadow-sm",
    "h-100",
    "p-3",
    "d-flex",
    "flex-column"
  );

  const titulo = document.createElement("h3");
  titulo.classList.add("h5");
  titulo.textContent = servicio.nombre || "Servicio sin nombre";

  const textoDescripcion = document.createElement("p");
  textoDescripcion.classList.add("flex-grow-1");
  textoDescripcion.textContent = servicio.descripcion || "";

  const textoCategoria = document.createElement("p");
  textoCategoria.classList.add("mb-1", "small");
  textoCategoria.textContent = `Categoría: ${formatearCategoria(servicio.categoria)}`;

  const textoPrecio = document.createElement("p");
  textoPrecio.classList.add("mb-2", "fw-bold");
  textoPrecio.textContent = `Precio: $${Number(servicio.precio ?? 0).toLocaleString("es-AR")}`;

  const contenedorAcciones = document.createElement("div");
  contenedorAcciones.classList.add("d-flex", "align-items-center", "gap-2");

  const botonEditar = document.createElement("button");
  botonEditar.classList.add("btn", "btn-link", "text-warning", "p-0");
  botonEditar.type = "button";
  botonEditar.title = "Editar servicio";

  const iconoEditar = document.createElement("i");
  iconoEditar.classList.add("bi", "bi-pencil-fill");
  botonEditar.appendChild(iconoEditar);

  botonEditar.addEventListener("click", () => {
    const servicioId = obtenerIdRef(servicio);

    if (!servicioId) {
      mostrarAlerta("No se pudo identificar el servicio para editarlo.", "danger");
      return;
    }

    if (servicioEditandoId === servicioId) {
      servicioEditandoId = null;
      limpiarFormulario();

      camposEditables.forEach((campo) => {
        campo.classList.remove("of-campo-editando");
      });

      if (btnPublicar) {
        btnPublicar.textContent = textoOriginalBtnPublicar;
      }

      ocultarAlerta();
      return;
    }

    servicioEditandoId = servicioId;

    if (btnPublicar) {
      btnPublicar.textContent = "Guardar cambios";
    }

    nombreServicio.value = servicio.nombre || "";
    descripcion.value = servicio.descripcion || "";
    precio.value = servicio.precio ?? "";
    categoria.value = servicio.categoria || "";

    camposEditables.forEach((campo) => {
      campo.classList.add("of-campo-editando");
    });

    formularioServicio.scrollIntoView({
      behavior: "smooth"
    });
  });

  const botonEliminar = document.createElement("button");
  botonEliminar.classList.add("btn", "btn-link", "text-danger", "p-0");
  botonEliminar.type = "button";
  botonEliminar.title = "Eliminar servicio";

  const iconoEliminar = document.createElement("i");
  iconoEliminar.classList.add("bi", "bi-trash3-fill");
  botonEliminar.appendChild(iconoEliminar);

  botonEliminar.addEventListener("click", async () => {
    if (!confirm("¿Estás seguro de que querés eliminar este servicio?")) return;

    const servicioId = obtenerIdRef(servicio);

    if (!servicioId) {
      mostrarAlerta("No se pudo identificar el servicio para eliminarlo.", "danger");
      return;
    }

    botonEliminar.disabled = true;

    try {
      await serviciosAPI.eliminar(servicioId);

      serviciosCache = serviciosCache.filter(
        (item) => obtenerIdRef(item) !== servicioId
      );

      if (obtenerIdRef(servicioSeleccionado) === servicioId) {
        servicioSeleccionado = null;
      }

      if (servicioEditandoId === servicioId) {
        servicioEditandoId = null;
        limpiarFormulario();

        camposEditables.forEach((campo) => {
          campo.classList.remove("of-campo-editando");
        });

        if (btnPublicar) {
          btnPublicar.textContent = textoOriginalBtnPublicar;
        }
      }

      renderizarServicios(serviciosCache);
      mostrarAlerta("Servicio eliminado correctamente.", "success");
    } catch (error) {
      botonEliminar.disabled = false;
      mostrarAlerta(`No se pudo eliminar el servicio: ${error.message}`, "danger");
    }
  });

  const botonCalendario = document.createElement("button");
  botonCalendario.classList.add("btn", "btn-pet-outline", "fw-semibold", "mt-2");
  botonCalendario.type = "button";
  botonCalendario.textContent = "Administrar disponibilidad";

  botonCalendario.addEventListener("click", () => {
    if (!modalCalendario || !tituloCalendario || !calendario) {
      mostrarAlerta("No se encontró el calendario de disponibilidad.", "danger");
      return;
    }

    servicioSeleccionado = servicio;
    fechaCalendario = new Date();
    tituloCalendario.textContent = `Disponibilidad: ${servicio.nombre}`;
    mostrarCalendario();

    if (window.bootstrap?.Modal) {
      window.bootstrap.Modal.getOrCreateInstance(modalCalendario).show();
    }
  });

  tarjeta.append(titulo, textoDescripcion, textoCategoria, textoPrecio);
  contenedorAcciones.append(botonEditar, botonEliminar);
  tarjeta.append(contenedorAcciones, botonCalendario);
  columna.appendChild(tarjeta);

  return columna;
}

function renderizarServicios(lista) {
  if (!serviciosActivos) return;

  Array.from(serviciosActivos.children).forEach((hijo) => {
    if (hijo.id !== "mensajeSinServicios") hijo.remove();
  });

  serviciosCache = Array.isArray(lista) ? lista.map(normalizarServicio) : [];
  serviciosCache.forEach((servicio) => {
    serviciosActivos.appendChild(crearTarjetaServicio(servicio));
  });
  actualizarMensajeVacio();
}

async function cargarMisServicios() {
  const profesionalId = await resolverProfesionalId();
  const usuarioId = String(usuarioLogueado?._id ?? usuarioLogueado?.id ?? "");

  if (!profesionalId && !usuarioId) {
    renderizarServicios([]);
    return;
  }

  try {
    const query = profesionalId
      ? `profesional=${encodeURIComponent(profesionalId)}`
      : "";
    const respuesta = await serviciosAPI.listar(query);
    const todos = Array.isArray(respuesta)
      ? respuesta
      : respuesta.servicios || respuesta.data || [];

    const propios = profesionalId
      ? todos.filter((servicio) => {
          const idProfesional = obtenerIdRef(servicio.profesional);
          const usuarioDelProfesional = obtenerIdRef(
            servicio.profesional?.usuario
          );
          return (
            idProfesional === profesionalId ||
            usuarioDelProfesional === usuarioId
          );
        })
      : todos.filter((servicio) => {
          const idUsuario = obtenerIdRef(
            servicio.usuario || servicio.profesional?.usuario
          );
          return Boolean(usuarioId) && idUsuario === usuarioId;
        });

    renderizarServicios(propios);
  } catch (error) {
    console.error("Error al cargar los servicios del oferente:", error);
    mostrarAlerta(
      `No se pudieron cargar tus servicios: ${error.message}`,
      "warning"
    );
  }
}

function mostrarCalendario() {
  if (!calendario || !servicioSeleccionado) return;

  calendario.textContent = "";

  const anio = fechaCalendario.getFullYear();
  const mes = fechaCalendario.getMonth();
  const primerDia = new Date(anio, mes, 1).getDay();
  const cantidadDias = new Date(anio, mes + 1, 0).getDate();

  const encabezado = document.createElement("div");
  encabezado.classList.add(
    "d-flex",
    "justify-content-between",
    "align-items-center",
    "mb-3"
  );

  const botonAnterior = document.createElement("button");
  botonAnterior.classList.add("btn", "btn-pet-outline", "fw-semibold", "btn-sm");
  botonAnterior.type = "button";
  botonAnterior.textContent = "‹";

  const nombreMes = document.createElement("h3");
  nombreMes.classList.add("h5", "mb-0", "text-capitalize");
  nombreMes.textContent = fechaCalendario.toLocaleDateString("es-AR", {
    month: "long",
    year: "numeric"
  });

  const botonSiguiente = document.createElement("button");
  botonSiguiente.classList.add("btn", "btn-pet-outline", "fw-semibold", "btn-sm");
  botonSiguiente.type = "button";
  botonSiguiente.textContent = "›";

  botonAnterior.addEventListener("click", () => {
    fechaCalendario = new Date(anio, mes - 1, 1);
    mostrarCalendario();
  });
  botonSiguiente.addEventListener("click", () => {
    fechaCalendario = new Date(anio, mes + 1, 1);
    mostrarCalendario();
  });

  encabezado.append(botonAnterior, nombreMes, botonSiguiente);
  calendario.appendChild(encabezado);

  const grilla = document.createElement("div");
  grilla.classList.add("calendario-grilla", "text-center");

  ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"].forEach((dia) => {
    const columna = document.createElement("div");
    columna.classList.add("col", "fw-bold", "small");
    columna.textContent = dia;
    grilla.appendChild(columna);
  });

  for (let espacio = 0; espacio < primerDia; espacio += 1) {
    grilla.appendChild(document.createElement("div"));
  }

  for (let dia = 1; dia <= cantidadDias; dia += 1) {
    const columna = document.createElement("div");
    columna.classList.add("col");

    const botonDia = document.createElement("button");
    botonDia.type = "button";
    botonDia.classList.add("btn", "btn-sm", "w-100");
    botonDia.textContent = dia;

    const fecha = new Date(anio, mes, dia);
    const fechaTexto = [
      anio,
      String(mes + 1).padStart(2, "0"),
      String(dia).padStart(2, "0")
    ].join("-");
    const nombreDia = fecha.toLocaleDateString("es-AR", { weekday: "long" });
    const nombreDiaCompleto =
      nombreDia.charAt(0).toUpperCase() + nombreDia.slice(1);
    const diasDelServicio = Array.isArray(servicioSeleccionado.diasDisponibles)
      ? servicioSeleccionado.diasDisponibles
      : [];
    const fechasDelServicio = Array.isArray(servicioSeleccionado.fechasBloqueadas)
      ? servicioSeleccionado.fechasBloqueadas
      : [];
    const diaDisponible = diasDelServicio.some(
      (item) => String(item).split(/\s*-\s*/)[0].trim() === nombreDiaCompleto
    );
    const bloqueado = fechasDelServicio.includes(fechaTexto);

    botonDia.classList.add(
      diaDisponible && !bloqueado ? "btn-success" : "btn-secondary"
    );
    botonDia.disabled = !diaDisponible;

    botonDia.addEventListener("click", async () => {
      const servicioId = obtenerIdRef(servicioSeleccionado);
      if (!servicioId) {
        mostrarAlerta("No se pudo identificar el servicio.", "danger");
        return;
      }

      const nuevasFechas = [...fechasDelServicio];
      if (bloqueado) {
        nuevasFechas.splice(nuevasFechas.indexOf(fechaTexto), 1);
      } else {
        nuevasFechas.push(fechaTexto);
      }

      botonDia.disabled = true;
      try {
        const actualizado = await serviciosAPI.actualizarDisponibilidad(
          servicioId,
          {
            diasDisponibles: diasDelServicio,
            fechasBloqueadas: nuevasFechas
          }
        );
        servicioSeleccionado.diasDisponibles = actualizado.diasDisponibles;
        servicioSeleccionado.fechasBloqueadas = actualizado.fechasBloqueadas;
        mostrarCalendario();
      } catch (error) {
        botonDia.disabled = false;
        mostrarAlerta(
          `No se pudo guardar la disponibilidad: ${error.message}`,
          "danger"
        );
      }
    });

    columna.appendChild(botonDia);
    grilla.appendChild(columna);
  }

  calendario.appendChild(grilla);
}

// =========================================================
// 4. EVENTOS E INICIALIZACIÓN
// =========================================================
formularioServicio?.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  ocultarAlerta();

  const tienePerfil = await exigirPerfilProfesional();
  if (!tienePerfil) return;

  const profesionalId = await resolverProfesionalId();
  const usuarioId = usuarioLogueado?._id ?? usuarioLogueado?.id ?? null;

  if (!profesionalId && !usuarioId) {
    mostrarAlerta(
      "Iniciá sesión como oferente para publicar un servicio.",
      "danger"
    );
    return;
  }

  const diasSeleccionados = Array.from(
    document.querySelectorAll(
      '#contenedorDiasServicio input[name="diasDisponibles"]:checked'
    )
  ).map((input) => input.value);

  const payload = {
    nombre: nombreServicio.value.trim(),
    descripcion: descripcion.value.trim(),
    precio: Number(precio.value),
    categoria: categoria.value
  };

  try {
    if (btnPublicar) btnPublicar.disabled = true;

    if (servicioEditandoId) {
      const respuesta = await serviciosAPI.actualizar(servicioEditandoId, payload);
      const servicioActualizado = respuesta.servicio || respuesta.data || respuesta;

      serviciosCache = serviciosCache.map((servicio) =>
        obtenerIdRef(servicio) === servicioEditandoId
          ? normalizarServicio({ ...servicio, ...servicioActualizado })
          : servicio
      );

      servicioEditandoId = null;
      mostrarAlerta("¡Servicio actualizado correctamente!", "success");
    } else {
      const respuesta = await serviciosAPI.crear({
        ...payload,
        diasDisponibles: diasSeleccionados,
        fechasBloqueadas: [],
        ...(profesionalId ? { profesional: profesionalId } : {}),
        ...(usuarioId ? { usuario: usuarioId } : {})
      });

      const servicioCreado = respuesta.servicio || respuesta.data || respuesta;
      serviciosCache.unshift(normalizarServicio(servicioCreado));

      mostrarAlerta("¡Servicio publicado correctamente!", "success");
    }

    renderizarServicios(serviciosCache);
    limpiarFormulario();

    camposEditables.forEach((campo) => {
      campo.classList.remove("of-campo-editando");
    });

    if (btnPublicar) {
      btnPublicar.textContent = textoOriginalBtnPublicar;
    }
  } catch (error) {
    mostrarAlerta(`No se pudo guardar el servicio: ${error.message}`, "danger");
  } finally {
    if (btnPublicar) btnPublicar.disabled = false;
  }
});

(async () => {
  const tienePerfil = await exigirPerfilProfesional();
  if (!tienePerfil) return;

  if (usuarioLogueado?.nombre && tituloPanel) {
    tituloPanel.textContent = `Mis servicios — ${usuarioLogueado.nombre}`;
  }

  await Promise.all([cargarDisponibilidadDesdePerfil(), cargarMisServicios()]);
})();