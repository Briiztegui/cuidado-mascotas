import { useEffect, useState } from "react";
import { profesionalesAPI, serviciosAPI } from "./services/api";
import TarjetaProfesional from "./components/TarjetaProfesional";
import Navbar from "./components/Navbar";
import ModalSolicitud from "./components/ModalSolicitud";

function App() {
  const [profesionales, setProfesionales] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [servicios, setServicios] = useState([]);
  const [categoria, setCategoria] = useState("");
  const [precioMax, setPrecioMax] = useState("");
  const [estrellasMin, setEstrellasMin] = useState("");
  const [zona, setZona] = useState("");
  const [dia, setDia] = useState("");
  const [franjaHoraria, setFranjaHoraria] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [modalAbierto, setModalAbierto] = useState(false);
  const [solicitudSeleccionada, setSolicitudSeleccionada] = useState(null);

  const serviciosFiltrados = servicios.filter((servicio) => {
  const profesional = servicio.profesional;

  const textoBusqueda = busqueda.trim().toLowerCase();

const coincideBusqueda =
  !textoBusqueda ||
  [
    servicio.nombre,
    servicio.descripcion,
    servicio.categoria,
    profesional?.usuario?.nombre,
    profesional?.zona
  ].some((dato) =>
    dato?.toLowerCase().includes(textoBusqueda)
  );

  // Filtro por categoría
  const coincideCategoria =
    !categoria || servicio.categoria === categoria;

  // Filtro por precio máximo
  const coincidePrecio =
    !precioMax || servicio.precio <= Number(precioMax);

  // Filtro por calificación mínima
  const coincideEstrellas =
    !estrellasMin ||
    profesional?.calificacionPromedio >= Number(estrellasMin);

  // Filtro por zona
  const coincideZona =
    !zona ||
    profesional?.zona?.toLowerCase().includes(zona.toLowerCase());

  // Filtro por disponibilidad
  const disponibilidadProfesional =
    profesional?.disponibilidadSemanal || [];

  const coincideDia =
    !dia ||
    disponibilidadProfesional.some((horario) =>
      horario.startsWith(`${dia} -`)
    );

  const coincideFranja =
    !franjaHoraria ||
    disponibilidadProfesional.some((horario) =>
      horario.endsWith(`- ${franjaHoraria}`)
    );

  const coincideDisponibilidad =
    coincideDia && coincideFranja;

 return (
  coincideBusqueda &&
  coincideCategoria &&
  coincidePrecio &&
  coincideEstrellas &&
  coincideZona &&
  coincideDisponibilidad
);
});

useEffect(() => {
  function abrirModal(evento) {
    setSolicitudSeleccionada(evento.detail || {});
    setModalAbierto(true);
  }

  document.addEventListener("huellitas:solicitar-servicio", abrirModal);

  return () => {
    document.removeEventListener("huellitas:solicitar-servicio", abrirModal);
  };
}, []);

useEffect(() => {
  async function cargarCatalogo() {
    try {
      const [datosServicios, datosProfesionales] = await Promise.all([
        serviciosAPI.listar(),
        profesionalesAPI.listar()
      ]);

      const listaServicios = Array.isArray(datosServicios)
        ? datosServicios
        : datosServicios.servicios || datosServicios.data || [];

      const listaProfesionales = Array.isArray(datosProfesionales)
        ? datosProfesionales
        : datosProfesionales.profesionales || datosProfesionales.data || [];

      // Asociamos cada profesional con sus datos completos, incluida su foto.
      const serviciosConProfesionales = listaServicios.map((servicio) => {
        const profesionalCompleto = listaProfesionales.find(
          (profesional) =>
            profesional._id === servicio.profesional?._id
        );

        return {
          ...servicio,
          profesional: profesionalCompleto || servicio.profesional
        };
      });

      setServicios(serviciosConProfesionales);

    } catch (error) {
      setError(error.message);
    } finally {
      setCargando(false);
    }
  }

  cargarCatalogo();
}, []);

  if (cargando) return <p>Cargando profesionales...</p>;

  if (error) return <p>Error: {error}</p>;

  return (
    <><Navbar/>
    <div className="container py-4">
      <h1>Huellitas</h1>
      <p>Encontrá el cuidado ideal para tu mascota.</p>
<div className="mb-4">
  <input
    type="text"
    className="form-control"
    placeholder="¿Qué servicio estás buscando?"
    value={busqueda}
    onChange={(e) => setBusqueda(e.target.value)}
  />
</div>
     <h2>Servicios disponibles</h2>
<div className="card p-3 mb-4">
  <h3>Filtrar servicios</h3>

  <div className="row g-3">

    {/* Categoría */}
    <div className="col-md-4">
      <label className="form-label">Categoría</label>
      <select
        className="form-select"
        value={categoria}
        onChange={(e) => setCategoria(e.target.value)}
      >
        <option value="">Todas</option>
        <option value="paseo">Paseo</option>
        <option value="veterinaria">Veterinaria</option>
        <option value="guarderia">Guardería</option>
      </select>
    </div>

    {/* Precio máximo */}
    <div className="col-md-4">
      <label className="form-label">Precio máximo</label>
      <input
        type="number"
        className="form-control"
        placeholder="Ej: 15000"
        value={precioMax}
        onChange={(e) => setPrecioMax(e.target.value)}
      />
    </div>

    {/* Calificación */}
    <div className="col-md-4">
      <label className="form-label">Calificación mínima</label>
      <select
        className="form-select"
        value={estrellasMin}
        onChange={(e) => setEstrellasMin(e.target.value)}
      >
        <option value="">Todas</option>
        <option value="1">1 estrella</option>
        <option value="2">2 estrellas</option>
        <option value="3">3 estrellas</option>
        <option value="4">4 estrellas</option>
        <option value="5">5 estrellas</option>
      </select>
    </div>

    {/* Zona */}
    <div className="col-md-4">
      <label className="form-label">Zona</label>
      <input
        type="text"
        className="form-control"
        placeholder="Ej: Bermúdez"
        value={zona}
        onChange={(e) => setZona(e.target.value)}
      />
    </div>

    {/* Día */}
    <div className="col-md-4">
      <label className="form-label">Día disponible</label>
      <select
        className="form-select"
        value={dia}
        onChange={(e) => setDia(e.target.value)}
      >
        <option value="">Cualquier día</option>
        <option value="Lunes">Lunes</option>
        <option value="Martes">Martes</option>
        <option value="Miércoles">Miércoles</option>
        <option value="Jueves">Jueves</option>
        <option value="Viernes">Viernes</option>
        <option value="Sábado">Sábado</option>
        <option value="Domingo">Domingo</option>
      </select>
    </div>

    {/* Franja horaria */}
    <div className="col-md-4">
      <label className="form-label">Franja horaria</label>
      <select
        className="form-select"
        value={franjaHoraria}
        onChange={(e) => setFranjaHoraria(e.target.value)}
      >
        <option value="">Cualquier horario</option>
        <option value="Mañana">Mañana</option>
        <option value="Tarde">Tarde</option>
        <option value="Noche">Noche</option>
      </select>
    </div>

  </div>
</div>

      <div className="row g-4">
        {serviciosFiltrados.length === 0 ? (
  <p>No hay servicios disponibles.</p>
        ) : (
        serviciosFiltrados.map((servicio) => (
  <div className="col-md-6 col-lg-4 d-flex" key={servicio._id}>
    
    <TarjetaProfesional
      profesional={servicio.profesional}
      servicios={[servicio]}
    />
  </div>
))
        )}
      </div>
    </div>
    <ModalSolicitud
  abierto={modalAbierto}
  onCerrar={() => setModalAbierto(false)}
  solicitud={solicitudSeleccionada}
/>
   </> 
  );
  
}

export default App;
