import React, { useState, useEffect } from 'react';
import './CarritoCompras.css';
import { carritoService, clienteService } from '../../services/clienteService';



// -----------------------------------------------------
// COMPONENTE MODAL DE PAGO
// -----------------------------------------------------

const ModalPago = ({ visible, onClose, onConfirm, onDatoPagoGuardado, cliente }) => {

  const [form, setForm] = useState({
    nombre: "",
    apellido: "",
    dni: "",
    email: "",
    direccion: "",
    banco: "",
    tarjeta: "",
    expiracion: "",
    cvv: ""
  });

  const [errores, setErrores] = useState({});
  const [exito, setExito] = useState(false);

  // Prellenar datos del cliente cuando el modal se abre o el cliente cambia
  useEffect(() => {
    if (visible && cliente) {
      setForm(prev => ({
        ...prev,
        nombre: cliente.nombre || "",
        apellido: cliente.apellido || "",
        dni: cliente.dni || "",
        direccion: cliente.direccion || "",
        email: cliente.correo || ""
      }));
    }
  }, [visible, cliente]);

  // ----------------------------- VALIDACIONES -----------------------------
  const validar = () => {
    let e = {};

    // Los datos del cliente ya vienen validados, solo validamos los campos de pago
    if (!form.banco) e.banco = "Seleccione un banco";

    if (form.tarjeta.replace(/\s/g, "").length !== 16)
      e.tarjeta = "La tarjeta debe tener 16 números";

    // Validar expiración: MM/AA formato y validar mes y año
    if (!/^\d{2}\/\d{2}$/.test(form.expiracion)) {
      e.expiracion = "Formato inválido (MM/AA)";
    } else {
      const [mes, año] = form.expiracion.split("/");
      const mesNum = parseInt(mes, 10);
      const añoNum = parseInt(año, 10);
      
      // Mes debe estar entre 01 y 12
      if (mesNum < 1 || mesNum > 12) {
        e.expiracion = "Mes inválido (debe ser 01-12)";
      } 
      // Año debe ser >= 2025 (asumimos 20XX)
      else if (añoNum < 25) {
        e.expiracion = "Año inválido (debe ser 2025 o posterior)";
      }
    }

    if (!/^\d{3}$/.test(form.cvv))
      e.cvv = "El CVV debe tener 3 dígitos";

    setErrores(e);
    return Object.keys(e).length === 0;
  };

  // ----------------------------- CONFIRMAR -----------------------------
const manejarConfirmar = () => {
  if (validar()) {
    setExito(true); // Mostrar ventana moderna de éxito
    // NO cerramos automáticamente
  }
};

  // ----------------------------- FORMATEOS -----------------------------
  const manejarTarjeta = (value) => {
    let limpio = value.replace(/\D/g, "").slice(0, 16);
    let formateado = limpio.replace(/(.{4})/g, "$1 ").trim();
    setForm({ ...form, tarjeta: formateado });
  };

  const manejarExpiracion = (value) => {
    let limpio = value.replace(/\D/g, "").slice(0, 4);
    if (limpio.length >= 3) limpio = limpio.slice(0, 2) + "/" + limpio.slice(2);
    setForm({ ...form, expiracion: limpio });
  };

  if (!visible) return null;

  return (
    <>
      {/* Modal principal */}
      <div className="modal-pago-overlay">
        <div className="modal-pago">
          <h2>💳 Información de Pago</h2>

          <div className="modal-body">
            <label>Nombre</label>
            <input 
              type="text" 
              placeholder="Juan"
              value={form.nombre}
              readOnly
              disabled
              className="input-disabled"
            />

            <label>Apellido</label>
            <input 
              type="text" 
              placeholder="Pérez"
              value={form.apellido}
              readOnly
              disabled
              className="input-disabled"
            />

            <label>DNI</label>
            <input 
              type="text" 
              maxLength="8" 
              placeholder="12345678"
              value={form.dni}
              readOnly
              disabled
              className="input-disabled"
            />

            <label>Correo</label>
            <input 
              type="email" 
              placeholder="ejemplo@correo.com"
              value={form.email}
              readOnly
              disabled
              className="input-disabled"
            />

            <label>Dirección</label>
            <input 
              type="text"
              placeholder="Dirección"
              value={form.direccion}
              readOnly
              disabled
              className="input-disabled"
            />

            <label>Banco</label>
            <select
              value={form.banco}
              onChange={(e) => setForm({ ...form, banco: e.target.value })}
            >
              <option value="">Seleccione</option>
              <option value="BCP">BCP</option>
              <option value="Interbank">Interbank</option>
              <option value="BBVA">BBVA</option>
              <option value="Scotiabank">Scotiabank</option>
            </select>
            {errores.banco && <p className="error">{errores.banco}</p>}

            <label>Número de Tarjeta</label>
            <input type="text" maxLength="19" placeholder="XXXX XXXX XXXX XXXX"
              value={form.tarjeta}
              onChange={(e) => manejarTarjeta(e.target.value)}
            />
            {errores.tarjeta && <p className="error">{errores.tarjeta}</p>}

            <label>Expiración (MM/AA)</label>
            <input type="text" placeholder="MM/AA" maxLength="5"
              value={form.expiracion}
              onChange={(e) => manejarExpiracion(e.target.value)}
            />
            {errores.expiracion && <p className="error">{errores.expiracion}</p>}

            <label>CVV</label>
            <input type="password" maxLength="3" placeholder="XXX"
              value={form.cvv}
              onChange={(e) => setForm({ ...form, cvv: e.target.value })}
            />
            {errores.cvv && <p className="error">{errores.cvv}</p>}
          </div>

          <div className="modal-footer">
            <button className="btn-cerrar" onClick={onClose}>Cancelar</button>
            <button className="btn-confirmar" onClick={manejarConfirmar}>
              Confirmar Pago
            </button>
          </div>
        </div>
      </div>

      {/* Ventana moderna de éxito */}
{exito && (
  <div className="exito-overlay">
    <div className="exito-modal">
      <h3>🎉 ¡Compra realizada correctamente!</h3>
      <p>Se envió un recibo al correo electrónico:</p>

      <p className="correo-exito">
        <strong>{form.email}</strong>
      </p>

 <button
  className="btn-exito"
  onClick={() => {
    // 🔥 GUARDAR DATOS DE PAGO ANTES DE CERRAR
    const datoPago = {
      nombre: form.nombre,
      apellido: form.apellido,
      dni: form.dni,
      direccion: form.direccion,
      email: form.email,
      banco: form.banco,
      tarjeta: form.tarjeta
    };

    // Pasar datos de pago al componente padre
    onDatoPagoGuardado(datoPago);

    setExito(false);       // Cierra ventana de éxito inmediatamente
    onClose();             // Cierra modal de pago inmediatamente
    
    setTimeout(() => {
      onConfirm();         // Realizar compra DESPUÉS de cerrar modales
    }, 100);
  }}
>
  Aceptar
</button>


    </div>
  </div>
)}

    </>
  );
};


