import React, { useEffect, useState } from "react";
import "./DetalleVentaList.css";

function DetalleVentaList({ ventaId }) {
  const [detalles, setDetalles] = useState([]);
  const [venta, setVenta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editandoEstado, setEditandoEstado] = useState(false);
  const [nuevoEstado, setNuevoEstado] = useState("");
  const [actualizando, setActualizando] = useState(false);
  const [mensaje, setMensaje] = useState("");

  const estadosPermitidos = ["Pendiente", "En camino", "Entregado"];

  useEffect(() => {
    if (!ventaId) return;

    setLoading(true);
    fetch(`http://localhost:8080/api/ventas/${ventaId}`)
      .then((res) => {
        if (!res.ok) throw new Error("Error al cargar detalles");
        return res.json();
      })
      .then((data) => {
        if (Array.isArray(data.detalles)) {
          setDetalles(data.detalles);
          setVenta(data);
          setNuevoEstado(data.estado || "Pendiente");
        } else {
          throw new Error("Formato de respuesta inválido (detalles no es array)");
        }
      })
      .catch((err) => {
        console.error(err);
        setError(err.message);
      })
      .finally(() => setLoading(false));
  }, [ventaId]);

  const actualizarEstadoVenta = async () => {
    try {
      setActualizando(true);
      setMensaje("");

      const response = await fetch(`http://localhost:8080/api/ventas/${ventaId}/estado`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estado: nuevoEstado }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Error al actualizar estado");
      }

      setMensaje("✅ Estado actualizado exitosamente");
      setEditandoEstado(false);
      
      // Actualizar venta localmente
      setVenta({ ...venta, estado: nuevoEstado });

      setTimeout(() => setMensaje(""), 3000);
    } catch (err) {
      console.error("Error al actualizar estado:", err);
      setMensaje(`❌ ${err.message}`);
    } finally {
      setActualizando(false);
    }
  };

  if (!ventaId) return <p>Seleccione una venta para ver los detalles.</p>;
  if (loading) return <p>Cargando detalles...</p>;
  if (error) return <p style={{ color: "red" }}>Error: {error}</p>;
  if (detalles.length === 0) return <p>No hay detalles para esta venta.</p>;

  return (
    <div className="detalles-container">
      <div className="detalles-header">
        <h2>Detalles de la Venta #{ventaId}</h2>

        {venta && (
          <div className="estado-section">
            <div className="estado-info">
              <label>Estado actual:</label>
              <span className={`estado-badge ${venta.estado?.toLowerCase() || 'pendiente'}`}>
                {venta.estado || 'Pendiente'}
              </span>
            </div>

            {!editandoEstado ? (
              <button
                className="btn-editar-estado"
                onClick={() => setEditandoEstado(true)}
              >
                ✏️ Cambiar Estado
              </button>
            ) : (
              <div className="estado-editor">
                <select
                  value={nuevoEstado}
                  onChange={(e) => setNuevoEstado(e.target.value)}
                  className="select-estado"
                >
                  {estadosPermitidos.map((estado) => (
                    <option key={estado} value={estado}>
                      {estado}
                    </option>
                  ))}
                </select>

                <button
                  className="btn-guardar"
                  onClick={actualizarEstadoVenta}
                  disabled={actualizando}
                >
                  {actualizando ? "Guardando..." : "✅ Guardar"}
                </button>

                <button
                  className="btn-cancelar"
                  onClick={() => {
                    setEditandoEstado(false);
                    setNuevoEstado(venta.estado || "Pendiente");
                  }}
                  disabled={actualizando}
                >
                  ❌ Cancelar
                </button>
              </div>
            )}
          </div>
        )}

        {mensaje && (
          <div className={`mensaje-estado ${mensaje.includes("✅") ? "success" : "error"}`}>
            {mensaje}
          </div>
        )}
      </div>

      <table className="detalles-table">
        <thead>
          <tr>
            <th>ID Detalle</th>
            <th>Imagen</th>
            <th>Producto</th>
            <th>Cantidad</th>
            <th>Precio Unitario</th>
            <th>Subtotal</th>
          </tr>
        </thead>

        <tbody>
          {detalles.map((detalle) => {
            const nombreProducto = detalle.nombreProducto || "Producto eliminado";
            const precioUnitario = Number(detalle.precioUnitario || 0).toFixed(2);
            const subtotal = Number(detalle.subtotal || 0).toFixed(2);
            const imagenUrl = detalle.imagenProducto || "https://via.placeholder.com/100x100/667eea/white?text=Sin+Imagen";

            return (
              <tr key={detalle.idDetalleVenta}>
                <td>{detalle.idDetalleVenta}</td>
                <td>
                  <img
                    src={imagenUrl}
                    alt={nombreProducto}
                    className="detalle-imagen-thumb"
                    onError={(e) => {
                      e.target.src =
                        "https://via.placeholder.com/100x100/667eea/white?text=Sin+Imagen";
                    }}
                  />
                </td>
                <td>{nombreProducto}</td>
                <td>{detalle.cantidad}</td>
                <td>S/ {precioUnitario}</td>
                <td>S/ {subtotal}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default DetalleVentaList;
