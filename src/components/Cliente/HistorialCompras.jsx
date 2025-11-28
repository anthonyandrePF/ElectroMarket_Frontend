import React, { useState, useEffect } from 'react';
import './HistorialCompras.css';
import { clienteService } from '../../services/clienteService';

const HistorialCompras = ({ clienteId }) => {
  const [compras, setCompras] = useState([]);
  const [loading, setLoading] = useState(true);
  const [compraExpandida, setCompraExpandida] = useState(null);
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    if (clienteId) {
      cargarCompras();
    }
  }, [clienteId]);

  const cargarCompras = async () => {
    try {
      setLoading(true);
      const data = await clienteService.obtenerMisCompras(clienteId);
 console.log("JSON recibido:", data);

      if (data.success) {
        // ORDENAR DE LA MÁS RECIENTE A LA MÁS ANTIGUA
        const comprasOrdenadas = (data.compras || []).sort((a, b) => {
          return new Date(b.fecha) - new Date(a.fecha);
        });

        setCompras(comprasOrdenadas);
      } else {
        setMensaje(data.message || 'Error al cargar compras');
      }
    } catch (error) {
      console.error('Error al cargar compras:', error);
      setMensaje(error.error || 'Error de conexión con el servidor');
    } finally {
      setLoading(false);
    }
  };

  const formatearFecha = (fechaISO) => {
    try {
      const fecha = new Date(fechaISO);
      return fecha.toLocaleDateString('es-PE', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return 'Fecha no disponible';
    }
  };

  const toggleDetalles = (idVenta) => {
    setCompraExpandida(compraExpandida === idVenta ? null : idVenta);
  };

  const getEstadoColor = (estado) => {
    const e = estado?.toLowerCase() || 'pendiente';
    if (e.includes('entregado')) return '#4caf50';
    if (e.includes('camino')) return '#2196f3';
    return '#ffc107';
  };

  const getEstadoIcon = (estado) => {
    const e = estado?.toLowerCase() || 'pendiente';
    if (e.includes('entregado')) return '✓';
    if (e.includes('camino')) return '📦';
    return '⏳';
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Cargando historial de compras...</p>
      </div>
    );
  }

  return (
    <div className="historial-compras">
      <div className="historial-header">
        <h1>📋 Mis Compras</h1>
        <p>Revisa el historial de todas tus compras realizadas</p>

        {mensaje && (
          <div className={`mensaje ${mensaje.includes('✅') ? 'success' : 'error'}`}>
            {mensaje}
          </div>
        )}
      </div>

      {compras.length === 0 ? (
        <div className="sin-compras">
          <div className="sin-compras-content">
            <div className="sin-compras-icon">📦</div>
            <h3>Aún no tienes compras</h3>
            <p>Realiza tu primera compra y aparecerá aquí</p>
            <button
              onClick={() => window.location.reload()}
              className="btn-comprar-ahora"
            >
              🛍️ Comprar Ahora
            </button>
          </div>
        </div>
      ) : (
        <div className="compras-lista">
          {compras.map((compra, index) => {
            // Número de orden relativo al cliente:
            // Si hay 4 compras, el índice 0 (más reciente) mostrará 4, luego 3, 2, 1
            const numeroOrdenCliente = compras.length - index;

            return (
              <div key={compra.id_venta} className="compra-card">
                <div className="compra-header">
                  <div className="compra-info">
                    <h3>Orden #{numeroOrdenCliente}</h3>
                    {/* Si quieres mostrar también el id_venta real (global), descomenta la línea siguiente */}
                    {/* <small className="compra-id">ID: {compra.id_venta}</small> */}

                    <p className="compra-fecha">{formatearFecha(compra.fecha)}</p>
                    <span className={`estado ${compra.estado?.toLowerCase() || 'pendiente'}`}>
                      {compra.estado || 'Pendiente'}
                    </span>
                  </div>
                  <div className="compra-total">
                    <span>Total: S/ {compra.total?.toFixed(2)}</span>
                    <button
                      onClick={() => toggleDetalles(compra.id_venta)}
                      className="btn-detalles"
                    >
                      {compraExpandida === compra.id_venta ? '▲' : '▼'} Detalles
                    </button>
                  </div>
                </div>

{compraExpandida === compra.id_venta && (
  <div className="compra-detalles">
    {/* HEADER CON ESTADO Y BOTÓN IMPRIMIR */}
    <div className="compra-detalles-header">
      <button 
        className={`estado-button estado-${compra.estado?.toLowerCase().replace(/\s+/g, '-')}`}
        disabled
      >
        <span className="estado-icon">{getEstadoIcon(compra.estado)}</span>
        <span className="estado-text">{compra.estado}</span>
      </button>
      <button 
        className="btn-imprimir"
        onClick={() => window.print()}
        title="Imprimir esta orden"
      >
        🖨️ Imprimir
      </button>
    </div>

    {/* DATOS DEL CLIENTE */}
    {compra.cliente && (
      <div className="cliente-info-section">
        <h4>👤 Datos del Cliente</h4>
        <div className="cliente-grid">
          <div className="cliente-field">
            <label>Nombre:</label>
            <span>{compra.cliente.nombre} {compra.cliente.apellido}</span>
          </div>
          <div className="cliente-field">
            <label>Correo:</label>
            <span>{compra.cliente.correo}</span>
          </div>
          <div className="cliente-field">
            <label>Teléfono:</label>
            <span>{compra.cliente.telefono}</span>
          </div>
          <div className="cliente-field">
            <label>DNI:</label>
            <span>{compra.cliente.dni}</span>
          </div>
          <div className="cliente-field full-width">
            <label>Dirección:</label>
            <span>{compra.cliente.direccion}</span>
          </div>
        </div>
      </div>
    )}

    <h4>📦 Productos comprados:</h4>
    <div className="detalles-lista">
{(compra.detalles || []).map((detalle, idx) => {

  console.log("DETALLE RECIBIDO:", detalle);

  // Leer los datos tal como VIENEN del backend
  const nombre = detalle.nombre || "Producto eliminado";
  const precio = Number(detalle.precio_unitario) || 0;
  const cantidad = Number(detalle.cantidad) || 0;
  const subtotal = Number(detalle.subtotal) || (precio * cantidad);
  const imagenUrl = detalle.imagen_url || 'https://via.placeholder.com/300x200/667eea/white?text=Imagen+No+Disponible';

  return (
    <div key={idx} className="detalle-item">
      <div className="detalle-imagen">
        <img 
          src={imagenUrl}
          alt={nombre}
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/300x200/667eea/white?text=Imagen+No+Disponible';
          }}
        />
      </div>
      <div className="detalle-info">
        <span className="detalle-nombre">{nombre}</span>
        <span className="detalle-cantidad">Cantidad: {cantidad}</span>
        <span className="detalle-precio-unitario">S/ {precio.toFixed(2)} c/u</span>
      </div>
      <div className="detalle-precio">
        S/ {subtotal.toFixed(2)}
      </div>
    </div>
  );
})}

    </div>

    <div className="detalle-total">
      <strong>Total de la orden: S/ {Number(compra.total).toFixed(2)}</strong>
    </div>
  </div>
)}



              </div>
            );
          })}
        </div>
      )}

      <div className="historial-stats">
        <div className="stat-card">
          <div className="stat-icon">📦</div>
          <div className="stat-info">
            <span className="stat-number">{compras.length}</span>
            <span className="stat-label">Compras totales</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <div className="stat-info">
            <span className="stat-number">
              S/ {compras.reduce((total, compra) => total + (Number(compra.total) || 0), 0).toFixed(2)}
            </span>
            <span className="stat-label">Total gastado</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🛍️</div>
          <div className="stat-info">
            <span className="stat-number">
              {compras.reduce((total, compra) => {
                const cantidadProductos = (compra.detalles || []).reduce((sum, detalle) => {
                  return sum + (Number(detalle.cantidad) || 0);
                }, 0);
                return total + cantidadProductos;
              }, 0)}
            </span>
            <span className="stat-label">Productos comprados</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HistorialCompras;