// -----------------------------------------------------
// COMPONENTE PRINCIPAL CARRITO
// -----------------------------------------------------
const CarritoCompras = ({ cliente, onCompraExitosa, irACatalogo, onCarritoActualizado }) => {


  const [carrito, setCarrito] = useState([]);
  const [loading, setLoading] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [mostrarModalPago, setMostrarModalPago] = useState(false);
  const [datoPagoGuardado, setDatoPagoGuardado] = useState(null);

  useEffect(() => {
    actualizarCarrito();
  }, []);

const actualizarCarrito = () => {
  const nuevo = carritoService.obtenerCarrito();
  setCarrito(nuevo);

  // 🔥 Notificar a VistaCliente que cambió el carrito
  if (onCarritoActualizado) {
    onCarritoActualizado(carritoService.obtenerCantidadTotal());
  }
};


  const actualizarCantidad = (productoId, nuevaCantidad) => {
    try {
      if (nuevaCantidad < 1) return;

      const producto = carrito.find(item => item.id_producto === productoId);
      if (producto && nuevaCantidad > producto.stock) {
        setMensaje(`❌ No hay suficiente stock. Máximo disponible: ${producto.stock}`);
        return;
      }

      carritoService.actualizarCantidad(productoId, nuevaCantidad);
      actualizarCarrito();
      setMensaje('');
    } catch (error) {
      setMensaje(`❌ ${error.message}`);
    }
  };

  const eliminarProducto = (productoId) => {
    carritoService.eliminarDelCarrito(productoId);
    actualizarCarrito();
    setMensaje('✅ Producto eliminado del carrito');
    setTimeout(() => setMensaje(''), 3000);
  };

  const realizarCompra = async () => {
    if (!cliente) {
      setMensaje('❌ Debes iniciar sesión para realizar una compra');
      return;
    }

    if (carrito.length === 0) {
      setMensaje('❌ El carrito está vacío');
      return;
    }

    for (const item of carrito) {
      if (item.cantidad > item.stock) {
        setMensaje(`❌ No hay suficiente stock de ${item.nombre}. Máximo: ${item.stock}`);
        return;
      }
    }

    setLoading(true);
    setMensaje('');

    try {
      const ventaData = {
        idCliente: cliente.id_cliente,
        detalles: carrito.map(item => ({
          idProducto: item.id_producto,
          cantidad: item.cantidad,
          precioUnitario: item.precio
        }))
      };

      const resultado = await clienteService.realizarCompra(ventaData);

 if (resultado.success) {
  carritoService.limpiarCarrito();
  setMensaje('✅ ¡Compra realizada exitosamente!');

  // 🔥 PASAR DATOS DE PAGO AL COMPONENTE DETALLES
  const ventaConPago = {
    ...resultado.venta,
    datoPago: datoPagoGuardado
  };

  setTimeout(() => {
    onCompraExitosa(ventaConPago);
  }, 500);
} else {
  setMensaje(resultado.message || '❌ Error al procesar la compra');
}


    } catch (error) {
      setMensaje(error.error || '❌ Error al procesar la compra');
    } finally {
      setLoading(false);
    }
  };


  const total = carritoService.obtenerTotal();
  const cantidadTotal = carritoService.obtenerCantidadTotal();

  return (
    <div className="carrito-compras">

      {/* Modal de Pago */}
      <ModalPago
        visible={mostrarModalPago}
        onClose={() => setMostrarModalPago(false)}
        onDatoPagoGuardado={setDatoPagoGuardado}
        cliente={cliente}
        onConfirm={() => {
          setMostrarModalPago(false);
          realizarCompra();
        }}
      />

      {/* HEADER */}
      <div className="carrito-header">
        <h1>🛒 Mi Carrito</h1>
        <div className="carrito-resumen">
          <span>{cantidadTotal} producto{cantidadTotal !== 1 ? 's' : ''}</span>
          <span className="total">Total: S/ {total.toFixed(2)}</span>
        </div>
      </div>

      {mensaje && (
        <div className={`mensaje ${mensaje.includes('✅') ? 'success' : 'error'}`}>
          {mensaje}
        </div>
      )}

      {/* CARRITO VACÍO - ALERTA PROMINENTE */}
      {carrito.length === 0 && (
        <div className="carrito-vacio-alerta">
          <div className="alerta-icon">📭</div>
          <h2>Tu carrito está vacío</h2>
          <p>No hay productos agregados. ¡Agrega productos para realizar tu compra!</p>
          <button 
            className="btn-volver-catalogo"
            onClick={irACatalogo}
          >
            🏪 Ir al Catálogo
          </button>
        </div>
      )}

      {/* ITEMS */}
      <div className={`carrito-items ${carrito.length === 0 ? 'oculto' : ''}`}>
        {carrito.map(item => (
          <div key={item.id_producto} className="carrito-item">

            <div className="item-imagen">
              <img
                src={item.imagen_url}
                alt={item.nombre}
                onError={(e) => {
                  e.target.src = 'https://via.placeholder.com/80x80/667eea/white?text=Imagen';
                }}
              />
            </div>

            <div className="item-info">
              <h4>{item.nombre}</h4>
              <p className="item-categoria">{item.categoria}</p>
              <p className="item-precio">S/ {item.precio?.toFixed(2)} c/u</p>
              <p className="item-stock">Stock disponible: {item.stock}</p>
            </div>

            <div className="item-cantidad">
              <button
                onClick={() => actualizarCantidad(item.id_producto, item.cantidad - 1)}
                disabled={item.cantidad <= 1}
                className="btn-cantidad"
              >
                -
              </button>

              <span className="cantidad-numero">{item.cantidad}</span>

              <button
                onClick={() => actualizarCantidad(item.id_producto, item.cantidad + 1)}
                disabled={item.cantidad >= item.stock}
                className="btn-cantidad"
              >
                +
              </button>
            </div>

            <div className="item-subtotal">
              <strong>S/ {(item.precio * item.cantidad).toFixed(2)}</strong>
            </div>

            <button
              className="btn-eliminar"
              onClick={() => eliminarProducto(item.id_producto)}
              title="Eliminar del carrito"
            >
              🗑️
            </button>

          </div>
        ))}
      </div>

      {/* RESUMEN */}
      <div className={`carrito-total ${carrito.length === 0 ? 'oculto' : ''}`}>
        <div className="total-detalle">
          <div className="total-linea">
            <span>Subtotal:</span>
            <span>S/ {total.toFixed(2)}</span>
          </div>
          <div className="total-linea">
            <span>Envío:</span>
            <span>Gratis</span>
          </div>
          <div className="total-linea total-final">
            <span>Total:</span>
            <span>S/ {total.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* BOTONES */}
      <div className={`carrito-acciones ${carrito.length === 0 ? 'oculto' : ''}`}>

        <button
          className="btn-comprar"
          onClick={() => {
            if (carrito.length === 0) {
              setMensaje('❌ Debes añadir productos al carrito');
              return;
            }
            setMostrarModalPago(true);
          }}
          disabled={loading || !cliente}
        >
          💰 Realizar Compra
        </button>

        <button
          className="btn-limpiar"
          onClick={() => {
            carritoService.limpiarCarrito();
            actualizarCarrito();
            setMensaje('✅ Carrito limpiado');
          }}
        >
          🗑️ Limpiar Carrito
        </button>

        <button
          className="btn-seguir-comprando"
          onClick={irACatalogo}
        >
          🏪 Seguir Comprando
        </button>

      </div>

      {!cliente && (
        <div className="carrito-alerta">
          <div className="alerta-content">
            <span>⚠️</span>
            <div>
              <strong>Debes iniciar sesión para realizar una compra</strong>
              <p>Inicia sesión con tu cuenta de cliente para finalizar tu pedido</p>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default CarritoCompras;
