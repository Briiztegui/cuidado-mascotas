/**
 * MÓDULO 6: Flujo de Solicitudes y WhatsApp Condicional (Integrante 6)
 * - Cliente: reserva un servicio desde un modal (descripción de la mascota, día y franja horaria) con solicitudesAPI.crear().
 * - Cliente: lista sus solicitudes en mis-solicitudes.html con solicitudesAPI.listarPorCliente().
 * - Regla crítica: el botón de WhatsApp solo aparece cuando estado === 'aceptada'.
 * - Cuando la solicitud está 'completada', muestra el enlace para dejar la reseña (módulo 7).
 * - Los estados los cambia el oferente desde js/solicitudOferente.js.
 *
 * Uso desde otros módulos: el buscador dispara el evento "huellitas:solicitar-servicio",
 * o se puede importar abrirModalSolicitud({ servicioId, profesionalId, servicioNombre, profesionalNombre, diasDisponibles, fechasBloqueadas }).
 */

import { solicitudesAPI, resenasAPI } from "./api.js";
import { obtenerUsuario } from "./auth-guard.js";

const ESTADOS_CONOCIDOS = ["pendiente", "aceptada", "rechazada", "completada"];
const FRANJAS_POR_DEFECTO = ["Mañana", "Tarde", "Noche"];

const esc = (texto) => {
    const div = document.createElement("div");
    div.textContent = texto ?? "";
    return div.innerHTML;
};

const obtenerId = (valor) => {
    if (!valor) return "";
    if (typeof valor === "string") return valor;
    return String(valor._id || valor.id || "");
};

const limpiarTelefono = (telefono) => (telefono ? String(telefono).replace(/\D/g, "") : "");

const mostrarMensaje = (contenedor, texto, tipo = "info") => {
    if (!contenedor) return;
    contenedor.innerHTML = `
        <div class="alert alert-${tipo} rounded-3 mb-0" role="alert">
            ${esc(texto)}
        </div>
    `;
};

const formatearFecha = (fecha) => {
    const d = new Date(fecha);
    return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("es-AR");
};

const hoyISO = () => {
    const d = new Date();
    const mes = String(d.getMonth() + 1).padStart(2, "0");
    const dia = String(d.getDate()).padStart(2, "0");
    return `${d.getFullYear()}-${mes}-${dia}`;
};

