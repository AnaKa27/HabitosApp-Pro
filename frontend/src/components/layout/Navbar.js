"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "@/components/ui/Icons";
import { RESOURCES } from "@/lib/resources";
import { useAuth } from "@/context/AuthContext";
import { puede } from "@/lib/permisos";

const ETIQUETA_ROL = {
  administrador: "Administrador",
  nutricionista: "Nutricionista",
  entrenador: "Entrenador",
  usuario: "Usuario",
};

// Catálogos que existen en el sistema (cada uno pertenece a un rol).
const CATALOGOS = ["categorias-habito", "habitos", "alimentos", "ejercicios"].map((key) => ({
  recurso: key,
  href: RESOURCES[key].path,
  label: RESOURCES[key].plural,
  icon: RESOURCES[key].icon,
}));
const USUARIOS = { recurso: "usuarios", href: "/usuarios", label: "Usuarios", icon: "users" };
const MIS_REGISTROS = { recurso: "registros-habito", href: "/mis-registros", label: "Mis registros", icon: "clipboard" };

// Arma el menú según el rol:
//  - "propios": lo que el rol administra (su funcionalidad exclusiva y, para el
//    administrador, también la gestión de usuarios).
//  - "consulta": los catálogos de otros roles, que solo puede consultar.
function construirMenu(rol) {
  const propios = CATALOGOS.filter((i) => puede(rol, i.recurso, "escribir"));
  if (puede(rol, "usuarios", "leer")) propios.push(USUARIOS);
  if (puede(rol, "registros-habito", "leer")) propios.push(MIS_REGISTROS);
  const consulta = CATALOGOS.filter((i) => !puede(rol, i.recurso, "escribir"));
  return { propios, consulta };
}

function isActive(pathname, href) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

function Brand() {
  return (
    <Link href="/" className="brand">
      <span className="brand__logo">
        <Icon name="habit" />
      </span>
      <span className="brand__text">
        <span className="brand__name">HabitosApp</span>
        <span className="brand__sub">Pro</span>
      </span>
    </Link>
  );
}

function NavItem({ item, pathname }) {
  const active = isActive(pathname, item.href);
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={`nav__link${active ? " nav__link--active" : ""}`}
    >
      <Icon name={item.icon} />
      {item.label}
    </Link>
  );
}

function NavLinks({ pathname, menu }) {
  return (
    <nav aria-label="Navegación principal" className="nav">
      <p className="nav__heading">Menú</p>
      <NavItem item={{ href: "/", label: "Área de trabajo", icon: "home" }} pathname={pathname} />

      {menu.propios.length > 0 && (
        <>
          <p className="nav__heading nav__heading--spaced">Mi trabajo</p>
          {menu.propios.map((item) => (
            <NavItem key={item.href} item={item} pathname={pathname} />
          ))}
        </>
      )}

      {menu.consulta.length > 0 && (
        <>
          <p className="nav__heading nav__heading--spaced">Solo consulta</p>
          {menu.consulta.map((item) => (
            <NavItem key={item.href} item={item} pathname={pathname} />
          ))}
        </>
      )}
    </nav>
  );
}

// Datos del usuario autenticado y botón para cerrar sesión.
function UserBox({ usuario, onLogout }) {
  return (
    <div className="sidebar__user">
      <p className="user-box__name">{usuario.nombre}</p>
      <p className="user-box__email">{usuario.email}</p>
      <span className="user-box__rol">{ETIQUETA_ROL[usuario.rol] || usuario.rol}</span>
      <button type="button" onClick={onLogout} className="user-box__logout">
        <Icon name="logout" size={16} /> Cerrar sesión
      </button>
    </div>
  );
}

// Menú lateral fijo en pantallas grandes y barra superior con menú desplegable en móviles.
// El contenido del menú depende del rol del usuario autenticado.
export default function Navbar() {
  const pathname = usePathname();
  const { usuario, logout } = useAuth();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  if (!usuario) return null;
  const menu = construirMenu(usuario.rol);

  return (
    <>
      {/* Escritorio */}
      <aside className="sidebar">
        <div className="sidebar__brand"><Brand /></div>
        <NavLinks pathname={pathname} menu={menu} />
        <UserBox usuario={usuario} onLogout={logout} />
        <p className="sidebar__footer">HabitosApp Pro · Tarea 4</p>
      </aside>

      {/* Móvil */}
      <header className="topbar">
        <Brand />
        <button onClick={() => setOpen((v) => !v)} aria-label={open ? "Cerrar menú" : "Abrir menú"} aria-expanded={open}
          className="topbar__toggle">
          <Icon name={open ? "close" : "menu"} />
        </button>
      </header>
      {open && (
        <div className="mobile-menu">
          <NavLinks pathname={pathname} menu={menu} />
          <UserBox usuario={usuario} onLogout={logout} />
        </div>
      )}
    </>
  );
}
