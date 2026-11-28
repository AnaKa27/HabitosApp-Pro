"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "@/components/ui/Icons";
import { RESOURCE_LIST } from "@/lib/resources";

const NAV = [
  { href: "/", label: "Área de trabajo", icon: "home" },
  ...RESOURCE_LIST.map((r) => ({ href: r.path, label: r.plural, icon: r.icon })),
];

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

function NavLinks({ pathname }) {
  return (
    <nav aria-label="Navegación principal" className="nav">
      <p className="nav__heading">Menú</p>
      {NAV.map((item, i) => {
        const active = isActive(pathname, item.href);
        return (
          <div key={item.href}>
            {i === 1 && <p className="nav__heading nav__heading--spaced">Módulos</p>}
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`nav__link${active ? " nav__link--active" : ""}`}
            >
              <Icon name={item.icon} />
              {item.label}
            </Link>
          </div>
        );
      })}
    </nav>
  );
}

// Menú lateral fijo en pantallas grandes y barra superior con menú desplegable en móviles.
export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <>
      {/* Escritorio */}
      <aside className="sidebar">
        <div className="sidebar__brand"><Brand /></div>
        <NavLinks pathname={pathname} />
        <p className="sidebar__footer">HabitosApp Pro · Tarea 3</p>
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
          <NavLinks pathname={pathname} />
        </div>
      )}
    </>
  );
}
