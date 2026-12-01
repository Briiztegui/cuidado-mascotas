
import { useState, useEffect } from "react";

function ModalSolicitud({ abierto, onCerrar, solicitud }) {
  const [descripcion, setDescripcion] = useState("");
  const [fecha, setFecha] = useState("");
  const [franja, setFranja] = useState("");
  const [mensaje, setMensaje] = useState("");

  useEffect(() => {
    if (abierto) {
      setDescripcion("");
      setFecha("");
      setFranja("");
      setMensaje("");
    }
  }, [abierto, solicitud]);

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

                  <input
                    type="date"
                    className="form-control"
                    value={fecha}
                    onChange={(evento) => setFecha(evento.target.value)}
                    required
                  />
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
                  >
                    <option value="">Elegí una franja</option>
                    <option value="Mañana">Mañana</option>
                    <option value="Tarde">Tarde</option>
                    <option value="Noche">Noche</option>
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
