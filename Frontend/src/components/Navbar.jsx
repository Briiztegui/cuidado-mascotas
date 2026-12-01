
import { useState } from "react";
import { STORAGE_KEYS } from "../config";

function Navbar() {
  const [usuario] = useState(() => {
    try {
      const guardado = localStorage.getItem(STORAGE_KEYS.USUARIO);
      return guardado ? JSON.parse(guardado) : null;
    } catch {
      return null;
    }
  });

//   if (!usuario) return null;
if (!usuario) {
  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary">
      <div className="container">
        <a className="navbar-brand fw-bold d-flex align-items-center gap-2" href="#">
  <img
    src="/imagenes/logo.svg"
    alt="Logo Huellitas"
    className="navbar-logo"
  />
  Huellitas
</a>
      </div>
    </nav>
  );
}
  const esOferente = usuario.rol === "oferente";

  const panel = esOferente
    ? "html/panel-oferente.html"
    : "html/explorar-cliente.html";

  const menus = esOferente
    ? [
        { texto: "Mi panel", href: panel },
        { texto: "Mi perfil", href: "html/perfil-oferente.html" }
      ]
    : [
        { texto: "Explorar", href: panel },
        { texto: "Mis solicitudes", href: "html/mis-solicitudes.html" }
      ];

  return (
    <nav className={`navbar navbar-expand-lg navbar-dark ${esOferente ? "bg-success" : "bg-primary"}`}>
      <div className="container">
        <a className="navbar-brand fw-bold" href={panel}>
          Huellitas
        </a>

        <div className="navbar-nav me-auto">
          {menus.map((item) => (
            <a className="nav-link" href={item.href} key={item.texto}>
              {item.texto}
            </a>
          ))}
        </div>

        <span className="navbar-text me-3">
          Hola, {usuario.nombre || ""} ({usuario.rol})
        </span>

        <button className="btn btn-outline-light btn-sm">
          Cerrar sesión
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
