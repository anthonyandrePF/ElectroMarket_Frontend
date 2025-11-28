import React, { useState, useEffect } from "react";
import DetalleVentaList from "../DetalleVenta/DetalleVentaList";
import "./VentasList.css";

function VentasList() {
  const [ventas, setVentas] = useState([]);
  const [ventaSeleccionada, setVentaSeleccionada] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statusChanges, setStatusChanges] = useState({});
  const [filterEstado, setFilterEstado] = useState("Todos");

  const fetchVentas = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8080/api/ventas");
      const data = await res.json();
      setVentas(data || []);
    } catch (err) {
      console.error("Error cargando ventas:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVentas();
  }, []);

  if (loading) return <p>Cargando ventas...</p>;

  const parseDate = (f) => {
    if (!f) return new Date(0);
    if (typeof f === "string") return new Date(f);
    return new Date(
      f.year,
      f.month - 1,
      f.day,
      f.hour,
      f.minute,
      f.second,
      Math.floor(f.nano / 1_000_000)
    );
  };

  const handleStatusChange = (id, value) => {
    setStatusChanges((prev) => ({ ...prev, [id]: value }));
  };

  const updateVentaStatus = async (ventaId) => {
    const nuevo = statusChanges[ventaId];
    if (!nuevo) return;
    try {
      const res = await fetch(`http://localhost:8080/api/ventas/${ventaId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estado: nuevo }),
      });
      if (!res.ok) throw new Error("Error actualizando estado");
      await fetchVentas();
      // limpiar cambio pendiente
      setStatusChanges((prev) => {
        const copy = { ...prev };
        delete copy[ventaId];
        return copy;
      });
    } catch (err) {
      console.error(err);
      alert("Error actualizando estado: " + (err.message || err));
    }
  };

  return (
    <div className="ventas-container">
      {!ventaSeleccionada ? (
        <>
          <h2>Listado de Ventas</h2>
          <div className="filter-row">
            <label>Filtrar por estado:&nbsp;</label>
            <select value={filterEstado} onChange={(e) => setFilterEstado(e.target.value)}>
              <option value="Todos">Todos</option>
              <option value="Pendiente">Pendiente</option>
              <option value="En camino">En camino</option>
              <option value="Entregado">Entregado</option>
            </select>
          </div>

          <table className="ventas-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Cliente</th>
                <th>Fecha</th>
                <th>Total</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody>
              {ventas
                .filter((v) => filterEstado === "Todos" ? true : (v.estado || "Pendiente") === filterEstado)
                .sort((a, b) => (b.idVenta || 0) - (a.idVenta || 0))
                .map((venta) => (
                  <tr key={venta.idVenta}>
                    <td>{venta.idVenta}</td>
                    <td>{venta.cliente?.nombre || "Sin cliente"}</td>
                    <td>{new Date(venta.fecha).toLocaleString()}</td>
                    <td>S/ {(venta.total || 0).toFixed(2)}</td>
                    <td>
                      <span className={`badge-venta ${venta.estado === 'Entregado' ? 'entregado' : venta.estado === 'En camino' ? 'encamino' : 'pendiente'}`}>
                        {venta.estado || 'Pendiente'}
                      </span>
                    </td>
                    <td>
                      <div className="acciones-container">
                        <select
                          value={statusChanges[venta.idVenta] ?? (venta.estado || 'Pendiente')}
                          onChange={(e) => handleStatusChange(venta.idVenta, e.target.value)}
                        >
                          <option value="Pendiente">Pendiente</option>
                          <option value="En camino">En camino</option>
                          <option value="Entregado">Entregado</option>
                        </select>

                        <button className="btn-actualizar" onClick={() => updateVentaStatus(venta.idVenta)}>
                          Actualizar
                        </button>

                        <button
                          onClick={() => setVentaSeleccionada(venta.idVenta)}
                          className="btn-ver"
                        >
                          Ver Detalles
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </>
      ) : (
        <>
          <button className="btn-volver" onClick={() => setVentaSeleccionada(null)}>
            ← Volver
          </button>
          <DetalleVentaList ventaId={ventaSeleccionada} />
        </>
      )}
    </div>
  );
}

export default VentasList;
