import React, { useState, useEffect } from "react";
import axios from "axios";
import "./GestionUsuario.css";

const GestionUsuarios = () => {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterRol, setFilterRol] = useState("Todos");
  const [filterActivo, setFilterActivo] = useState("Todos");

  const [formData, setFormData] = useState({
    nombre: "",
    correo: "",
    contrasena: "",
    idRol: 1,
    activo: "S",
  });
  const [roles, setRoles] = useState([]);
  const [emailError, setEmailError] = useState("");

  // Cargar usuarios al montar el componente
  useEffect(() => {
    cargarUsuarios();
    // Cargar roles para el combo
    (async () => {
      try {
        const r = await axios.get("http://localhost:8080/api/roles");
        setRoles(r.data || []);
      } catch (err) {
        console.error("Error cargando roles:", err);
      }
    })();
  }, []);

  const cargarUsuarios = async () => {
    try {
      setLoading(true);
      const response = await axios.get("http://localhost:8080/api/usuarios");
      setUsuarios(response.data);
    } catch {
      setError("Error al cargar usuarios");
    } finally {
      setLoading(false);
    }
  };

  const matchesSearch = (u, term) => {
    if (!term) return true;
    const t = term.toString().toLowerCase().trim();
    if (/^\d+$/.test(t)) {
      return u.idUsuario && u.idUsuario.toString().includes(t);
    }
    const fields = [u.nombre, u.correo, u.rol?.nombre, u.idUsuario && u.idUsuario.toString()];
    return fields.some((f) => f && f.toString().toLowerCase().includes(t));
  };

  const filteredUsuarios = usuarios.filter((u) => {
    // Role filter: comparar por ID del rol
    if (filterRol !== "Todos") {
      // Obtener el ID del rol del usuario
      const usuarioRolId = u.rol?.idRol;
      
      // Si no hay rol, excluir
      if (usuarioRolId == null) {
        return false;
      }
      
      // Convertir ambos a string para comparación más robusta
      const filterRolStr = String(filterRol).trim();
      const usuarioRolIdStr = String(usuarioRolId).trim();
      
      // Comparar como strings (más seguro que comparar números)
      if (usuarioRolIdStr !== filterRolStr) {
        return false;
      }
    }
    if (filterActivo === "Activos" && u.activo !== 'S') return false;
    if (filterActivo === "Inactivos" && u.activo !== 'N') return false;
    return matchesSearch(u, searchTerm);
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === "idRol" ? Number(value) : value,
    });
    
    // Validar correo en tiempo real si es el campo de correo
    if (name === "correo") {
      setEmailError("");
      if (value.trim()) {
        validarCorreoDuplicado(value.trim());
      }
    }
  };

  const validarCorreoDuplicado = async (correo) => {
    // Verificar si el correo ya existe en usuarios (excluyendo el usuario que se está editando)
    const existeEnUsuarios = usuarios.some(
      (u) => u.correo.toLowerCase() === correo.toLowerCase() && 
             (!editingUser || u.idUsuario !== editingUser.idUsuario)
    );
    
    if (existeEnUsuarios) {
      setEmailError("⚠️ Este correo ya está registrado por otro usuario");
      return;
    }

    // Verificar si el correo existe en clientes
    try {
      const response = await axios.get(`http://localhost:8080/api/clientes/buscar?correo=${encodeURIComponent(correo)}`);
      if (response.data && response.status === 200) {
        setEmailError("⚠️ Este correo ya está registrado por un cliente");
        return;
      }
    } catch (error) {
      // Si el endpoint retorna 404, significa que el correo no existe en clientes (OK)
      // Si hay otro error, continuar sin validar clientes
      // El backend se encargará de la validación final
      if (error.response && error.response.status !== 404) {
        // Error diferente a "no encontrado", continuar
      }
    }
    
    setEmailError("");
  };

  const resetForm = () => {
    setFormData({
      nombre: "",
      correo: "",
      contrasena: "",
      idRol: 1,
      activo: 'S',
    });
    setEditingUser(null);
    setShowForm(false);
    setEmailError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");
    setEmailError("");

    // Validar correo antes de enviar
    if (!editingUser) {
      // Solo validar al crear, no al editar (ya se valida en tiempo real)
      await validarCorreoDuplicado(formData.correo);
      if (emailError) {
        setError(emailError);
        setLoading(false);
        return;
      }
    }

    try {
      if (editingUser) {
        await axios.put(
          `http://localhost:8080/api/usuarios/${editingUser.idUsuario}`,
          formData
        );
        setMessage("✅ Usuario actualizado exitosamente");
      } else {
        await axios.post("http://localhost:8080/api/usuarios", formData);
        setMessage("✅ Usuario administrador creado exitosamente");
      }

      resetForm();
      cargarUsuarios();
    } catch (error) {
      const errorMessage = error.response?.data?.message || 
                          error.response?.data ||
                          `Error al ${editingUser ? "actualizar" : "crear"} usuario`;
      
      // Si el error es sobre correo duplicado, mostrarlo en el campo
      if (typeof errorMessage === 'string' && 
          (errorMessage.toLowerCase().includes('correo') || 
           errorMessage.toLowerCase().includes('email'))) {
        setEmailError(errorMessage);
      }
      
      setError(typeof errorMessage === 'string' ? errorMessage : JSON.stringify(errorMessage));
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (usuario) => {
    setEditingUser(usuario);
    setFormData({
      nombre: usuario.nombre,
      correo: usuario.correo,
      contrasena: "",
      idRol: usuario.rol?.idRol || 1,
      activo: usuario.activo || 'S',
    });
    setShowForm(true);
  };

  const handleDelete = async (id, nombre) => {
    // Verificar si es el único administrador
    const esUnicoAdmin = usuarios.filter((u) => u.rol?.idRol === 1).length <= 1 &&
                        usuarios.find((u) => u.idUsuario === id)?.rol?.idRol === 1;
    
    if (esUnicoAdmin) {
      setError("⚠️ No se puede eliminar el único administrador del sistema");
      return;
    }

    if (
      !window.confirm(
        `¿Estás seguro de que deseas eliminar al usuario "${nombre}"?`
      )
    ) {
      return;
    }

    try {
      await axios.delete(`http://localhost:8080/api/usuarios/${id}`);
      setMessage("✅ Usuario eliminado exitosamente");
      cargarUsuarios();
    } catch (error) {
      setError(error.response?.data?.message || "Error al eliminar usuario");
    }
  };

  return (
    <div className="gestion-usuarios-container">
      <div className="usuarios-header">
        <h2>👨‍💼 Gestión de Usuarios Administradores</h2>
        <div className="usuarios-toolbar">
          <div className="toolbar-item">
            <label className="toolbar-label">Buscar</label>
            <input
              className="usuarios-search"
              placeholder="Buscar por ID, nombre o correo..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="toolbar-item">
            <label className="toolbar-label">Rol</label>
            <select 
              value={filterRol} 
              onChange={(e) => setFilterRol(e.target.value)} 
              className="filter-select"
            >
              <option value="Todos">Todos los roles</option>
              {roles
                .filter((r) => {
                  // Filtrar solo Admin (ID 1) y Vendedor (ID 3), excluir Cliente (ID 2)
                  const nombreRol = (r.nombre || "").toLowerCase();
                  return r.idRol === 1 || r.idRol === 3 || 
                         nombreRol === "admin" || nombreRol === "vendedor";
                })
                .map((r) => (
                  <option key={r.idRol} value={String(r.idRol)}>{r.nombre}</option>
                ))}
            </select>
          </div>

          <div className="toolbar-item">
            <label className="toolbar-label">Estado</label>
            <select value={filterActivo} onChange={(e) => setFilterActivo(e.target.value)} className="filter-select">
              <option value="Todos">Todos</option>
              <option value="Activos">Activos</option>
              <option value="Inactivos">Inactivos</option>
            </select>
          </div>

          <div className="toolbar-item">
            <label className="toolbar-label" style={{visibility: 'hidden'}}>Acción</label>
            <button
              onClick={() => {
                if (!showForm) {
                  // Si vamos a abrir el formulario, resetear todo para crear nuevo
                  setEditingUser(null);
                  resetForm();
                  setShowForm(true);
                } else {
                  // Si vamos a cerrar, solo cerrar
                  setShowForm(false);
                }
              }}
              className="btn-toggle-form"
            >
              {showForm ? "❌ Cancelar" : "👥 Crear Nuevo Admin"}
            </button>
          </div>
        </div>
      </div>

      {/* Mensajes */}
      {message && <div className="message success">{message}</div>}
      {error && <div className="message error">{error}</div>}

      {/* Formulario de crear/editar */}
      {showForm && (
        <div className="usuario-form-container">
          <h3>
            {editingUser ? "✏️ Editar Usuario" : "👥 Crear Nuevo Usuario"}
          </h3>

          <form onSubmit={handleSubmit} className="usuario-form">
            <div className="form-group">
              <label>Nombre Completo:</label>
              <input
                type="text"
                name="nombre"
                value={formData.nombre}
                onChange={handleChange}
                required
                placeholder="Ej: Juan Pérez García"
              />
            </div>

            <div className="form-group">
              <label>Correo Electrónico:</label>
              <input
                type="email"
                name="correo"
                value={formData.correo}
                onChange={handleChange}
                required
                placeholder="Ej: juan.perez@empresa.com"
                className={emailError ? "input-error" : ""}
              />
              {emailError && (
                <small className="error-message" style={{ color: '#ff6b6b', display: 'block', marginTop: '4px' }}>
                  {emailError}
                </small>
              )}
            </div>

            <div className="form-group">
              <label>Contraseña:</label>
              <input
                type="password"
                name="contrasena"
                value={formData.contrasena}
                onChange={handleChange}
                placeholder={
                  editingUser
                    ? "Dejar vacío para mantener la actual"
                    : "Mínimo 4 caracteres"
                }
                minLength={editingUser ? "0" : "4"}
              />
              {editingUser && (
                <small className="password-hint">
                  Dejar vacío para mantener la contraseña actual
                </small>
              )}
            </div>

            <div className="form-group">
              <label>Rol:</label>
              <select name="idRol" value={formData.idRol || 1} onChange={handleChange}>
                {roles.length === 0 ? (
                  <option value={1}>Administrador</option>
                ) : (
                  roles
                    .filter((r) => {
                      // Filtrar solo Admin (ID 1) y Vendedor (ID 3), excluir Cliente (ID 2)
                      const nombreRol = (r.nombre || "").toLowerCase();
                      return r.idRol === 1 || r.idRol === 3 || 
                             nombreRol === "admin" || nombreRol === "vendedor";
                    })
                    .map((r) => (
                      <option key={r.idRol} value={r.idRol}>{r.nombre}</option>
                    ))
                )}
              </select>
            </div>

            <div className="form-group">
              <label>Estado:</label>
              <select name="activo" value={formData.activo || 'S'} onChange={handleChange}>
                <option value="S">Activo</option>
                <option value="N">Inactivo</option>
              </select>
            </div>

            <div className="form-actions">
              <button type="submit" disabled={loading} className="btn-submit">
                {loading
                  ? "⏳ Procesando..."
                  : editingUser
                  ? "💾 Actualizar Usuario"
                  : "👥 Crear Usuario"}
              </button>
              <button type="button" onClick={resetForm} className="btn-cancel">
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Lista de usuarios */}
      <div className="usuarios-list">
        {
          (() => {
            // Determinar etiqueta de rol para el encabezado
            let roleLabel = "Administradores";
            if (filterRol && filterRol !== "Todos") {
              const found = roles.find((r) => String(r.idRol) === String(filterRol));
              roleLabel = found ? found.nombre : String(filterRol);
            }
            return <h3>📋 Usuarios {roleLabel} ({filteredUsuarios.length})</h3>;
          })()
        }

        {loading ? (
          <div className="loading">Cargando usuarios...</div>
        ) : usuarios.length === 0 ? (
          <div className="no-users">
            <p>No hay usuarios administradores registrados.</p>
          </div>
        ) : (
          <div className="usuarios-grid">
            {filteredUsuarios.map((usuario) => (
              <div key={usuario.idUsuario} className="usuario-card">
                <div className="usuario-info">
                  <h4 className="usuario-nombre">💠 {usuario.nombre}</h4>
                  <p className="usuario-email">📧 {usuario.correo}</p>
                  <p className="usuario-rol">
                    👑{" "}
                    <span className="rol-text">
                      {usuario.rol?.nombre || "Admin"}
                    </span>
                  </p>
                  <p style={{ marginTop: 6 }}>
                    <span className={`badge-estado ${usuario.activo === 'S' ? 'activo' : 'inactivo'}`}>
                      {usuario.activo === 'S' ? 'Activo' : 'Inactivo'}
                    </span>
                  </p>
                </div>
                <div className="usuario-actions">
                  <button
                    onClick={() => handleEdit(usuario)}
                    className="btn-edit"
                  >
                    ✏️ Editar
                  </button>
                  <button
                    onClick={() =>
                      handleDelete(usuario.idUsuario, usuario.nombre)
                    }
                    className="btn-delete"
                  >
                    🗑️ Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default GestionUsuarios;
