/**
 * MÓDULO 5: Buscador y Filtros Combinables del Cliente (Integrante 5)
 * - Carga el listado de oferentes/servicios activos con su calificación promedio.
 * - Captura los filtros combinables (categoría/tipo de mascota, precio máximo, estrellas mínimas, zona, disponibilidad) y consulta a serviciosAPI.buscar() / profesionalesAPI.listar().
 * - Renderiza las tarjetas de resultados y abre el modal de solicitud.
 */

/**
 * Buscador y Filtros Combinables del Cliente
 * - Carga el listado de servicios y profesionales activos con su calificación promedio.
 * - Aplica filtros combinables (texto, categoría, precio máximo, estrellas mínimas, zona, disponibilidad).
 * - Renderiza las tarjetas de resultados y dispara eventos para ver reseñas o solicitar servicio.
 */

/**
 * Buscador y Filtros Combinables del Cliente
 * - Carga el listado de servicios y profesionales activos con su calificación promedio.
 * - Aplica filtros combinables (texto, categoría, precio máximo, estrellas mínimas, zona, disponibilidad).
 * - Renderiza las tarjetas de resultados y dispara eventos para ver reseñas o solicitar servicio.
 */

/**
 * Buscador y Filtros Combinables del Cliente
 * - Carga el listado de servicios y profesionales activos con su calificación promedio.
 * - Aplica filtros combinables (texto, categoría, precio máximo, estrellas mínimas, zona, disponibilidad).
 * - Renderiza las tarjetas de resultados y dispara eventos para ver reseñas o solicitar servicio.
 */

/**
 * Buscador y Filtros Combinables del Cliente
 * - Carga el listado de servicios y profesionales activos con su calificación promedio.
 * - Aplica filtros combinables (texto, categoría, precio máximo, estrellas mínimas, zona, disponibilidad).
 * - Renderiza las tarjetas de resultados y dispara eventos para ver reseñas o solicitar servicio.
 */

import { CONFIG, STORAGE_KEYS } from "./config.js";
import { resenasAPI } from "./api.js";

// ==========================================
// 1. REFERENCIAS DEL DOM
// ==========================================
const filtrosForm = document.getElementById("filtrosForm");
const inputCategoria = document.getElementById("filtroCategoria");
const inputPrecioMax = document.getElementById("filtroPrecioMax");
const inputEstrellasMin = document.getElementById("filtroEstrellasMin");
const inputZona = document.getElementById("filtroZona");
const inputDisponibilidad = document.getElementById("filtroDisponibilidad");

const btnLimpiarFiltros = document.getElementById("btnLimpiarFiltros");
const btnLimpiarDesdeVacio = document.getElementById("btnLimpiarDesdeVacio");

const grillaResultados = document.getElementById("grillaResultados");
const contadorResultados = document.getElementById("contadorResultados");
const estadoCarga = document.getElementById("estadoCarga");
const estadoError = document.getElementById("estadoError");
const estadoVacio = document.getElementById("estadoVacio");

const buscadorHeaderForm = document.getElementById("buscadorHeaderForm");
const inputBuscadorTexto = document.getElementById("inputBuscadorTexto");

// ==========================================
// 2. ESTADOS VISUALES Y LECTURA DE FILTROS
// ==========================================
function mostrarEstado({ cargando = false, error = false, vacio = false }) {
  estadoCarga?.classList.toggle("d-none", !cargando);
  estadoError?.classList.toggle("d-none", !error);
  estadoVacio?.classList.toggle("d-none", !vacio);
  grillaResultados?.classList.toggle("d-none", cargando || error || vacio);
}

function obtenerFiltros() {
  return {
    busqueda: inputBuscadorTexto?.value.trim() || "",
    categoria: inputCategoria?.value.trim() || "",
    precioMax: inputPrecioMax?.value.trim() || "",
    estrellasMin: inputEstrellasMin?.value.trim() || "",
    zona: inputZona?.value.trim() || "",
    disponibilidad: inputDisponibilidad?.value.trim() || "",
  };
}

