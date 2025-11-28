import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import "./MarcasList.css";

function MarcasList({ onMarcaCreated, onMarcaUpdated, onMarcaDeleted }) {
  const [marcas, setMarcas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [currentMarca, setCurrentMarca] = useState(null);
  const [editForm, setEditForm] = useState({});

  const [searchTerm, setSearchTerm] = useState("");

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    nombre: ""
  });
  const [createErrors, setCreateErrors] = useState({});

  useEffect(() => {
    refresh();
  }, []);

  const refresh = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8080/api/marcas");
      if (!res.ok) throw new Error("Error cargando marcas");
      const data = await res.json();
      setMarcas(data || []);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const matchesSearch = (marca, term) => {
    if (!term) return true;
    const tRaw = term.toString().toLowerCase().trim();
    // si es solo dígitos, buscar por id
    if (/^\d+$/.test(tRaw)) {
      const digits = tRaw.replace(/\D/g, "");
      const idMatch = marca.idMarca && marca.idMarca.toString().includes(digits);
      return Boolean(idMatch);
    }

    // búsqueda de texto en nombre
    const nombreMatch = marca.nombre && marca.nombre.toLowerCase().includes(tRaw);
    return Boolean(nombreMatch);
  };

  const filteredMarcas = marcas
    .filter((m) => matchesSearch(m, searchTerm))
    .sort((a, b) => (b.idMarca || 0) - (a.idMarca || 0)); // Ordenar por ID descendente

  const openEditModal = (marca) => {
    setCurrentMarca(marca);
    setEditForm({
      idMarca: marca.idMarca,
      nombre: marca.nombre || "",
    });
    setEditModalOpen(true);
  };

  const closeEditModal = () => {
    setEditModalOpen(false);
    setCurrentMarca(null);
    setEditForm({});
  };

  const handleEditChange = (field, value) => {
    setEditForm((prev) => ({ ...prev, [field]: value }));
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        idMarca: editForm.idMarca,
        nombre: editForm.nombre,
      };

      const res = await fetch(`http://localhost:8080/api/marcas/${payload.idMarca}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => null);
        throw new Error(err?.message || "Error al actualizar marca");
      }

      await refresh();
      closeEditModal();
      if (onMarcaUpdated) onMarcaUpdated();
      alert("Marca actualizada correctamente");
    } catch (err) {
      console.error(err);
      alert("Error al actualizar marca: " + (err.message || err));
    }
  };

  const openDeleteModal = (marca) => {
    setCurrentMarca(marca);
    setDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setDeleteModalOpen(false);
    setCurrentMarca(null);
  };

  const confirmDelete = async () => {
    if (!currentMarca) return;
    try {
      const res = await fetch(`http://localhost:8080/api/marcas/${currentMarca.idMarca}`, {
        method: "DELETE",
      });
      if (res.status === 204 || res.ok) {
        await refresh();
        closeDeleteModal();
        if (onMarcaDeleted) onMarcaDeleted();
        alert("✅ Marca eliminada correctamente");
      } else if (res.status === 400) {
        const body = await res.json().catch(() => null);
        const msg = body?.message || 'Error al eliminar marca';
        alert("⚠️ " + msg);
        throw new Error(msg);
      } else {
        const err = await res.json().catch(() => null);
        throw new Error(err?.message || "Error al eliminar marca");
      }
    } catch (err) {
      console.error(err);
      // El error ya se mostró con alert
    }
  };

  const openCreateModal = () => {
    setCreateForm({ nombre: "" });
    setCreateErrors({});
    setCreateModalOpen(true);
  };

  const closeCreateModal = () => {
    setCreateModalOpen(false);
    setCreateForm({ nombre: "" });
    setCreateErrors({});
  };

  const validateCreate = () => {
    const errors = {};
    const nombreTrim = createForm.nombre.trim().toLowerCase();

    // Validar nombre duplicado
    if (nombreTrim) {
      const nombreDuplicado = marcas.some(
        (m) => m.nombre && m.nombre.trim().toLowerCase() === nombreTrim
      );
      if (nombreDuplicado) {
        errors.nombre = "Ya existe una marca con este nombre";
      }
    }

    setCreateErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const saveCreate = async (e) => {
    e.preventDefault();
    
    // Validar antes de enviar
    if (!validateCreate()) {
      return;
    }

    try {
      const payload = { ...createForm };

      const res = await fetch("http://localhost:8080/api/marcas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => null);
        const errMsg = err?.message || "Error creando marca";
        alert("⚠️ " + errMsg);
        throw new Error(errMsg);
      }

      await refresh();
      closeCreateModal();
      if (onMarcaCreated) onMarcaCreated();
      alert("✅ Marca creada correctamente");
    } catch (err) {
      console.error(err);
      // El error ya se mostró con alert
    }
  };

  if (loading) return <p className="mensaje-carga">Cargando marcas...</p>;
  if (error) return <p className="mensaje-error">{error}</p>;

  return (
    <div className="marcas-container">
      <h2>🏷️ Gestión de Marcas</h2>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button className="btn-crear" onClick={openCreateModal}>➕ Crear Marca</button>
          <input
            className="marcas-search"
            placeholder="Buscar por ID o nombre..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {filteredMarcas.length === 0 ? (
        <p>No hay marcas registradas.</p>
      ) : (
        <table className="tabla-marcas">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filteredMarcas.map((marca) => (
              <tr key={marca.idMarca}>
                <td>{marca.idMarca}</td>
                <td>{marca.nombre}</td>
                <td>
                  <button className="btn-editar" onClick={() => openEditModal(marca)}>✏️ Editar</button>
                  <button className="btn-delete" onClick={() => openDeleteModal(marca)}>🗑️ Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {createModalOpen && createPortal(
        <div className="modal-bg">
          <div className="modal-form-card">
            <h3>Nueva Marca</h3>

            <form onSubmit={saveCreate} className="modal-form">
              <div className="form-group">
                <label>Nombre</label>
                <input
                  value={createForm.nombre}
                  onChange={(e) => {
                    setCreateForm({ ...createForm, nombre: e.target.value });
                    // Limpiar error cuando el usuario empiece a escribir
                    if (createErrors.nombre) {
                      setCreateErrors({ ...createErrors, nombre: "" });
                    }
                  }}
                  required
                  className={createErrors.nombre ? "input-error" : ""}
                />
                {createErrors.nombre && (
                  <span className="error-message">{createErrors.nombre}</span>
                )}
              </div>

              <div className="modal-actions">
                <button type="submit" className="btn-save">📁 Crear</button>
                <button type="button" className="btn-close" onClick={closeCreateModal}>
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {editModalOpen && createPortal(
        <div className="modal-bg">
          <div className="modal-form-card">
            <h3>Editar Marca #{editForm.idMarca}</h3>
            <form onSubmit={saveEdit} className="modal-form">
              <div className="form-group">
                <label>Nombre</label>
                <input 
                  value={editForm.nombre} 
                  onChange={(e) => handleEditChange('nombre', e.target.value)} 
                  required 
                />
              </div>

              <div className="modal-actions">
                <button type="submit" className="btn-save">💾 Guardar</button>
                <button type="button" className="btn-close" onClick={closeEditModal}>Cancelar</button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {deleteModalOpen && currentMarca && createPortal(
        <div className="modal-bg">
          <div className="modal-delete-card">
            <h3>Eliminar Marca</h3>
            <p>¿Estás seguro de que deseas eliminar la marca <strong>{currentMarca.nombre}</strong>?</p>
            <div className="modal-actions">
              <button className="btn-delete-confirm" onClick={confirmDelete}>🗑️ Sí, eliminar</button>
              <button className="btn-close" onClick={closeDeleteModal}>Cancelar</button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

export default MarcasList;

