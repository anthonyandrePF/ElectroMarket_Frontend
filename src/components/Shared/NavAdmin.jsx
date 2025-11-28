import React from 'react';
import './NavAdmin.css';

const NavAdmin = ({ vistaActual, onVistaChange }) => {
  const menuItems = [
    { key: "inicio", label: "🏠 Inicio" },
    { key: "dashboard", label: "📊 Dashboard" },
    { key: "productos", label: "📦 Productos" },
    { key: "clientes", label: "👥 Clientes" },
    { key: "proveedores", label: "🚚 Proveedores" },
    { key: "ventas", label: "💰 Ventas" },
    { key: "usuarios", label: "👨‍💼 Usuarios" },
  ];

  return (
    <nav className="shared-nav-admin">
      <div className="shared-nav-admin-container">
        {menuItems.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => onVistaChange(key)}
            className={`shared-nav-admin-btn ${vistaActual === key ? "active" : ""}`}
          >
            {label}
          </button>
        ))}
      </div>
    </nav>
  );
};

export default NavAdmin;

