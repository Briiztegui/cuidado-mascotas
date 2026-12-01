
import { useState, useEffect } from "react";

const FRANJAS_POR_DEFECTO = ["Mañana", "Tarde", "Noche"];

function parsearDisponibilidad(diasDisponibles = []) {
  const mapa = new Map();

  for (const item of diasDisponibles) {
    const partes = item.split(/\s*-\s*/);
    const dia = partes[0]?.trim();
    const franja = partes[1]?.trim();

    if (!dia) continue;

    if (!mapa.has(dia)) {
      mapa.set(dia, []);
    }

    if (franja && !mapa.get(dia).includes(franja)) {
      mapa.get(dia).push(franja);
    }
  }

  return mapa;
}

function hoyISO() {
  const fecha = new Date();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");

  return `${fecha.getFullYear()}-${mes}-${dia}`;
}

function obtenerNombreDiaDesdeISO(fechaTexto) {
  if (!fechaTexto) return "";

  const [anio, mes, dia] = fechaTexto.split("-").map(Number);
  const fecha = new Date(anio, mes - 1, dia);

  const nombre = fecha.toLocaleDateString("es-AR", {
    weekday: "long"
  });

  return nombre.charAt(0).toUpperCase() + nombre.slice(1);
}
function ModalSolicitud({ abierto, onCerrar, solicitud }) {
  const [descripcion, setDescripcion] = useState("");
  const [fecha, setFecha] = useState("");
  const [franja, setFranja] = useState("");
  const [mensaje, setMensaje] = useState("");

  const [mesCalendario, setMesCalendario] = useState(
  () => new Date(new Date().getFullYear(), new Date().getMonth(), 1)
);

  useEffect(() => {
    if (abierto) {
      setDescripcion("");
      setFecha("");
      setFranja("");
      setMensaje("");
    }
  }, [abierto, solicitud]);

const diasDelCalendario = (() => {
  const anio = mesCalendario.getFullYear();
  const mes = mesCalendario.getMonth();

  const primerDia = new Date(anio, mes, 1).getDay();
  const cantidadDias = new Date(anio, mes + 1, 0).getDate();

  const dias = [];

  // Espacios vacíos antes del primer día del mes
  for (let i = 0; i < primerDia; i++) {
    dias.push(null);
  }

  // Números de los días del mes
  for (let dia = 1; dia <= cantidadDias; dia++) {
    dias.push(dia);
  }

  return dias;
})();

const mapaDisponibilidad = parsearDisponibilidad(
  solicitud?.diasDisponibles || []
);
const franjasDisponibles = fecha
  ? mapaDisponibilidad.get(obtenerNombreDiaDesdeISO(fecha)) || []
  : [];

function fechaDisponible(dia) {
  if (!dia) return false;

  const anio = mesCalendario.getFullYear();
  const mes = String(mesCalendario.getMonth() + 1).padStart(2, "0");
  const numeroDia = String(dia).padStart(2, "0");

  const fechaTexto = `${anio}-${mes}-${numeroDia}`;

  // No permitir fechas anteriores a hoy
  if (fechaTexto < hoyISO()) return false;

  // Obtener el nombre del día de la semana
  const nombreDia = obtenerNombreDiaDesdeISO(fechaTexto);

  // Comprobar si el profesional trabaja ese día
  return mapaDisponibilidad.has(nombreDia);
}

  function enviarSolicitud(evento) {
    evento.preventDefault();

    setMensaje(
      "Para solicitar un servicio, primero tenés que iniciar sesión."
    );
  }

  if (!abierto) return null;

  return (
    <>
      <div
        className="modal fade show d-block"
        tabIndex="-1"
        role="dialog"
        aria-modal="true"
      >
        <div className="modal-dialog modal-dialog-centered modal-lg">
          <div className="modal-content rounded-4">

            <form onSubmit={enviarSolicitud}>
              <div className="modal-header">
                <h2 className="modal-title h5">
                  Solicitar servicio
                </h2>

                <button
                  type="button"
                  className="btn-close"
                  onClick={onCerrar}
                  aria-label="Cerrar"
                ></button>
              </div>

              <div className="modal-body">
                <p className="text-secondary small">
                  {solicitud?.servicioNombre} · {solicitud?.profesionalNombre}
                </p>

                <div className="mb-3">
  <p className="text-muted small fw-semibold mb-2">
    Disponibilidad del profesional:
  </p>

  <div className="d-flex flex-wrap gap-2">
    {solicitud?.diasDisponibles?.length > 0 ? (
      solicitud.diasDisponibles.map((slot, index) => (
        <span
          key={index}
          className="badge bg-light text-dark border rounded-pill px-3 py-2"
        >
          {slot}
        </span>
      ))
    ) : (
      <span className="text-muted small">
        Consultar disponibilidad
      </span>
    )}
  </div>
</div>
                
                <div className="mb-3">
                  <label className="form-label">
                    Descripción de tu mascota
                  </label>

                  <textarea
                    className="form-control"
                    rows="3"
                    value={descripcion}
                    onChange={(evento) =>
                      setDescripcion(evento.target.value)
                    }
                    placeholder="Tipo de animal, tamaño, edad, cuidados especiales..."
                    required
                  />
                </div>

                <div className="mb-3">
  <label className="form-label">
    Elegí un día
  </label>

  <div className="d-flex justify-content-between align-items-center mb-3">
    <button
      type="button"
      className="btn btn-pet-outline btn-sm"
      onClick={() =>
        setMesCalendario(
          new Date(
            mesCalendario.getFullYear(),
            mesCalendario.getMonth() - 1,
            1
          )
        )
      }
      disabled={
        new Date(
          mesCalendario.getFullYear(),
          mesCalendario.getMonth(),
          1
        ) <= new Date(new Date().getFullYear(), new Date().getMonth(), 1)
      }
    >
      ‹
    </button>

    <h3 className="h6 mb-0 text-capitalize">
      {mesCalendario.toLocaleDateString("es-AR", {
        month: "long",
        year: "numeric"
      })}
    </h3>

    <button
      type="button"
      className="btn btn-pet-outline btn-sm"
      onClick={() =>
        setMesCalendario(
          new Date(
            mesCalendario.getFullYear(),
            mesCalendario.getMonth() + 1,
            1
          )
        )
      }
    >
      ›
    </button>
  </div>

  <div className="calendario-grilla text-center">
    {["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"].map((dia) => (
      <span key={dia} className="fw-bold small">
        {dia}
      </span>
    ))}

    {diasDelCalendario.map((dia, index) => {
      const disponible = fechaDisponible(dia);

      const fechaTexto = dia
        ? `${mesCalendario.getFullYear()}-${String(
            mesCalendario.getMonth() + 1
          ).padStart(2, "0")}-${String(dia).padStart(2, "0")}`
        : "";

      return (
        <button
          key={index}
          type="button"
          className={`btn btn-sm w-100 ${
            fecha === fechaTexto ? "btn-success active" : "btn-secondary"
          }`}
          disabled={!disponible}
         onClick={() => {
  setFecha(fechaTexto);
  setFranja("");
}}
        >
          {dia || ""}
        </button>
      );
    })}
  </div>
</div>

                <div className="mb-3">
                  <label className="form-label">
                    Franja horaria
                  </label>
                <select
  className="form-select"
  value={franja}
  onChange={(evento) => setFranja(evento.target.value)}
  required
  disabled={!fecha}
>
  <option value="">Elegí una franja</option>

  {franjasDisponibles.map((opcion) => (
    <option key={opcion} value={opcion}>
      {opcion}
    </option>
  ))}
</select>
                </div>

                {mensaje && (
                  <div className="alert alert-warning mt-3">
                    {mensaje}
                  </div>
                )}
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline-secondary rounded-pill"
                  onClick={onCerrar}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="btn sol-naranja rounded-pill"
                >
                  Enviar solicitud
                </button>
              </div>
            </form>

          </div>
        </div>
      </div>

      <div className="modal-backdrop fade show"></div>
    </>
  );
}

export default ModalSolicitud;
