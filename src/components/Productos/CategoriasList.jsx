import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import "./CategoriasList.css";

function CategoriasList({ onCategoriaCreated, onCategoriaUpdated, onCategoriaDeleted }) {
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [currentCategoria, setCurrentCategoria] = useState(null);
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
      const res = await fetch("http://localhost:8080/api/categorias");
      if (!res.ok) throw new Error("Error cargando categorías");
      const data = await res.json();
      setCategorias(data || []);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const matchesSearch = (categoria, term) => {
    if (!term) return true;
    const tRaw = term.toString().toLowerCase().trim();
    // si es solo dígitos, buscar por id
    if (/^\d+$/.test(tRaw)) {
      const digits = tRaw.replace(/\D/g, "");
      const idMatch = categoria.idCategoria && categoria.idCategoria.toString().includes(digits);
      return Boolean(idMatch);
    }

    // búsqueda de texto en nombre
    const nombreMatch = categoria.nombre && categoria.nombre.toLowerCase().includes(tRaw);
    return Boolean(nombreMatch);
  };

  const filteredCategorias = categorias
    .filter((c) => matchesSearch(c, searchTerm))
    .sort((a, b) => (b.idCategoria || 0) - (a.idCategoria || 0)); // Ordenar por ID descendente

  const openEditModal = (categoria) => {
    setCurrentCategoria(categoria);
    setEditForm({
      idCategoria: categoria.idCategoria,
      nombre: categoria.nombre || "",
    });
    setEditModalOpen(true);
  };

  const closeEditModal = () => {
    setEditModalOpen(false);
    setCurrentCategoria(null);
    setEditForm({});
  };

  const handleEditChange = (field, value) => {
    setEditForm((prev) => ({ ...prev, [field]: value }));
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        idCategoria: editForm.idCategoria,
        nombre: editForm.nombre,
      };

      const res = await fetch(`http://localhost:8080/api/categorias/${payload.idCategoria}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => null);
        throw new Error(err?.message || "Error al actualizar categoría");
      }

      await refresh();
      closeEditModal();
      if (onCategoriaUpdated) onCategoriaUpdated();
      alert("✅ Categoría actualizada correctamente");
    } catch (err) {
      console.error(err);
      alert("Error al actualizar categoría: " + (err.message || err));
    }
  };

  const openDeleteModal = (categoria) => {
    setCurrentCategoria(categoria);
    setDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setDeleteModalOpen(false);
    setCurrentCategoria(null);
  };

  const confirmDelete = async () => {
    if (!currentCategoria) return;
    try {
      const res = await fetch(`http://localhost:8080/api/categorias/${currentCategoria.idCategoria}`, {
        method: "DELETE",
      });
      if (res.status === 204 || res.ok) {
        await refresh();
        closeDeleteModal();
        if (onCategoriaDeleted) onCategoriaDeleted();
        alert("✅ Categoría eliminada correctamente");
      } else if (res.status === 400) {
        const body = await res.json().catch(() => null);
        const msg = body?.message || 'Error al eliminar categoría';
        alert("⚠️ " + msg);
        throw new Error(msg);
      } else {
        const err = await res.json().catch(() => null);
        throw new Error(err?.message || "Error al eliminar categoría");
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
      const nombreDuplicado = categorias.some(
        (c) => c.nombre && c.nombre.trim().toLowerCase() === nombreTrim
      );
      if (nombreDuplicado) {
        errors.nombre = "Ya existe una categoría con este nombre";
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

      const res = await fetch("http://localhost:8080/api/categorias", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => null);
        const errMsg = err?.message || "Error creando categoría";
        alert("⚠️ " + errMsg);
        throw new Error(errMsg);
      }

      await refresh();
      closeCreateModal();
      if (onCategoriaCreated) onCategoriaCreated();
      alert("✅ Categoría creada correctamente");
    } catch (err) {
      console.error(err);
      // El error ya se mostró con alert
    }
  };

  if (loading) return <p className="mensaje-carga">Cargando categorías...</p>;
  if (error) return <p className="mensaje-error">{error}</p>;

  return (
    <div className="categorias-container">
      <h2>📂 Gestión de Categorías</h2>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button className="btn-crear" onClick={openCreateModal}>➕ Crear Categoría</button>
          <input
            className="categorias-search"
            placeholder="Buscar por ID o nombre..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {filteredCategorias.length === 0 ? (
        <p>No hay categorías registradas.</p>
      ) : (
        <table className="tabla-categorias">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filteredCategorias.map((categoria) => (
              <tr key={categoria.idCategoria}>
                <td>{categoria.idCategoria}</td>
                <td>{categoria.nombre}</td>
                <td>
                  <button className="btn-editar" onClick={() => openEditModal(categoria)}>✏️ Editar</button>
                  <button className="btn-delete" onClick={() => openDeleteModal(categoria)}>🗑️ Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {createModalOpen && createPortal(
        <div className="modal-bg">
          <div className="modal-form-card">
            <h3>Nueva Categoría</h3>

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
            <h3>Editar Categoría #{editForm.idCategoria}</h3>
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

      {deleteModalOpen && currentCategoria && createPortal(
        <div className="modal-bg">
          <div className="modal-delete-card">
            <h3>Eliminar Categoría</h3>
            <p>¿Estás seguro de que deseas eliminar la categoría <strong>{currentCategoria.nombre}</strong>?</p>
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

export default CategoriasList;