function construirQueryString(paramsObj) {
  const params = new URLSearchParams();

  Object.entries(paramsObj).forEach(([clave, valor]) => {
    if (valor !== "") {
      params.append(clave, valor);
    }
  });

  const query = params.toString();
  return query ? `?${query}` : "";
}

// ==========================================
// 3. LLAMADOS A LA API
// ==========================================
function obtenerApiRoot() {
  const base =
    CONFIG?.API_URL ||
    (typeof API_URL !== "undefined" ? API_URL : "") ||
    "http://localhost:3000/api";
  const limpia = String(base).replace(/\/+$/, "");
  return limpia.endsWith("/api") ? limpia : `${limpia}/api`;
}

async function fetchJson(url) {
  const respuesta = await fetch(url);

  if (!respuesta.ok) {
    throw new Error(`Error HTTP ${respuesta.status} al consultar ${url}`);
  }

  return await respuesta.json();
}

async function obtenerDatosCatalogo(filtros) {
  const apiRoot = obtenerApiRoot();

  const queryServicios = construirQueryString({
    categoria: filtros.categoria,
    precioMax: filtros.precioMax,
    estrellasMin: filtros.estrellasMin,
  });

  const queryProfesionales = construirQueryString({
    zona: filtros.zona,
    disponibilidad: filtros.disponibilidad,
  });

  const [serviciosData, profesionalesData] = await Promise.all([
    fetchJson(`${apiRoot}/servicios${queryServicios}`),
    fetchJson(`${apiRoot}/profesionales${queryProfesionales}`),
  ]);

  const servicios = Array.isArray(serviciosData)
    ? serviciosData
    : serviciosData.servicios || serviciosData.data || [];

  const profesionales = Array.isArray(profesionalesData)
    ? profesionalesData
    : profesionalesData.profesionales || profesionalesData.data || [];

  return { servicios, profesionales };
}

// ==========================================
// 4. NORMALIZACIÓN, FILTROS Y TARJETAS
// ==========================================
function obtenerIdReferencia(ref) {
  if (!ref) return "";
  if (typeof ref === "string") return ref;
  return String(ref._id || ref.id || "");
}

function obtenerNombreUsuarioSesionSiCoincide(idUsuarioRef) {
  if (!idUsuarioRef || !STORAGE_KEYS?.USUARIO) return "";
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USUARIO);
    const u = raw ? JSON.parse(raw) : null;
    if (!u) return "";
    const idsSesion = [u._id, u.id].filter(Boolean).map(String);
    if (idsSesion.includes(String(idUsuarioRef))) {
      return u.nombre || "";
    }
  } catch {
    // Ignorar JSON inválido en sesión
  }
  return "";
}