const parsearDisponibilidadServicio = (diasDisponibles = []) => {
    const mapa = new Map();

    for (const item of Array.isArray(diasDisponibles) ? diasDisponibles : []) {
        const texto = String(item || "").trim();
        if (!texto) continue;

        // Soporta "Martes - Noche" o "Martes"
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
};

const obtenerNombreDiaDesdeISO = (fechaTexto) => {
    if (!fechaTexto) return "";
    const [anio, mes, dia] = fechaTexto.split("-").map(Number);
    if (!anio || !mes || !dia) return "";
    const fecha = new Date(anio, mes - 1, dia);
    const nombreEnMinuscula = fecha.toLocaleDateString("es-AR", { weekday: "long" });
    return nombreEnMinuscula.charAt(0).toUpperCase() + nombreEnMinuscula.slice(1);
};

const badgeEstado = (estado) => {
    const variante = ESTADOS_CONOCIDOS.includes(estado) ? estado : "pendiente";
    return `<span class="sol-estado rounded-pill text-uppercase sol-${variante}">${esc(estado)}</span>`;
};

// ---------------------------------------------------------------
// WhatsApp condicional (solo si estado === "aceptada")
// ---------------------------------------------------------------

const crearBotonWhatsAppOferente = (solicitud) => {
    if (solicitud.estado !== "aceptada") return "";

    const telefonoLimpio = limpiarTelefono(solicitud.profesional?.contacto);
    if (!telefonoLimpio) {
        return `<small class="text-secondary">El profesional todavía no cargó su contacto.</small>`;
    }

    const mensaje = encodeURIComponent(
        `Hola! Te escribo por la solicitud de cuidado de mascotas (${solicitud.diaFranja || ""}).`
    );

    return `
        <a
            href="https://wa.me/${telefonoLimpio}?text=${mensaje}"
            target="_blank"
            rel="noopener noreferrer"
            class="btn sol-whatsapp fw-bold btn-sm rounded-pill px-3"
        >
            WhatsApp del oferente
        </a>
    `;
};

const textoSinContacto = (estado) => {
    if (estado === "pendiente") {
        return `<small class="text-secondary">El contacto se habilita cuando el profesional acepte.</small>`;
    }
    if (estado === "rechazada") {
        return `<small class="text-secondary">El profesional no pudo aceptar esta solicitud.</small>`;
    }
    return "";
};

// ---------------------------------------------------------------
// Enlace a reseña (solo si estado === "completada")
// ---------------------------------------------------------------

const crearAccionResenaHtml = (solicitud, yaResenada = false) => {
    if (solicitud.estado !== "completada") return "";

    if (yaResenada) {
        return `<span class="badge bg-light text-secondary border rounded-pill px-3 py-2">Reseña enviada</span>`;
    }

    const solId = obtenerId(solicitud);
    const profId = obtenerId(solicitud.profesional);
    const srvId = obtenerId(solicitud.servicio);

    const params = new URLSearchParams({
        solicitud: solId,
        profesional: profId,
        solicitudId: solId,
        profesionalId: profId,
        servicioId: srvId
    });

    return `
        <a
            href="resenas.html?${params.toString()}"
            class="btn btn-sm sol-naranja rounded-pill px-3"
        >
            Dejar reseña
        </a>
    `;
};

// ---------------------------------------------------------------
// Vista CLIENTE: mis-solicitudes.html
// ---------------------------------------------------------------

const renderizarTarjetaCliente = (solicitud, solicitudesResenadas = new Set()) => {
    const id = obtenerId(solicitud);
    const estado = solicitud.estado || "pendiente";
    const servicio = solicitud.servicio?.nombre || "Servicio";
    const profesional = solicitud.profesional?.usuario?.nombre || "";
    const contacto = estado === "aceptada" ? crearBotonWhatsAppOferente(solicitud) : textoSinContacto(estado);
    const resenaHtml = crearAccionResenaHtml(solicitud, solicitudesResenadas.has(id));

    return `
        <div class="col-12 col-md-6">
            <div class="sol-tarjeta bg-white rounded-4 d-flex flex-column h-100 p-3">
                <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
                    ${badgeEstado(estado)}
                    <small class="fw-bold text-secondary">${esc(solicitud.diaFranja || "")}</small>
                </div>
                <h2 class="h6 fw-bold mb-0">${esc(servicio)}</h2>
                ${profesional ? `<small class="text-secondary">${esc(profesional)}</small>` : ""}
                <p class="my-3">${esc(solicitud.descripcion || "")}</p>
                <div class="d-flex flex-wrap align-items-center gap-2 mt-auto">
                    ${contacto}
                    ${resenaHtml}
                </div>
                <small class="text-secondary mt-2">Enviada el ${esc(formatearFecha(solicitud.fecha))}</small>
            </div>
        </div>
    `;
};

async function obtenerSolicitudesResenadas(solicitudes, clienteId) {
    const resenadas = new Set();
    if (typeof resenasAPI?.listarPorProfesional !== "function") return resenadas;

    const completadas = solicitudes.filter((s) => s.estado === "completada");
    const profIds = [...new Set(completadas.map((s) => obtenerId(s.profesional)).filter(Boolean))];

    await Promise.all(
        profIds.map(async (profId) => {
            try {
                const lista = await resenasAPI.listarPorProfesional(profId);
                const arr = Array.isArray(lista) ? lista : lista?.resenas || lista?.data || [];
                arr.forEach((r) => {
                    if (obtenerId(r.cliente) === String(clienteId) && r.solicitud) {
                        resenadas.add(obtenerId(r.solicitud));
                    }
                });
            } catch {
                // No bloquea el listado si falla la consulta de reseñas
            }
        })
    );

    return resenadas;
}

const cargarVistaCliente = async () => {
    const contenedor = document.getElementById("contenedorMisSolicitudes");
    const alerta = document.getElementById("alertaMisSolicitudes");
    if (!contenedor) return;

    const usuario = obtenerUsuario();
    const clienteId = obtenerId(usuario);
    if (!usuario || !clienteId) return;

    try {
        const resp = await solicitudesAPI.listarPorCliente(clienteId);
        const solicitudes = Array.isArray(resp) ? resp : resp?.solicitudes || resp?.data || [];

        if (!solicitudes.length) {
            contenedor.innerHTML = `<p class="text-center text-secondary py-4">Todavía no hiciste ninguna solicitud. Buscá un servicio en Explorar.</p>`;
            return;
        }

        const solicitudesResenadas = await obtenerSolicitudesResenadas(solicitudes, clienteId);
        contenedor.innerHTML = solicitudes
            .map((sol) => renderizarTarjetaCliente(sol, solicitudesResenadas))
            .join("");
    } catch (error) {
        contenedor.innerHTML = "";
        mostrarMensaje(alerta, `No se pudieron cargar tus solicitudes (${error.message}).`, "warning");
    }
};

// ---------------------------------------------------------------
// Modal de reserva (abierto desde el buscador vía evento o import)
// ---------------------------------------------------------------

let modalBootstrap = null;
let mesCalendarioSolicitud = new Date();

function actualizarFranjasParaFecha(fechaTexto) {
    const selectFranja = document.getElementById("franjaHoraria");
    const formulario = document.getElementById("formNuevaSolicitud");
    if (!selectFranja || !formulario) return;

    const valorPrevio = selectFranja.value;
    const diasDisponibles = JSON.parse(formulario.dataset.diasDisponibles || "[]");
    const mapaDisponibilidad = parsearDisponibilidadServicio(diasDisponibles);
    const nombreDia = obtenerNombreDiaDesdeISO(fechaTexto);

    let opcionesFranja = [];

    if (nombreDia && mapaDisponibilidad.has(nombreDia)) {
        const franjasDelDia = mapaDisponibilidad.get(nombreDia);
        opcionesFranja = franjasDelDia.length > 0 ? franjasDelDia : FRANJAS_POR_DEFECTO;
    } else {
        // Si aún no se eligió día, mostramos las franjas presentes en todo el servicio o las generales
        const todasLasFranjas = [...new Set([...mapaDisponibilidad.values()].flat())];
        opcionesFranja = todasLasFranjas.length > 0 ? todasLasFranjas : FRANJAS_POR_DEFECTO;
    }

    selectFranja.innerHTML = `
        <option value="">Elegí una franja</option>
        ${opcionesFranja.map((franja) => `<option value="${esc(franja)}">${esc(franja)}</option>`).join("")}
    `;

    if (opcionesFranja.includes(valorPrevio)) {
        selectFranja.value = valorPrevio;
    } else if (nombreDia && opcionesFranja.length === 1) {
        selectFranja.value = opcionesFranja[0];
    }
}

const asegurarModal = () => {
    let modal = document.getElementById("modalSolicitud");
    if (modal) return modal;

    modal = document.createElement("div");
    modal.id = "modalSolicitud";
    modal.className = "modal fade";
    modal.tabIndex = -1;
    modal.setAttribute("aria-labelledby", "tituloModalSolicitud");
    modal.setAttribute("aria-hidden", "true");
    modal.innerHTML = `
        <div class="modal-dialog modal-dialog-centered modal-lg">
            <div class="modal-content rounded-4">
                <form id="formNuevaSolicitud" novalidate>
                    <div class="modal-header">
                        <h2 class="modal-title h5" id="tituloModalSolicitud">Solicitar servicio</h2>
                        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Cerrar"></button>
                    </div>

                    <div class="modal-body">
                        <p id="resumenSolicitud" class="text-secondary small"></p>
                        <div class="mb-3">
                            <label for="descripcionMascota" class="form-label">Descripción de tu mascota</label>
                            <textarea id="descripcionMascota" class="form-control" rows="3" required
                                placeholder="Tipo de animal, tamaño, edad, cuidados especiales..."></textarea>
                        </div>

                        <div class="row g-3">
                            <div class="col-12 col-sm-6">
                                <label class="form-label">Elegí un día</label>
                                <div id="calendarioSolicitud"></div>
                                <input type="hidden" id="fechaSolicitud">
                            </div>

                            <div class="col-12 col-sm-6">
                                <label for="franjaHoraria" class="form-label">Franja horaria</label>
                                <select id="franjaHoraria" class="form-select" required>
                                    <option value="">Elegí una franja</option>
                                </select>
                                <div class="form-text">Se habilitan las franjas correspondientes al día seleccionado.</div>
                            </div>
                        </div>

                        <p id="disponibilidadServicio" class="form-text mt-3 mb-0"></p>
                        <div id="alertaModalSolicitud" class="mt-3"></div>
                    </div>

                    <div class="modal-footer">
                        <button type="button" class="btn btn-outline-secondary rounded-pill" data-bs-dismiss="modal">Cancelar</button>
                        <button type="submit" class="btn sol-naranja rounded-pill" id="btnEnviarSolicitud">Enviar solicitud</button>
                    </div>
                </form>
            </div>
        </div>
    `;
    document.body.appendChild(modal);

    modal.querySelector("#formNuevaSolicitud").addEventListener("submit", enviarSolicitud);
    modal.querySelector("#franjaHoraria").addEventListener("change", () => {
        const fechaInput = document.getElementById("fechaSolicitud");
        const selectFranja = document.getElementById("franjaHoraria");
        const formulario = document.getElementById("formNuevaSolicitud");

        if (fechaInput?.value && formulario && selectFranja?.value) {
            const mapaDisponibilidad = parsearDisponibilidadServicio(
                JSON.parse(formulario.dataset.diasDisponibles || "[]")
            );
            const nombreDia = obtenerNombreDiaDesdeISO(fechaInput.value);
            const franjasDelDia = mapaDisponibilidad.get(nombreDia) || [];

            if (franjasDelDia.length > 0 && !franjasDelDia.includes(selectFranja.value)) {
                fechaInput.value = "";
            }
        }

        renderizarCalendarioSolicitud();
    });

    return modal;
};

function renderizarCalendarioSolicitud() {
    const contenedor = document.getElementById("calendarioSolicitud");
    const fechaInput = document.getElementById("fechaSolicitud");
    const formulario = document.getElementById("formNuevaSolicitud");

    if (!contenedor || !fechaInput || !formulario) return;

    const diasDisponibles = JSON.parse(formulario.dataset.diasDisponibles || "[]");
    const fechasBloqueadas = JSON.parse(formulario.dataset.fechasBloqueadas || "[]");
    const mapaDisponibilidad = parsearDisponibilidadServicio(diasDisponibles);
    const franjaElegida = document.getElementById("franjaHoraria")?.value || "";
    const anio = mesCalendarioSolicitud.getFullYear();
    const mes = mesCalendarioSolicitud.getMonth();
    const primerDia = new Date(anio, mes, 1).getDay();
    const cantidadDias = new Date(anio, mes + 1, 0).getDate();

    const celdas = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"]
        .map((dia) => `<span class="fw-bold small">${dia}</span>`);

    for (let espacio = 0; espacio < primerDia; espacio += 1) {
        celdas.push("<span></span>");
    }

    for (let dia = 1; dia <= cantidadDias; dia += 1) {
        const fechaTexto = [
            anio,
            String(mes + 1).padStart(2, "0"),
            String(dia).padStart(2, "0")
        ].join("-");
        const nombreDia = obtenerNombreDiaDesdeISO(fechaTexto);
        const franjasDelDia = mapaDisponibilidad.get(nombreDia) || [];
        const coincideFranja =
            !franjaElegida ||
            franjasDelDia.length === 0 ||
            franjasDelDia.includes(franjaElegida);

        const disponible =
            fechaTexto >= hoyISO() &&
            mapaDisponibilidad.has(nombreDia) &&
            coincideFranja &&
            !fechasBloqueadas.includes(fechaTexto);
        const clase = disponible ? "btn-success" : "btn-secondary";
        const seleccionado = fechaInput.value === fechaTexto ? "active" : "";
        const deshabilitado = disponible ? "" : "disabled";

        celdas.push(
            `<button type="button" class="btn btn-sm w-100 ${clase} ${seleccionado}" data-fecha="${fechaTexto}" ${deshabilitado}>${dia}</button>`
        );
    }

    const mesActual = new Date();
    const puedeIrAlMesAnterior =
        new Date(anio, mes, 1) >
        new Date(mesActual.getFullYear(), mesActual.getMonth(), 1);

    contenedor.innerHTML = `
        <div class="d-flex justify-content-between align-items-center mb-3">
            <button type="button" class="btn btn-pet-outline fw-semibold btn-sm" data-mes="anterior"
                aria-label="Mes anterior" ${puedeIrAlMesAnterior ? "" : "disabled"}>‹</button>
            <h3 class="h6 mb-0 text-capitalize">
                ${mesCalendarioSolicitud.toLocaleDateString("es-AR", { month: "long", year: "numeric" })}
            </h3>
            <button type="button" class="btn btn-pet-outline fw-semibold btn-sm" data-mes="siguiente"
                aria-label="Mes siguiente">›</button>
        </div>
        <div class="calendario-grilla text-center">${celdas.join("")}</div>
    `;

    contenedor.querySelector('[data-mes="anterior"]').addEventListener("click", () => {
        mesCalendarioSolicitud = new Date(anio, mes - 1, 1);
        renderizarCalendarioSolicitud();
    });

    contenedor.querySelector('[data-mes="siguiente"]').addEventListener("click", () => {
        mesCalendarioSolicitud = new Date(anio, mes + 1, 1);
        renderizarCalendarioSolicitud();
    });

    contenedor.querySelectorAll("[data-fecha]").forEach((boton) => {
        boton.addEventListener("click", () => {
            fechaInput.value = boton.dataset.fecha;
            actualizarFranjasParaFecha(fechaInput.value);
            renderizarCalendarioSolicitud();
        });
    });
}

const enviarSolicitud = async (evento) => {
    evento.preventDefault();

    const formulario = evento.currentTarget;
    const alerta = document.getElementById("alertaModalSolicitud");
    const boton = document.getElementById("btnEnviarSolicitud");
    const usuario = obtenerUsuario();
    const clienteId = obtenerId(usuario);

    const descripcion = document.getElementById("descripcionMascota").value.trim();
    const dia = document.getElementById("fechaSolicitud").value;
    const franja = document.getElementById("franjaHoraria").value;
    const diaFranja = [dia, franja].filter(Boolean).join(" - ");

    if (usuario?.rol !== "cliente" || !clienteId) {
        mostrarMensaje(alerta, "Solo los clientes pueden solicitar servicios.", "warning");
        return;
    }
    if (!descripcion || !dia || !franja) {
        mostrarMensaje(alerta, "Completá la descripción de tu mascota, el día y la franja horaria.", "warning");
        return;
    }

    const { servicioId, profesionalId } = formulario.dataset;
    if (!servicioId || !profesionalId) {
        mostrarMensaje(alerta, "No se pudo identificar el servicio. Cerrá el formulario y volvé a elegirlo.", "danger");
        return;
    }

    boton.disabled = true;
    try {
        await solicitudesAPI.crear({
            servicio: servicioId,
            profesional: profesionalId,
            cliente: clienteId,
            descripcion,
            fechaServicio: dia,
            diaFranja
        });
        mostrarMensaje(alerta, "Solicitud enviada. Quedó pendiente hasta que el profesional responda.", "success");
        formulario.reset();
        setTimeout(() => modalBootstrap?.hide(), 1500);
        cargarVistaCliente();
    } catch (error) {
        mostrarMensaje(alerta, error.message, "danger");
    } finally {
        boton.disabled = false;
    }
};

export function abrirModalSolicitud({
    servicioId,
    profesionalId,
    servicioNombre = "",
    profesionalNombre = "",
    diasDisponibles = [],
    fechasBloqueadas = []
}) {
    const modal = asegurarModal();
    const formulario = modal.querySelector("#formNuevaSolicitud");

    formulario.reset();
    formulario.dataset.servicioId = servicioId || "";
    formulario.dataset.profesionalId = profesionalId || "";
    formulario.dataset.diasDisponibles = JSON.stringify(diasDisponibles);
    formulario.dataset.fechasBloqueadas = JSON.stringify(fechasBloqueadas);

    const textoDias = diasDisponibles.length
        ? diasDisponibles.join(", ")
        : "Todavía no se indicaron días disponibles para este servicio.";

    modal.querySelector("#disponibilidadServicio").textContent =
        `Disponibilidad del servicio: ${textoDias}`;
    actualizarFranjasParaFecha("");
    mesCalendarioSolicitud = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    renderizarCalendarioSolicitud();
    modal.querySelector("#alertaModalSolicitud").innerHTML = "";
    modal.querySelector("#resumenSolicitud").textContent = [servicioNombre, profesionalNombre]
        .filter(Boolean)
        .join(" · ");

    modalBootstrap = window.bootstrap.Modal.getOrCreateInstance(modal);
    modalBootstrap.show();
}

document.addEventListener("huellitas:solicitar-servicio", (evento) => {
    abrirModalSolicitud(evento.detail || {});
});

cargarVistaCliente();