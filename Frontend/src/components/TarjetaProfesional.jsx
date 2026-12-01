
function TarjetaProfesional({ profesional, servicios }) {
  const nombre = profesional.usuario?.nombre || "Profesional";
  const foto = profesional.foto;
  console.log("Datos del profesional:", profesional);
console.log("Foto:", profesional.foto);
  const calificacion = Number(profesional.calificacionPromedio ?? 0);
  const disponibilidad = profesional.disponibilidadSemanal || [];

  function verResenas() {
    document.dispatchEvent(
      new CustomEvent("huellitas:ver-resenas", {
        detail: {
          profesionalId: profesional._id,
          nombreProfesional: nombre
        }
      })
    );
  }

  function solicitarServicio(servicio) {
    document.dispatchEvent(
      new CustomEvent("huellitas:solicitar-servicio", {
        detail: {
          servicioId: servicio._id,
          profesionalId: profesional._id,
          servicioNombre: servicio.nombre,
          profesionalNombre: nombre,
          diasDisponibles: disponibilidad,
          disponibilidadSemanal: disponibilidad,
          fechasBloqueadas: []
        }
      })
    );
  }

  return (
    <>
      {servicios.map((servicio) => (
        <article
          className="card service-card h-100 bg-white"
          key={servicio._id}
        >
          <div className="card-body d-flex flex-column">

            {/* Categoría y calificación */}
            <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
              <span className="badge badge-categoria rounded-pill px-3 py-2">
                {servicio.categoria || "Servicio"}
              </span>

              <span className="badge badge-rating rounded-pill px-3 py-2">
                ★ {calificacion.toFixed(1)}
              </span>
            </div>

            {/* Nombre del servicio */}
            <h3 className="font-brand h5 mb-2">
              {servicio.nombre}
            </h3>

            {/* Profesional */}
            <div className="d-flex align-items-center gap-2 mb-2">
              {foto ? (
                <img
                  src={foto}
                  alt={`Foto de ${nombre}`}
                  className="rounded-circle object-fit-cover flex-shrink-0 border"
                  style={{ width: "38px", height: "38px" }}
                />
              ) : (
                <span
                  className="d-inline-flex align-items-center justify-content-center rounded-circle bg-light text-secondary fw-bold flex-shrink-0 border"
                  style={{
                    width: "38px",
                    height: "38px",
                    fontSize: "0.95rem"
                  }}
                >
                  {nombre.charAt(0).toUpperCase()}
                </span>
              )}

              <p className="text-muted small mb-0">
                Por <strong>{nombre}</strong>
                {profesional.zona && ` · ${profesional.zona}`}
              </p>
            </div>

            {/* Descripción */}
            <p className="card-text small mb-3">
              {servicio.descripcion}
            </p>

            {/* Disponibilidad */}
            <div className="mb-3">
              <p className="text-muted small fw-semibold mb-1">
                Disponibilidad del servicio:
              </p>

              <div className="d-flex flex-wrap gap-1">
                {disponibilidad.length > 0 ? (
                  disponibilidad.map((slot, index) => (
                    <span
                      key={index}
                      className="badge bg-light text-dark border rounded-pill px-2 py-1"
                    >
                      {slot}
                    </span>
                  ))
                ) : (
                  <span className="badge bg-light text-secondary border rounded-pill px-2 py-1">
                    Consultar disponibilidad
                  </span>
                )}
              </div>
            </div>

            {/* Precio y botones */}
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 pt-2 mt-auto border-top">
              <span className="price-tag fs-5">
                ${Number(servicio.precio ?? 0).toLocaleString("es-AR")}
              </span>

              <div className="d-flex flex-wrap gap-2">
                <button
                  type="button"
                  className="btn btn-sm btn-pet-outline"
                  onClick={verResenas}
                >
                  Ver reseñas
                </button>

                <button
                  type="button"
                  className="btn btn-sm btn-pet-primary"
                  onClick={() => solicitarServicio(servicio)}
                >
                  Solicitar servicio
                </button>
              </div>
            </div>

          </div>
        </article>
      ))}
    </>
  );
}

export default TarjetaProfesional;