function normalizarListaDisponibilidad(valor) {
  if (!valor) return [];

  if (Array.isArray(valor)) {
    return valor
      .flatMap((item) => {
        if (item && typeof item === "object") {
          const dia = item.dia || item.day || "";
          const franja = item.franja || item.turno || item.horario || "";
          return [dia && franja ? `${dia} - ${franja}` : dia || franja];
        }
        return [String(item)];
      })
      .map((item) => String(item).trim())
      .filter(Boolean);
  }

  if (typeof valor === "object") {
    return Object.entries(valor)
      .filter(([, v]) => Boolean(v))
      .map(([k, v]) => (typeof v === "string" ? `${k} - ${v}` : String(k)))
      .map((item) => item.trim())
      .filter(Boolean);
  }

  if (typeof valor === "string" && valor.trim()) {
    return valor
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
}

function combinarYFiltrarCatalogo(servicios, profesionales, filtros) {
  const mapaProfesionalesPorId = new Map();
  const mapaProfesionalesPorUsuario = new Map();

  profesionales.forEach((prof) => {
    const idProf = String(prof._id || prof.id || "");
    if (idProf) mapaProfesionalesPorId.set(idProf, prof);

    const idUsr = obtenerIdReferencia(prof.usuario);
    if (idUsr) mapaProfesionalesPorUsuario.set(idUsr, prof);
  });

  const catalogo = servicios.map((srv) => {
    const idRefProf = obtenerIdReferencia(srv.profesional);
    const idRefUsr = obtenerIdReferencia(srv.usuario);

    let profObj =
      srv.profesional && typeof srv.profesional === "object"
        ? srv.profesional
        : mapaProfesionalesPorId.get(idRefProf) ||
          mapaProfesionalesPorUsuario.get(idRefProf) ||
          mapaProfesionalesPorUsuario.get(idRefUsr) ||
          {};

    if (!profObj._id && idRefProf && mapaProfesionalesPorId.has(idRefProf)) {
      profObj = mapaProfesionalesPorId.get(idRefProf);
    }

    const profCompleto =
      mapaProfesionalesPorId.get(
        String(profObj._id || profObj.id || idRefProf || "")
      ) ||
      mapaProfesionalesPorUsuario.get(
        String(obtenerIdReferencia(profObj.usuario) || idRefUsr || "")
      ) ||
      null;

    const idUsuarioDelProf = obtenerIdReferencia(profObj.usuario) || idRefUsr;
    const nombreDesdeUsuarioObj =
      typeof profObj.usuario === "object" && profObj.usuario !== null
        ? profObj.usuario.nombre || profObj.usuario.name
        : "";
    const nombreDesdeSesion = obtenerNombreUsuarioSesionSiCoincide(idUsuarioDelProf);

    const nombreProfesional =
      nombreDesdeUsuarioObj ||
      profObj.nombre ||
      profCompleto?.nombre ||
      srv.nombreProfesional ||
      nombreDesdeSesion ||
      "Profesional";

    const diasDirectos = normalizarListaDisponibilidad(
      srv.diasDisponibles ?? srv.dias ?? srv.horariosDisponibles ?? srv.franjasDisponibles
    );
    const franjasServicio = normalizarListaDisponibilidad(
      srv.disponibilidadSemanal ?? srv.disponibilidad
    );
    const franjasProfesional = normalizarListaDisponibilidad(
      profObj.disponibilidadSemanal ??
        profObj.disponibilidad ??
        profCompleto?.disponibilidadSemanal ??
        profCompleto?.disponibilidad
    );

    const disponibilidadServicio =
      diasDirectos.length > 0
        ? diasDirectos
        : franjasServicio.length > 0
        ? franjasServicio
        : franjasProfesional;

    const diasDisponiblesParaModal =
      diasDirectos.length > 0 ? diasDirectos : disponibilidadServicio;

    const zona = profObj.zona || profCompleto?.zona || srv.zona || "";
    const foto =
      profObj.foto ||
      profObj.fotoPerfil ||
      profObj.imagen ||
      profCompleto?.foto ||
      profCompleto?.fotoPerfil ||
      profCompleto?.imagen ||
      srv.foto ||
      "";

    return {
      id: srv._id || srv.id || "",
      profesionalId: profObj._id || profObj.id || idRefProf || "",
      nombreServicio: srv.nombre || "Servicio sin nombre",
      descripcion: srv.descripcion || "",
      precio: Number(srv.precio ?? 0),
      categoria: srv.categoria || "",
      nombreProfesional,
      foto,
      zona,
      disponibilidadServicio,
      calificacionPromedio: Number(
        profObj.calificacionPromedio ??
          profCompleto?.calificacionPromedio ??
          srv.calificacionPromedio ??
          0
      ),
      diasDisponibles: diasDisponiblesParaModal,
      fechasBloqueadas: Array.isArray(srv.fechasBloqueadas) ? srv.fechasBloqueadas : [],
    };
  });

  return catalogo.filter((item) => {
    if (filtros.busqueda) {
      const texto = filtros.busqueda.toLowerCase();
      const coincideTexto =
        item.nombreServicio.toLowerCase().includes(texto) ||
        item.descripcion.toLowerCase().includes(texto) ||
        item.nombreProfesional.toLowerCase().includes(texto) ||
        item.zona.toLowerCase().includes(texto);
      if (!coincideTexto) return false;
    }

    if (filtros.categoria && item.categoria.toLowerCase() !== filtros.categoria.toLowerCase()) {
      return false;
    }
    if (filtros.precioMax !== "" && item.precio > Number(filtros.precioMax)) {
      return false;
    }
    if (filtros.estrellasMin !== "" && item.calificacionPromedio < Number(filtros.estrellasMin)) {
      return false;
    }
    if (filtros.zona && !item.zona.toLowerCase().includes(filtros.zona.toLowerCase())) {
      return false;
    }
    if (filtros.disponibilidad) {
      const coincide = item.disponibilidadServicio.some((franja) =>
        String(franja).toLowerCase().includes(filtros.disponibilidad.toLowerCase())
      );
      if (!coincide) return false;
    }
    return true;
  });
}

function escaparHTML(texto) {
  return String(texto ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
// elijo un icono lindo segun la categoria del servicio
function obtenerIconoCategoria(categoria) {
  const cat = String(categoria || "").toLowerCase();
  if (cat.includes("paseo")) return "bi-geo-alt-fill";
  if (cat.includes("guarder") || cat.includes("hosped")) return "bi-house-heart-fill";
  if (cat.includes("peluquer") || cat.includes("bano") || cat.includes("baño")) return "bi-scissors";
  if (cat.includes("veterin") || cat.includes("salud")) return "bi-heart-pulse-fill";
  return "bi-paw-fill";
}

function crearTarjetaHtml(item) {
  const etiquetasDisponibilidad =
    item.disponibilidadServicio.length > 0
      ? item.disponibilidadServicio
          .map(
            (slot) => `
              <span class="badge bg-light text-dark border rounded-pill px-2 py-1">
                ${escaparHTML(slot)}
              </span>
            `
          )
          .join("")
      : `<span class="badge bg-light text-secondary border rounded-pill px-2 py-1">Consultar disponibilidad</span>`;

  const promedioSeguro = Number(item.calificacionPromedio ?? 0).toFixed(1);
  const fotoUrl =
    typeof item.foto === "string" && item.foto.trim() !== "" ? item.foto.trim() : "";
  const inicialProfesional = escaparHTML(
    (item.nombreProfesional || "P").charAt(0).toUpperCase()
  );

  const avatarHtml = fotoUrl
    ? `<img
         src="${escaparHTML(fotoUrl)}"
         alt="Foto de ${escaparHTML(item.nombreProfesional)}"
         class="rounded-circle object-fit-cover flex-shrink-0 border"
         style="width: 38px; height: 38px;"
         onerror="this.style.display='none'"
       />`
    : `<span
         class="d-inline-flex align-items-center justify-content-center rounded-circle bg-light text-secondary fw-bold flex-shrink-0 border"
         style="width: 38px; height: 38px; font-size: 0.95rem;"
       >
         ${inicialProfesional}
       </span>`;

       const iconoCategoria = obtenerIconoCategoria(item.categoria);

       return `
         <div class="col">
           <article class="card service-card h-100 bg-white">
             <div class="cl-card-banner d-flex justify-content-between align-items-center">
               <div class="d-flex align-items-center gap-2">
                 <i class="bi ${iconoCategoria}"></i>
                 <span class="badge badge-categoria rounded-pill px-3 py-2">
                   ${escaparHTML(item.categoria || "Servicio")}
                 </span>
               </div>
               <span class="badge badge-rating rounded-pill px-3 py-2">
                 ★ ${escaparHTML(promedioSeguro)}
               </span>
             </div>
     
             <div class="card-body d-flex flex-column">
            <h3 class="font-brand h5 mb-2">${escaparHTML(item.nombreServicio)}</h3>
          <div class="d-flex align-items-center gap-2 mb-2">
            ${avatarHtml}
            <p class="text-muted small mb-0">
              Por <strong>${escaparHTML(item.nombreProfesional)}</strong>
              ${item.zona ? `· ${escaparHTML(item.zona)}` : ""}
            </p>
          </div>
          <p class="card-text small mb-3">
            ${escaparHTML(item.descripcion)}
          </p>

          <div class="mb-3">
            <p class="text-muted small fw-semibold mb-1">Disponibilidad del servicio:</p>
            <div class="d-flex flex-wrap gap-1">
              ${etiquetasDisponibilidad}
            </div>
          </div>

          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 pt-2 mt-auto border-top">
            <span class="price-tag fs-5">$${escaparHTML(Number(item.precio ?? 0).toLocaleString("es-AR"))}</span>
            <div class="d-flex flex-wrap gap-2">
              <button
                type="button"
                class="btn btn-sm btn-pet-outline fw-semibold btn-ver-resenas"
                data-profesional-id="${escaparHTML(item.profesionalId)}"
                data-nombre-profesional="${escaparHTML(item.nombreProfesional)}"
              >
                Ver reseñas
              </button>
              <button
                type="button"
                class="btn btn-sm btn-pet-primary fw-semibold text-white btn-solicitar-servicio"
                data-servicio-id="${escaparHTML(item.id)}"
                data-profesional-id="${escaparHTML(item.profesionalId)}"
                data-servicio-nombre="${escaparHTML(item.nombreServicio)}"
                data-nombre-profesional="${escaparHTML(item.nombreProfesional)}"
                data-dias-disponibles="${escaparHTML(item.diasDisponibles.join(","))}"
                data-disponibilidad-semanal="${escaparHTML(item.disponibilidadServicio.join(","))}"
                data-fechas-bloqueadas="${escaparHTML(item.fechasBloqueadas.join(","))}"
              >
                Solicitar servicio
              </button>
            </div>
          </div>
        </div>
      </article>
    </div>
  `;
}

function renderizarResultados(items) {
  if (!grillaResultados || !contadorResultados) return;
  grillaResultados.innerHTML = "";

  if (!items || items.length === 0) {
    contadorResultados.textContent = "0 resultados encontrados";
    mostrarEstado({ vacio: true });
    return;
  }

  contadorResultados.textContent =
    items.length === 1
      ? "1 servicio disponible"
      : `${items.length} servicios disponibles`;

  mostrarEstado({ cargando: false, error: false, vacio: false });
  grillaResultados.innerHTML = items.map(crearTarjetaHtml).join("");
}

// ==========================================
// 5. FLUJO PRINCIPAL Y EVENTOS
// ==========================================
async function cargarCatalogo() {
  mostrarEstado({ cargando: true });

  try {
    const filtros = obtenerFiltros();
    const { servicios, profesionales } = await obtenerDatosCatalogo(filtros);
    const resultadosFiltrados = combinarYFiltrarCatalogo(
      servicios,
      profesionales,
      filtros
    );

    renderizarResultados(resultadosFiltrados);
  } catch (error) {
    console.error("Error al cargar el catálogo:", error);
    if (contadorResultados) {
      contadorResultados.textContent = "Error al cargar el catálogo";
    }
    mostrarEstado({ error: true });
  }
}

function limpiarFiltros() {
  filtrosForm?.reset();
  if (inputBuscadorTexto) {
    inputBuscadorTexto.value = "";
  }
  cargarCatalogo();
}

grillaResultados?.addEventListener("click", (event) => {
  const btnResenas = event.target.closest(".btn-ver-resenas");
  if (btnResenas) {
    document.dispatchEvent(
      new CustomEvent("huellitas:ver-resenas", {
        detail: {
          profesionalId: btnResenas.dataset.profesionalId,
          nombreProfesional: btnResenas.dataset.nombreProfesional,
        },
      })
    );
    return;
  }

  const btnSolicitar = event.target.closest(".btn-solicitar-servicio");
  if (btnSolicitar) {
    const disponibilidadServicio = (
      btnSolicitar.dataset.disponibilidadSemanal ||
      btnSolicitar.dataset.diasDisponibles ||
      ""
    )
      .split(",")
      .map((entrada) => entrada.trim())
      .filter(Boolean);

    const diasDisponiblesAttr = (btnSolicitar.dataset.diasDisponibles || "")
      .split(",")
      .map((entrada) => entrada.trim())
      .filter(Boolean);

    document.dispatchEvent(
      new CustomEvent("huellitas:solicitar-servicio", {
        detail: {
          servicioId: btnSolicitar.dataset.servicioId,
          profesionalId: btnSolicitar.dataset.profesionalId,
          servicioNombre: btnSolicitar.dataset.servicioNombre,
          profesionalNombre: btnSolicitar.dataset.nombreProfesional,
          diasDisponibles:
            diasDisponiblesAttr.length > 0 ? diasDisponiblesAttr : disponibilidadServicio,
          disponibilidadSemanal: disponibilidadServicio,
          fechasBloqueadas: (btnSolicitar.dataset.fechasBloqueadas || "")
            .split(",")
            .map((f) => f.trim())
            .filter(Boolean),
        },
      })
    );
  }
});

filtrosForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  cargarCatalogo();
});

buscadorHeaderForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  cargarCatalogo();
});

