import React from 'react';
import './Nav.css';

const Nav = ({ vistaActual, onVistaChange, cantidadCarrito }) => {
  return (
    <nav className="shared-nav">
      <button 
        className={`shared-nav-btn ${vistaActual === 'catalogo' ? 'active' : ''}`}
        onClick={() => onVistaChange('catalogo')}
      >
        🏪 Catálogo
      </button>

      <button 
        className={`shared-nav-btn ${vistaActual === 'carrito' ? 'active' : ''}`}
        onClick={() => onVistaChange('carrito')}
      >
        🛒 Carrito
        {cantidadCarrito > 0 && (
          <span className="shared-badge-carrito">{cantidadCarrito}</span>
        )}
      </button>

      <button 
        className={`shared-nav-btn ${vistaActual === 'historial' ? 'active' : ''}`}
        onClick={() => onVistaChange('historial')}
      >
        📋 Mis Compras
      </button>
    </nav>
  );
};

export default Nav;

