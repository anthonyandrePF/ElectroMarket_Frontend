import React, { useState, useEffect } from 'react';
import './VistaCliente.css';
import CatalogoProductos from './CatalogoProductos';
import CarritoCompras from './CarritoCompras';
import HistorialCompras from './HistorialCompras';
import DetallesPedido from './DetallesPedido';
import Footer from '../Shared/Footer';
import { carritoService } from '../../services/clienteService';  // ⬅ IMPORT NECESARIO
import clienteApi from '../../services/clienteApi';
import AccountModal from './AccountModal';



const VistaCliente = ({ cliente, onLogout, vistaActual, onVistaChange, onCarritoActualizado, nav }) => {

  const [clienteLocal, setClienteLocal] = useState(cliente);
  const [perfilOpen, setPerfilOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [ventaActual, setVentaActual] = useState(null);

  // Actualiza la cantidad del carrito cada vez que cambias de vista
  useEffect(() => {
    if (onCarritoActualizado) {
      onCarritoActualizado();
    }
  }, [vistaActual, onCarritoActualizado]);

  useEffect(() => {
    setClienteLocal(cliente);
  }, [cliente]);

  // Si el cliente no tiene ciertos campos (ej. dni) o cuando el componente arranca,
  // traer la versión más reciente desde el backend para evitar depender únicamente
  // de lo que haya en localStorage o en la prop inicial.
  useEffect(() => {
    const fetchClienteInicial = async () => {
      const id = clienteLocal?.id_cliente ?? clienteLocal?.idCliente ?? clienteLocal?.id;
      if (!id) return;
      try {
        // eslint-disable-next-line no-console
        console.log('[VistaCliente] Fetch cliente inicial desde backend id=', id);
        const resp = await clienteApi.get(`/${id}`);
        if (resp?.data) {
          setClienteLocal(resp.data);
        }
      } catch (e) {
        // eslint-disable-next-line no-console
        console.warn('[VistaCliente] no se pudo obtener cliente inicial:', e);
      }
    };

    // Solo intentar si no tenemos dni (caso típico cuando localStorage está incompleto)
    if (!clienteLocal?.dni) {
      fetchClienteInicial();
    }
    // También ejecutar en montaje si clienteLocal viene vacío
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Cada vez que se abre el modal de perfil, obtener datos frescos del backend
  useEffect(() => {
    const fetchCuandoAbre = async () => {
      if (!modalOpen) return;
      const id = clienteLocal?.id_cliente ?? clienteLocal?.idCliente ?? clienteLocal?.id;
      if (!id) return;
      try {
        // eslint-disable-next-line no-console
        console.log('[VistaCliente] Modal abierto — obteniendo datos frescos para id=', id);
        const resp = await clienteApi.get(`/${id}`);
        if (resp?.data) {
          setClienteLocal(resp.data);
        }
      } catch (e) {
        // eslint-disable-next-line no-console
        console.warn('[VistaCliente] error al obtener cliente al abrir modal:', e);
      }
    };
    fetchCuandoAbre();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modalOpen]);

  const renderVista = () => {
    switch (vistaActual) {
      case 'catalogo':
  return (
    <CatalogoProductos 
      onCarritoActualizado={onCarritoActualizado}
    />
  );

      case 'carrito':
        return (
  <CarritoCompras
    cliente={cliente}
    onCompraExitosa={(venta) => {
      setVentaActual(venta);
      onVistaChange('historial');  // ✅ Ahora va a Mis Compras
    }}
    irACatalogo={() => onVistaChange('catalogo')}
    onCarritoActualizado={onCarritoActualizado}   // 🔥 Agregado
  />
);

      
      case 'historial':
        // Usar clienteLocal que se actualiza después de guardar cambios
        const clienteId = clienteLocal?.id_cliente ?? clienteLocal?.idCliente ?? cliente?.id_cliente ?? cliente?.idCliente;
        return <HistorialCompras clienteId={clienteId} />;

      case 'detallesPedido':
        return (
          <DetallesPedido 
            venta={ventaActual} 
            datoPago={ventaActual?.datoPago}
            onVolver={() => onVistaChange('historial')}
          />
        );

      default:
        return <CatalogoProductos />;
    }
  };

  return (
    <div className="vista-cliente">
      <header className="cliente-header">
        <div className="cliente-header-content">
          <div className="cliente-brand">
            <h1>🏪 ElectroMarket</h1>
            <p>Tu tienda de electrónica de confianza</p>
          </div>
              <div className="cliente-info">
                <span className="cliente-saludo">👋 Hola, {clienteLocal?.nombre}</span>
                <div className="perfil-dropdown">
                  <button className="perfil-btn" onClick={() => setPerfilOpen((v) => !v)}>
                    👤 Perfil ▾
                  </button>

                  {perfilOpen && (
                    <div className="perfil-menu">
                      <button
                        className="perfil-item"
                        onClick={() => { setModalOpen(true); setPerfilOpen(false); }}
                      >
                        ⚙️ Configurar cuenta
                      </button>

                      <button
                        className="perfil-item perfil-logout"
                        onClick={() => { setPerfilOpen(false); onLogout && onLogout(); }}
                      >
                        🔓 Cerrar sesión
                      </button>
                    </div>
                  )}
                </div>
              </div>
        </div>
        {nav}
      </header>

      <main className="cliente-main">
        {renderVista()}
        <AccountModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          cliente={clienteLocal}
          onSave={async (updated) => {
            try {
              // Llamada al backend para actualizar datos del cliente
              // Soportar varias formas de nombrar el id (id_cliente, idCliente, id)
              const id = clienteLocal?.id_cliente ?? clienteLocal?.idCliente ?? clienteLocal?.id;

              if (!id) {
                // Información insuficiente: log para debugging y aviso al usuario
                // eslint-disable-next-line no-console
                console.error('[VistaCliente] id de cliente no encontrado en clienteLocal:', clienteLocal);
                alert('Error: no se pudo determinar el id del cliente. Vuelva a iniciar sesión o contacte al administrador.');
                return;
              }

              // Construir payload con todos los campos editables, incluyendo correo
              const payload = {
                nombre: updated.nombre,
                apellido: updated.apellido,
                direccion: updated.direccion,
                telefono: updated.telefono,
                dni: updated.dni,
                correo: updated.correo, // ✅ Incluir correo para permitir su edición
              };
              
              // eslint-disable-next-line no-console
              console.log('[VistaCliente] Enviando PUT a /api/clientes/' + id, payload);
              
              const resp = await fetch(`http://localhost:8080/api/clientes/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
              });
              
              // eslint-disable-next-line no-console
              console.log('[VistaCliente] Respuesta status:', resp.status);
              
              if (!resp.ok) {
                const errorData = await resp.json();
                // eslint-disable-next-line no-console
                console.error('[VistaCliente] Error del backend:', errorData);
                throw new Error(errorData?.message || 'Error al actualizar');
              }
              
              const data = await resp.json();
              // eslint-disable-next-line no-console
              console.log('[VistaCliente] Cliente actualizado:', data);
              
              setClienteLocal(data);
              // Actualizar localStorage para evitar que otras vistas muestren datos desactualizados
              try {
                localStorage.setItem('cliente', JSON.stringify(data));
              } catch (e) {
                // eslint-disable-next-line no-console
                console.warn('[VistaCliente] no se pudo actualizar localStorage.cliente', e);
              }

              // Emitir evento para que capas superiores (ej. App) puedan sincronizar su estado
              try {
                window.dispatchEvent(new CustomEvent('usuarioActualizado', { detail: data }));
              } catch (e) {
                // eslint-disable-next-line no-console
                console.warn('[VistaCliente] no se pudo despachar evento usuarioActualizado', e);
              }

              setModalOpen(false);
              alert('✅ Configuración guardada correctamente.');
            } catch (err) {
              // eslint-disable-next-line no-console
              console.error('Error guardando cliente', err);
              alert('❌ No se pudo guardar la configuración: ' + err.message);
            }
          }}
        />
      </main>
      
      <Footer />
    </div>
  );
};

export default VistaCliente;
