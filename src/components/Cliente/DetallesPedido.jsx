import React from 'react';
import './DetallesPedido.css';

const DetallesPedido = ({ venta, datoPago, onVolver }) => {
  if (!venta) {
    return (
      <div className="detalles-pedido">
        <p>Cargando detalles del pedido...</p>
      </div>
    );
  }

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

  const cliente = venta.cliente || {};
  const detalles = venta.detalles || [];
  const estado = venta.estado || 'Pendiente';
  const total = venta.total || 0;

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

  return (
    <div className="detalles-pedido">
      {/* HEADER CON ESTADO PROMINENTE */}
      <div className="detalles-header-main">
        <div className="header-left">
          <h2>📦 Order #{venta.id_venta}</h2>
          <p className="fecha-pedido">{formatearFecha(venta.fecha)}</p>
        </div>
        <div className="header-right">
          <div className="total-section">
            <span className="total-label">Total:</span>
            <span className="total-amount">S/ {total.toFixed(2)}</span>
          </div>
          <button 
            className={`estado-button estado-${estado?.toLowerCase().replace(/\s+/g, '-')}`}
            disabled
          >
            <span className="estado-icon">{getEstadoIcon(estado)}</span>
            <span className="estado-text">{estado}</span>
          </button>
        </div>
        <button className="btn-volver" onClick={onVolver}>
          ← Volver
        </button>
      </div>

      {/* DETALLES DEL CLIENTE */}
      <div className="seccion">
        <h3>👤 Detalles del Cliente</h3>
        <div className="cliente-info">
          <div className="cliente-item">
            <span className="label">Nombre:</span>
            <span className="value">
              {cliente.nombre} {cliente.apellido}
            </span>
          </div>
          <div className="cliente-item">
            <span className="label">Correo:</span>
            <span className="value">{cliente.correo}</span>
          </div>
          <div className="cliente-item">
            <span className="label">Teléfono:</span>
            <span className="value">{cliente.telefono}</span>
          </div>
          <div className="cliente-item">
            <span className="label">DNI:</span>
            <span className="value">{cliente.dni}</span>
          </div>
          <div className="cliente-item full-width">
            <span className="label">Dirección:</span>
            <span className="value">{cliente.direccion}</span>
          </div>
        </div>
      </div>

      {/* DETALLES DE PAGO */}
      <div className="seccion">
        <h3>💳 Detalles del Pago</h3>
        <div className="pago-info">
          <div className="pago-item">
            <span className="label">Método de Pago:</span>
            <span className="value">{datoPago?.banco || 'Tarjeta de Crédito'}</span>
          </div>
          <div className="pago-item">
            <span className="label">Correo de Confirmación:</span>
            <span className="value">{datoPago?.email || cliente.correo}</span>
          </div>
          <div className="pago-item">
            <span className="label">Estado de Pago:</span>
            <span className="value estado-pago">✓ Pagado</span>
          </div>
        </div>
      </div>

      {/* TIMELINE DEL ESTADO */}
      <div className="seccion">
        <h3>📍 Estado del Envío</h3>
        <div className="timeline">
          <div className={`timeline-item ${['pendiente', 'en camino', 'entregado'].includes(estado?.toLowerCase()) ? 'active' : ''}`}>
            <div className="timeline-marker">
              <span>✓</span>
            </div>
            <div className="timeline-content">
              <h4>Pedido Realizado</h4>
              <p>{formatearFecha(venta.fecha)}</p>
            </div>
          </div>

          <div className={`timeline-item ${['en camino', 'entregado'].includes(estado?.toLowerCase()) ? 'active' : ''}`}>
            <div className="timeline-marker">
              <span>📦</span>
            </div>
            <div className="timeline-content">
              <h4>En Camino</h4>
              <p>Pendiente</p>
            </div>
          </div>

          <div className={`timeline-item ${estado?.toLowerCase().includes('entregado') ? 'active' : ''}`}>
            <div className="timeline-marker">
              <span>✓</span>
            </div>
            <div className="timeline-content">
              <h4>Entregado</h4>
              <p>Pendiente</p>
            </div>
          </div>
        </div>
      </div>

      {/* PRODUCTOS */}
      <div className="seccion">
        <h3>📦 Productos Comprados</h3>
        <div className="productos-tabla">
          <div className="tabla-header">
            <div className="col-imagen">Imagen</div>
            <div className="col-producto">Producto</div>
            <div className="col-cantidad">Cantidad</div>
            <div className="col-precio">Precio Unitario</div>
            <div className="col-subtotal">Subtotal</div>
          </div>

          {detalles.map((detalle, idx) => (
            <div key={idx} className="tabla-row">
              <div className="col-imagen">
                <img
                  src={detalle.imagen_url}
                  alt={detalle.nombre}
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/80x80/667eea/white?text=Imagen';
                  }}
                />
              </div>
              <div className="col-producto">{detalle.nombre}</div>
              <div className="col-cantidad">{detalle.cantidad}</div>
              <div className="col-precio">S/ {Number(detalle.precio_unitario).toFixed(2)}</div>
              <div className="col-subtotal">S/ {Number(detalle.subtotal).toFixed(2)}</div>
            </div>
          ))}

          <div className="tabla-total">
            <span>TOTAL:</span>
            <span className="total-amount">S/ {total.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* NOTA */}
      <div className="seccion nota-seccion">
        <h3>📝 Nota</h3>
        <p className="nota-text">
          Se ha enviado un recibo de compra a tu correo electrónico{' '}
          <strong>{datoPago?.email || cliente.correo}</strong>. Guarda este número de
          pedido <strong>#{venta.id_venta}</strong> para tus registros.
        </p>
      </div>

      {/* BOTONES */}
      <div className="detalles-acciones">
        <button className="btn-volver-principal" onClick={onVolver}>
          Volver al Historial
        </button>
        <button className="btn-descargar" onClick={() => window.print()}>
          🖨️ Descargar/Imprimir
        </button>
      </div>
    </div>
  );
};

export default DetallesPedido;