btnLimpiarFiltros?.addEventListener("click", limpiarFiltros);
btnLimpiarDesdeVacio?.addEventListener("click", limpiarFiltros);

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", cargarCatalogo);
} else {
  cargarCatalogo();
}

// ==========================================
// 6. MODAL DE RESEÑAS DEL PROFESIONAL (SOLO LECTURA)
// ==========================================
const modalResenasEl = document.getElementById("modalResenasProfesional");
const modalResenasTitulo = document.getElementById("modalResenasTitulo");
const resenasEstadoCarga = document.getElementById("resenasEstadoCarga");
const resenasEstadoError = document.getElementById("resenasEstadoError");
const resenasEstadoVacio = document.getElementById("resenasEstadoVacio");
const listaResenasModal = document.getElementById("listaResenasModal");

const instanciaModalResenas =
  modalResenasEl && window.bootstrap
    ? new window.bootstrap.Modal(modalResenasEl)
    : null;

function mostrarEstadoResenas({ cargando = false, error = false, vacio = false }) {
  resenasEstadoCarga?.classList.toggle("d-none", !cargando);
  resenasEstadoError?.classList.toggle("d-none", !error);
  resenasEstadoVacio?.classList.toggle("d-none", !vacio);
  listaResenasModal?.classList.toggle("d-none", cargando || error || vacio);
}

