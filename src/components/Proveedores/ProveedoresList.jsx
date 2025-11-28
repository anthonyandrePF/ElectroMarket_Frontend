import React, { useEffect, useState } from "react";
import "./ProveedoresList.css";

function ProveedoresList() {
  const [proveedores, setProveedores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [currentProveedor, setCurrentProveedor] = useState(null);
  const [editForm, setEditForm] = useState({});

  const [searchTerm, setSearchTerm] = useState("");

  const [createModalOpen, setCreateModalOpen] = useState(false);
const [createForm, setCreateForm] = useState({
  nombre: "",
  direccion: "",
  telefono: ""
});
const [createErrors, setCreateErrors] = useState({});

    // Usuario por defecto (puedes reemplazar por el usuario autenticado)
    const defaultUser = { idUsuario: 1, nombre: "admin" };


  useEffect(() => {
    refresh();
  }, []);

  const refresh = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8080/api/proveedores");
      if (!res.ok) throw new Error("Error cargando proveedores");
      const data = await res.json();
      // Ordenar por ID descendente (del más reciente al más antiguo)
      const sorted = (data || []).sort((a, b) => {
        const idA = a.idProveedor || a.id || 0;
        const idB = b.idProveedor || b.id || 0;
        return idB - idA;
      });
      setProveedores(sorted);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const matchesSearch = (prov, term) => {
    if (!term) return true;
    const tRaw = term.toString().toLowerCase().trim();
    // si es solo dígitos, buscar por id o por teléfono
    if (/^\d+$/.test(tRaw)) {
      const digits = tRaw.replace(/\D/g, "");
      const idMatch = prov.idProveedor && prov.idProveedor.toString().includes(digits);
      const tel = (prov.telefono || "").toString().replace(/\D/g, "");
      const telMatch = tel && tel.includes(digits);
      return Boolean(idMatch || telMatch);
    }

    // búsqueda de texto en varios campos
    const fields = [prov.nombre, prov.direccion, prov.telefono, prov.idProveedor && prov.idProveedor.toString()];
    return fields.some((f) => f && f.toString().toLowerCase().includes(tRaw));
  };

  const filteredProveedores = proveedores.filter((p) => matchesSearch(p, searchTerm));

  const openEditModal = (prov) => {
    setCurrentProveedor(prov);
    setEditForm({
      idProveedor: prov.idProveedor,
      nombre: prov.nombre || "",
      direccion: prov.direccion || "",
      telefono: prov.telefono || "",
    });
    setEditModalOpen(true);
  };

  const closeEditModal = () => {
    setEditModalOpen(false);
    setCurrentProveedor(null);
    setEditForm({});
  };

  const handleEditChange = (field, value) => {
    setEditForm((prev) => ({ ...prev, [field]: value }));
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    
    // Validar campos obligatorios en edición
    if (!editForm.direccion || !editForm.direccion.trim()) {
      alert('⚠️ La dirección es obligatoria');
      return;
    }
    if (!editForm.telefono || !validatePeruvianPhone(editForm.telefono)) {
      alert('⚠️ Teléfono inválido - debe comenzar con 9 y tener 9 dígitos');
      return;
    }
    
    try {
      const payload = {
        idProveedor: editForm.idProveedor,
        nombre: editForm.nombre,
        direccion: editForm.direccion,
        telefono: editForm.telefono,
      };
      // Si el formulario de edición incluye usuario, lo enviamos (si no, lo dejamos sin cambios)
      if (editForm.usuario && editForm.usuario.idUsuario) {
        payload.usuario = editForm.usuario;
      }
      const res = await fetch(`http://localhost:8080/api/proveedores/${payload.idProveedor}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => null);
        throw new Error(err?.message || "Error al actualizar proveedor");
      }

      await refresh();
      closeEditModal();
      alert("Proveedor actualizado correctamente");
    } catch (err) {
      console.error(err);
      alert("Error al actualizar proveedor: " + (err.message || err));
    }
  };

  const openDeleteModal = (prov) => {
    setCurrentProveedor(prov);
    setDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setDeleteModalOpen(false);
    setCurrentProveedor(null);
  };

  const confirmDelete = async () => {
    if (!currentProveedor) return;
    try {
      const res = await fetch(`http://localhost:8080/api/proveedores/${currentProveedor.idProveedor}`, {
        method: "DELETE",
      });
      if (res.status === 204 || res.ok) {
        await refresh();
        closeDeleteModal();
        alert("✅ Proveedor eliminado correctamente");
      } else if (res.status === 400) {
        // leer body con mensaje y ofrecer forzar eliminación
        const body = await res.json().catch(() => null);
        const msg = body?.message || 'Error al eliminar proveedor';
        
        // Si el error indica que no se puede forzar por ventas
        if (msg.includes("No se puede eliminar de manera forzosa")) {
          alert("⚠️ " + msg);
          throw new Error(msg);
        }
        
        // Si solo hay productos sin ventas, ofrecer forzar
        const confirmForce = window.confirm(msg + "\n\n¿Deseas forzar la eliminación y desvincular productos? (Esto dejará los productos sin proveedor)");
        if (confirmForce) {
          const res2 = await fetch(`http://localhost:8080/api/proveedores/${currentProveedor.idProveedor}?force=true`, { method: 'DELETE' });
          if (res2.ok) {
            await refresh();
            closeDeleteModal();
            alert('✅ Proveedor eliminado y productos desvinculados');
            return;
          }
          const body2 = await res2.json().catch(() => null);
          const errMsg = body2?.message || 'Error al forzar eliminación';
          alert("⚠️ " + errMsg);
          throw new Error(errMsg);
        }
        throw new Error(msg);
      } else {
        const err = await res.json().catch(() => null);
        throw new Error(err?.message || "Error al eliminar proveedor");
      }
    } catch (err) {
      console.error(err);
      // El error ya se mostró con alert
    }
  };

const openCreateModal = () => {
  setCreateForm({ nombre: "", direccion: "", telefono: "" });
  setCreateErrors({});
  setCreateModalOpen(true);
};

const closeCreateModal = () => {
  setCreateModalOpen(false);
  setCreateForm({ nombre: "", direccion: "", telefono: "" });
  setCreateErrors({});
};

const validatePeruvianPhone = (phone) => {
  // Validar formato: debe empezar con 9 y tener exactamente 9 dígitos
  const phoneRegex = /^9\d{8}$/;
  return phoneRegex.test(phone.replace(/\D/g, ""));
};

const validateCreate = () => {
  const errors = {};
  const nombreTrim = createForm.nombre.trim().toLowerCase();
  const direccionTrim = createForm.direccion.trim().toLowerCase();
  const telefonoTrim = createForm.telefono.trim();

  // Validar nombre duplicado
  if (nombreTrim) {
    const nombreDuplicado = proveedores.some(
      (p) => p.nombre && p.nombre.trim().toLowerCase() === nombreTrim
    );
    if (nombreDuplicado) {
      errors.nombre = "Ya existe un proveedor con este nombre";
    }
  }

  // Validar dirección (obligatoria)
  if (!direccionTrim) {
    errors.direccion = "La dirección es obligatoria";
  } else {
    const direccionDuplicada = proveedores.some(
      (p) => p.direccion && p.direccion.trim().toLowerCase() === direccionTrim
    );
    if (direccionDuplicada) {
      errors.direccion = "Ya existe un proveedor con esta dirección";
    }
  }

  // Validar teléfono Peruano (debe empezar con 9 y tener 9 dígitos)
  if (!telefonoTrim) {
    errors.telefono = "El teléfono es obligatorio";
  } else {
    if (!validatePeruvianPhone(telefonoTrim)) {
      errors.telefono = "⚠️ Número inválido - debe comenzar con 9 y tener 9 dígitos";
    } else {
      // Validar teléfono duplicado
      const telefonoDuplicado = proveedores.some(
        (p) => p.telefono && p.telefono.trim() === telefonoTrim
      );
      if (telefonoDuplicado) {
        errors.telefono = "Ya existe un proveedor con este teléfono";
      }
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
    // Enviar usuario: si el formulario incluye usuario lo usamos, si no usamos defaultUser
    const payload = { ...createForm };
    if (createForm.usuario && createForm.usuario.idUsuario) {
      payload.usuario = createForm.usuario;
    } else {
      payload.usuario = defaultUser;
    }

    const res = await fetch("http://localhost:8080/api/proveedores", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => null);
      const errMsg = err?.message || "Error creando proveedor";
      alert("⚠️ " + errMsg);
      throw new Error(errMsg);
    }

    await refresh();
    closeCreateModal();
    alert("✅ Proveedor creado correctamente");
  } catch (err) {
    console.error(err);
    // El error ya se mostró con alert
  }
};

  if (loading) return <p className="mensaje-carga">Cargando proveedores...</p>;
  if (error) return <p className="mensaje-error">{error}</p>;

  return (
    <div className="proveedores-container">
      <h2>📦 Lista de Proveedores</h2>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button className="btn-crear" onClick={openCreateModal}>➕ Crear Proveedor</button>
          <input
            className="proveedores-search"
            placeholder="Buscar por ID, nombre o teléfono..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {filteredProveedores.length === 0 ? (
        <p>No hay proveedores registrados.</p>
      ) : (
        <table className="tabla-proveedores">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Dirección</th>
              <th>Teléfono</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filteredProveedores.map((prov) => (
              <tr key={prov.idProveedor}>
                <td>{prov.idProveedor}</td>
                <td>{prov.nombre}</td>
                <td>{prov.direccion || "—"}</td>
                <td>{prov.telefono || "—"}</td>
                <td>
                  <button className="btn-editar" onClick={() => openEditModal(prov)}>✏️ Editar</button>
                  <button className="btn-delete" onClick={() => openDeleteModal(prov)}>🗑️ Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {createModalOpen && (
  <div className="modal-bg">
    <div className="modal-form-card">
      <h3>Nuevo Proveedor</h3>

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

        <div className="form-group">
          <label>Dirección</label>
          <input
            value={createForm.direccion}
            onChange={(e) => {
              setCreateForm({ ...createForm, direccion: e.target.value });
              // Limpiar error cuando el usuario empiece a escribir
              if (createErrors.direccion) {
                setCreateErrors({ ...createErrors, direccion: "" });
              }
            }}
            required
            className={createErrors.direccion ? "input-error" : ""}
          />
          {createErrors.direccion && (
            <span className="error-message">{createErrors.direccion}</span>
          )}
        </div>

        <div className="form-group">
          <label>Teléfono</label>
          <input
            value={createForm.telefono}
            type="tel"
            inputMode="numeric"
            maxLength={9}
            pattern="9[0-9]{8}"
            title="Ingrese 9 dígitos, debe comenzar con 9"
            onChange={(e) => {
              const onlyDigits = e.target.value.replace(/[^0-9]/g, "");
              setCreateForm({ ...createForm, telefono: onlyDigits });
              // Limpiar error cuando el usuario empiece a escribir
              if (createErrors.telefono) {
                setCreateErrors({ ...createErrors, telefono: "" });
              }
            }}
            required
            className={createErrors.telefono ? "input-error" : ""}
          />
          {createErrors.telefono && (
            <span className="error-message">{createErrors.telefono}</span>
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
  </div>
)}



      {editModalOpen && (
        <div className="modal-bg">
          <div className="modal-form-card">
            <h3>Editar Proveedor #{editForm.idProveedor}</h3>
            <form onSubmit={saveEdit} className="modal-form">
              <div className="form-group">
                <label>Nombre</label>
                <input value={editForm.nombre} onChange={(e) => handleEditChange('nombre', e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Dirección</label>
                <input value={editForm.direccion} onChange={(e) => handleEditChange('direccion', e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Teléfono</label>
                <input
                  value={editForm.telefono}
                  type="tel"
                  inputMode="numeric"
                  maxLength={9}
                  pattern="9[0-9]{8}"
                  title="Ingrese 9 dígitos, debe comenzar con 9"
                  onChange={(e) => handleEditChange('telefono', e.target.value.replace(/[^0-9]/g, ''))}
                  required
                />
              </div>

              <div className="modal-actions">
                <button type="submit" className="btn-save">💾 Guardar</button>
                <button type="button" className="btn-close" onClick={closeEditModal}>Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteModalOpen && currentProveedor && (
        <div className="modal-bg">
          <div className="modal-delete-card">
            <h3>Eliminar Proveedor</h3>
            <p>¿Estás seguro de que deseas eliminar a <strong>{currentProveedor.nombre}</strong>?</p>
            <div className="modal-actions">
              <button className="btn-delete-confirm" onClick={confirmDelete}>🗑️ Sí, eliminar</button>
              <button className="btn-close" onClick={closeDeleteModal}>Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProveedoresList;
