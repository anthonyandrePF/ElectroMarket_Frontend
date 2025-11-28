import React, { useEffect, useState } from "react";
import "./ClientesList.css";

function ClientesList() {
  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [currentClient, setCurrentClient] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [roles, setRoles] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterActivo, setFilterActivo] = useState("Todos");

  useEffect(() => {
    fetch("http://localhost:8080/api/clientes")
      .then((res) => {
        if (!res.ok) throw new Error("Error al cargar clientes");
        return res.json();
      })
      .then((data) => {
        // Ordenar por ID descendente (del más reciente al más antiguo)
        const sorted = (data || []).sort((a, b) => {
          const idA = a.idCliente || a.id || 0;
          const idB = b.idCliente || b.id || 0;
          return idB - idA;
        });
        setClientes(sorted);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });

    // cargar roles
    (async () => {
      try {
        const r = await fetch("http://localhost:8080/api/roles");
        if (!r.ok) return;
        const rolesData = await r.json();
        setRoles(rolesData || []);
      } catch (err) {
        console.error("Error cargando roles:", err);
      }
    })();
  }, []);

  const refresh = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8080/api/clientes");
      if (!res.ok) throw new Error("Error cargando clientes");
      const data = await res.json();
      // Ordenar por ID descendente (del más reciente al más antiguo)
      const sorted = (data || []).sort((a, b) => {
        const idA = a.idCliente || a.id || 0;
        const idB = b.idCliente || b.id || 0;
        return idB - idA;
      });
      setClientes(sorted);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const matchesSearch = (cliente, term) => {
    if (!term) return true;
    const tRaw = term.toString();
    const t = tRaw.toLowerCase().trim();

    // Si el término es solo numérico, buscar en campos numéricos y en id
    if (/^\d+$/.test(t)) {
      const digits = (s) => (s || "").toString().replace(/\D/g, "");
      const wanted = t.replace(/\D/g, "");
      const idMatch = cliente.idCliente && cliente.idCliente.toString().includes(wanted);
      const telefonoMatch = cliente.telefono && digits(cliente.telefono).includes(wanted);
      const dniMatch = cliente.dni && digits(cliente.dni).includes(wanted);
      return Boolean(idMatch || telefonoMatch || dniMatch);
    }

    // buscar en varios campos de texto
    const fields = [
      cliente.nombre,
      cliente.direccion,
      cliente.telefono,
      cliente.correo,
      cliente.dni,
      cliente.rol?.nombre,
      cliente.idCliente && cliente.idCliente.toString(),
    ];

    return fields.some((f) => f && f.toString().toLowerCase().includes(t));
  };

  const filteredClientes = clientes.filter((c) => {
    // filtro por activo
    if (filterActivo === "Activos" && c.activo !== 'S') return false;
    if (filterActivo === "Inactivos" && c.activo !== 'N') return false;
    // filtro por buscador
    return matchesSearch(c, searchTerm);
  });

  const openEditModal = (cliente) => {
    setCurrentClient(cliente);
    setEditForm({
      idCliente: cliente.idCliente,
      nombre: cliente.nombre || "",
      direccion: cliente.direccion || "",
      telefono: cliente.telefono || "",
      correo: cliente.correo || "",
      dni: cliente.dni || "",
      activo: cliente.activo || "S",
    });
    setEditModalOpen(true);
  };

  const closeEditModal = () => {
    setEditModalOpen(false);
    setCurrentClient(null);
    setEditForm({});
  };

  const handleEditChange = (field, value) => {
    setEditForm((prev) => ({ ...prev, [field]: value }));
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        idCliente: editForm.idCliente,
        nombre: editForm.nombre,
        direccion: editForm.direccion,
        telefono: editForm.telefono,
        correo: editForm.correo,
        dni: editForm.dni,
        activo: editForm.activo || "S",
      };

      const res = await fetch(`http://localhost:8080/api/clientes/${payload.idCliente}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => null);
        throw new Error(err?.message || "Error al actualizar cliente");
      }

      await refresh();
      closeEditModal();
      alert("Cliente actualizado correctamente");
    } catch (err) {
      console.error(err);
      alert("Error al actualizar cliente: " + (err.message || err));
    }
  };

  const openDeleteModal = (cliente) => {
    setCurrentClient(cliente);
    setDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setDeleteModalOpen(false);
    setCurrentClient(null);
  };

  const confirmDelete = async () => {
    if (!currentClient) return;
    try {
      const res = await fetch(`http://localhost:8080/api/clientes/${currentClient.idCliente}`, {
        method: "DELETE",
      });
      if (res.status === 204 || res.ok) {
        await refresh();
        closeDeleteModal();
        alert("Cliente eliminado correctamente");
      } else {
        const err = await res.json().catch(() => null);
        throw new Error(err?.message || "Error al eliminar cliente");
      }
    } catch (err) {
      console.error(err);
      alert("Error al eliminar cliente: " + (err.message || err));
    }
  };

  if (loading) return <p className="mensaje-carga">Cargando clientes...</p>;
  if (error) return <p className="mensaje-error">{error}</p>;

  return (
    <div className="clientes-container">
      <h2>👥 Lista de Clientes</h2>
      <div className="clientes-toolbar">
        <input
          className="clientes-search"
          placeholder="Buscar por ID, nombre, correo, DNI, teléfono..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        <label style={{ color: '#c8f7ff', marginLeft: 12, marginRight: 6 }}>Filtro estado:</label>
        <select value={filterActivo} onChange={(e) => setFilterActivo(e.target.value)}>
          <option value="Todos">Todos</option>
          <option value="Activos">Activos</option>
          <option value="Inactivos">Inactivos</option>
        </select>
      </div>

      {filteredClientes.length === 0 ? (
        <p>No hay clientes registrados.</p>
      ) : (
        <table className="tabla-clientes">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Dirección</th>
              <th>Teléfono</th>
              <th>Correo</th>
              <th>Rol</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filteredClientes.map((cliente) => (
              <tr key={cliente.idCliente}>
                <td>{cliente.idCliente}</td>
                <td>{cliente.nombre}</td>
                <td>{cliente.direccion || "—"}</td>
                <td>{cliente.telefono || "—"}</td>
                <td>{cliente.correo}</td>
                <td>{cliente.rol?.nombre}</td>
                <td>
                  <span className={`badge ${cliente.activo === 'S' ? 'badge-activo' : 'badge-inactivo'}`}>
                    {cliente.activo === 'S' ? 'Activo' : 'Inactivo'}
                  </span>
                </td>
                <td>
                  <button className="btn-editar" onClick={() => openEditModal(cliente)}>
                    ✏️ Editar
                  </button>
                  <button className="btn-delete" onClick={() => openDeleteModal(cliente)}>
                    🗑️ Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {editModalOpen && (
  <div className="modal-bg">
    <div className="modal-form-card">
      <h3 className="modal-title">Editar Cliente #{editForm.idCliente}</h3>

      <form onSubmit={saveEdit} className="modal-form">
        
        <div className="form-group">
          <label>Nombre</label>
          <input
            value={editForm.nombre}
            onChange={(e) => handleEditChange("nombre", e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label>DNI</label>
          <input
            type="text"
            value={editForm.dni || ''}
            readOnly
            disabled
            style={{ 
              background: '#eceff1', 
              cursor: 'not-allowed',
              color: '#333',
              opacity: 1
            }}
          />
          <small style={{ color: '#999', fontSize: '0.85em', marginTop: '4px' }}>
            El DNI no se puede modificar
          </small>
        </div>

        <div className="form-group">
          <label>Estado</label>
          <select
            value={editForm.activo || "S"}
            onChange={(e) => handleEditChange("activo", e.target.value)}
          >
            <option value="S">Activo</option>
            <option value="N">Inactivo</option>
          </select>
        </div>

        <div className="form-group">
          <label>Correo</label>
          <input
            type="email"
            value={editForm.correo}
            onChange={(e) => handleEditChange("correo", e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label>Teléfono</label>
          <input
            value={editForm.telefono}
            onChange={(e) => handleEditChange("telefono", e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Dirección</label>
          <input
            value={editForm.direccion}
            onChange={(e) => handleEditChange("direccion", e.target.value)}
          />
        </div>

        <div className="modal-actions">
          <button type="submit" className="btn-save">💾 Guardar</button>
          <button type="button" className="btn-close" onClick={closeEditModal}>
            Cancelar
          </button>
        </div>
      </form>
    </div>
  </div>
)}

      {/* Delete Confirmation Modal */}
      {deleteModalOpen && currentClient && (
  <div className="modal-bg">
    <div className="modal-delete-card">
      <h3 className="delete-title">Eliminar Cliente</h3>

      <p className="delete-text">
        ¿Estás seguro de que deseas eliminar a<br />
        <strong className="delete-name">{currentClient.nombre}</strong>?
      </p>

      <p className="delete-warning">
        Esta acción no se puede deshacer.
      </p>

      <div className="modal-actions">
        <button className="btn-delete-confirm" onClick={confirmDelete}>
          🗑️ Sí, eliminar
        </button>

        <button className="btn-close" onClick={closeDeleteModal}>
          Cancelar
        </button>
      </div>
    </div>
  </div>
)}
    </div>
  );
}

export default ClientesList;