function crearItemResenaHtml(resena) {
  const puntajeNum = Math.max(0, Math.min(5, Number(resena.puntaje ?? resena.estrellas ?? 0)));
  const estrellas = "★".repeat(puntajeNum) + "☆".repeat(5 - puntajeNum);
  const fecha = resena.fecha ? new Date(resena.fecha).toLocaleDateString("es-AR") : "";
  const nombreCliente = resena.cliente?.nombre || "Cliente";
  const comentarioTexto = resena.comentario || "Sin comentario adicional.";

  return `
    <div class="border rounded-3 p-3 bg-white">
      <div class="d-flex justify-content-between align-items-center">
        <strong>${escaparHTML(nombreCliente)}</strong>
        <small class="text-muted">${escaparHTML(fecha)}</small>
      </div>
      <div class="text-warning my-1">${escaparHTML(estrellas)}</div>
      <p class="mb-0 text-secondary small">${escaparHTML(comentarioTexto)}</p>
    </div>
  `;
}

async function abrirModalResenas(profesionalId, nombreProfesional) {
  if (!profesionalId) return;

  if (modalResenasTitulo) {
    modalResenasTitulo.textContent = nombreProfesional
      ? `Reseñas de ${nombreProfesional}`
      : "Reseñas del profesional";
  }
  if (listaResenasModal) {
    listaResenasModal.innerHTML = "";
  }

  mostrarEstadoResenas({ cargando: true });
  instanciaModalResenas?.show();

  try {
    const data = await resenasAPI.listarPorProfesional(profesionalId);
    const resenas = Array.isArray(data) ? data : data?.resenas || data?.data || [];

    if (resenas.length === 0) {
      mostrarEstadoResenas({ vacio: true });
      return;
    }

    mostrarEstadoResenas({ cargando: false, error: false, vacio: false });
    if (listaResenasModal) {
      listaResenasModal.innerHTML = resenas.map(crearItemResenaHtml).join("");
    }
  } catch (error) {
    console.error("Error al cargar reseñas:", error);
    mostrarEstadoResenas({ error: true });
  }
}

document.addEventListener("huellitas:ver-resenas", (event) => {
  const { profesionalId, nombreProfesional } = event.detail || {};
  abrirModalResenas(profesionalId, nombreProfesional);
});

