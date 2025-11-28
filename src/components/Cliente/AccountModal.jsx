import React, { useState, useEffect } from 'react';
import './AccountModal.css';

const AccountModal = ({ open, onClose, cliente, onSave }) => {
  const [form, setForm] = useState({});
  const [errors, setErrors] = useState({});
  const [validatingTelefono, setValidatingTelefono] = useState(false);
  const [showCambiarContrasena, setShowCambiarContrasena] = useState(false);
  const [contrasenaData, setContrasenaData] = useState({
    contrasenaActual: '',
    nuevaContrasena: '',
    confirmarContrasena: ''
  });
  const [contrasenaErrors, setContrasenaErrors] = useState({});
  const [cambiandoContrasena, setCambiandoContrasena] = useState(false);

  useEffect(() => {
    // Asegurar que el DNI se mapee correctamente y que todos los valores sean strings
    if (cliente) {
      const findDni = (obj) => {
        if (!obj) return undefined;
        const keys = [
          'dni', 'dni_cliente', 'dniCliente', 'numeroDocumento', 'numero_documento', 'documento', 'numero_doc', 'nroDocumento', 'nro_documento'
        ];
        for (const k of keys) if (obj[k] != null) return obj[k];
        // buscar por clave que contenga 'dni'
        for (const k of Object.keys(obj)) if (k.toLowerCase().includes('dni') && obj[k] != null) return obj[k];
        // buscar en un nivel anidado
        for (const k of Object.keys(obj)) {
          const val = obj[k];
          if (val && typeof val === 'object') {
            for (const kk of Object.keys(val)) if (kk.toLowerCase().includes('dni') && val[kk] != null) return val[kk];
          }
        }
        return undefined;
      };

      let dniFromAlt = findDni(cliente);
      // Si no encontró dni en la prop, intentar fallback a localStorage
      if (dniFromAlt == null) {
        try {
          const raw = localStorage.getItem('cliente');
          if (raw) {
            const stored = JSON.parse(raw);
            const found = findDni(stored);
            if (found != null) dniFromAlt = found;
            // eslint-disable-next-line no-console
            console.log('[AccountModal] fallback localStorage.cliente ->', stored, 'dniFound:', found);
          }
        } catch (err) {
          // eslint-disable-next-line no-console
          console.warn('[AccountModal] error parsing localStorage.cliente', err);
        }
      }

      // DEBUG: imprimir cliente y el dni detectado
      // eslint-disable-next-line no-console
      console.log('[AccountModal] cliente prop:', cliente, '-> dniDetected:', dniFromAlt);
      setForm({ ...cliente, dni: dniFromAlt != null ? String(dniFromAlt) : '' });
    } else {
      setForm({});
    }
    setErrors({});
    setShowCambiarContrasena(false);
    setContrasenaData({
      contrasenaActual: '',
      nuevaContrasena: '',
      confirmarContrasena: ''
    });
    setContrasenaErrors({});
  }, [cliente, open]);

  if (!open) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    let v = value;

    // Nombre y apellido: eliminar dígitos
    if (name === 'nombre' || name === 'apellido') {
      v = v.replace(/[0-9]/g, '');
    }

    // Teléfono: solo dígitos y máximo 9
    if (name === 'telefono') {
      v = v.replace(/\D/g, '').slice(0, 9);
    }

    // DNI: solo dígitos y máximo 8
    if (name === 'dni') {
      v = v.replace(/\D/g, '').slice(0, 8);
    }

    setForm((f) => ({ ...f, [name]: v }));
    // Validar de forma asíncrona sin bloquear
    validateField(name, v).catch(err => {
      // eslint-disable-next-line no-console
      console.warn('Error en validación:', err);
    });
  };

  const validateField = async (name, value) => {
    let msg = '';
    if (name === 'nombre' || name === 'apellido') {
      if (!value || !/^[A-Za-zÁÉÍÓÚÑáéíóúñ ]+$/.test(value)) {
        msg = 'Solo letras y espacios (sin números)';
      }
    }

    if (name === 'telefono') {
      if (value && !/^9\d{8}$/.test(value)) {
        msg = 'Teléfono debe ser 9 dígitos y comenzar con 9';
      } else if (value && value.length === 9 && value.startsWith('9')) {
        // Validar que el teléfono no esté en uso por otro cliente (solo si es diferente al actual)
        const telefonoActual = cliente?.telefono || '';
        if (value !== telefonoActual) {
          setValidatingTelefono(true);
          try {
            // Verificar si el teléfono ya está en uso
            const response = await fetch(`http://localhost:8080/api/clientes/buscar-telefono?telefono=${encodeURIComponent(value)}`);
            if (response.ok) {
              const clienteExistente = await response.json();
              // Si existe un cliente con ese teléfono y no es el actual, mostrar error
              const idActual = cliente?.id_cliente ?? cliente?.idCliente ?? cliente?.id;
              const idExistente = clienteExistente?.id_cliente ?? clienteExistente?.idCliente ?? clienteExistente?.id;
              if (clienteExistente && idExistente !== idActual) {
                msg = 'Este teléfono ya está registrado por otro cliente';
              }
            }
          } catch (error) {
            // Si hay error en la verificación, no bloquear (el backend lo validará)
            // eslint-disable-next-line no-console
            console.warn('Error al verificar teléfono:', error);
          } finally {
            setValidatingTelefono(false);
          }
        }
      }
    }

    // DNI no se puede modificar, pero validamos formato por si acaso
    if (name === 'dni') {
      if (value && !/^\d{8}$/.test(value)) {
        msg = 'DNI debe tener 8 dígitos';
      }
    }

    if (name === 'correo') {
      if (!value || value.trim() === '') {
        msg = 'El correo es obligatorio';
      } else if (!/^[A-Za-z0-9+_.-]+@(.+)$/.test(value)) {
        msg = 'Formato de correo electrónico inválido';
      } else if (value && value.trim() !== '') {
        // Validar que el correo no esté en uso por otro cliente o usuario (solo si es diferente al actual)
        const correoActual = cliente?.correo || '';
        if (value.toLowerCase() !== correoActual.toLowerCase()) {
          // Verificar si el correo ya está en uso
          fetch(`http://localhost:8080/api/clientes/buscar?correo=${encodeURIComponent(value)}`)
            .then(response => {
              if (response.ok) {
                return response.json().then(clienteExistente => {
                  const idActual = cliente?.id_cliente ?? cliente?.idCliente ?? cliente?.id;
                  const idExistente = clienteExistente?.id_cliente ?? clienteExistente?.idCliente ?? clienteExistente?.id;
                  if (clienteExistente && idExistente !== idActual) {
                    setErrors((prev) => ({ ...prev, correo: 'Este correo ya está registrado por otro cliente' }));
                  }
                });
              }
            })
            .catch(() => {
              // Si hay error, el backend lo validará
            });
        }
      }
    }

    // DNI no se puede modificar, solo validar formato si se intenta cambiar (aunque esté deshabilitado)
    if (name === 'dni') {
      if (value && !/^\d{8}$/.test(value)) {
        msg = 'DNI debe tener 8 dígitos';
      }
    }

    setErrors((prev) => ({ ...prev, [name]: msg }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validar todos los campos antes de enviar (excepto DNI que no se puede modificar)
    const currentErrors = {};
    
    if (!form.nombre || !/^[A-Za-zÁÉÍÓÚÑáéíóúñ ]+$/.test(form.nombre)) {
      currentErrors.nombre = 'Solo letras y espacios (sin números)';
    }
    if (form.apellido && !/^[A-Za-zÁÉÍÓÚÑáéíóúñ ]+$/.test(form.apellido)) {
      currentErrors.apellido = 'Solo letras y espacios (sin números)';
    }
    if (form.telefono && !/^9\d{8}$/.test(form.telefono)) {
      currentErrors.telefono = 'Teléfono debe ser 9 dígitos y comenzar con 9';
    }
    // DNI no se valida porque no se puede modificar
    if (!form.correo || form.correo.trim() === '') {
      currentErrors.correo = 'El correo es obligatorio';
    } else if (!/^[A-Za-z0-9+_.-]+@(.+)$/.test(form.correo)) {
      currentErrors.correo = 'Formato de correo electrónico inválido';
    }

    setErrors(currentErrors);

    const hasError = Object.keys(currentErrors).length > 0;
    if (hasError) {
      // Evitar enviar si hay errores
      return;
    }

    // Payload limpio: incluir correo ahora que está habilitado, pero NO incluir DNI (no se puede modificar)
    const payload = {
      nombre: form.nombre,
      apellido: form.apellido,
      telefono: form.telefono,
      direccion: form.direccion,
      correo: form.correo,
      // NO incluir DNI: no se puede modificar
    };

    // eslint-disable-next-line no-console
    console.log('[AccountModal] Enviando payload:', payload);
    onSave && onSave(payload);
  };

  const handleContrasenaChange = (e) => {
    const { name, value } = e.target;
    setContrasenaData((prev) => ({ ...prev, [name]: value }));
    
    // Limpiar error del campo cuando el usuario empiece a escribir
    if (contrasenaErrors[name]) {
      setContrasenaErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleCambiarContrasena = async (e) => {
    e.preventDefault();
    setContrasenaErrors({});
    setCambiandoContrasena(true);

    const newErrors = {};

    // Validaciones
    if (!contrasenaData.contrasenaActual || contrasenaData.contrasenaActual.trim() === '') {
      newErrors.contrasenaActual = 'La contraseña actual es requerida';
    }

    if (!contrasenaData.nuevaContrasena || contrasenaData.nuevaContrasena.trim() === '') {
      newErrors.nuevaContrasena = 'La nueva contraseña es requerida';
    } else if (contrasenaData.nuevaContrasena.length < 6) {
      newErrors.nuevaContrasena = 'La nueva contraseña debe tener al menos 6 caracteres';
    }

    if (!contrasenaData.confirmarContrasena || contrasenaData.confirmarContrasena.trim() === '') {
      newErrors.confirmarContrasena = 'Debe confirmar la nueva contraseña';
    } else if (contrasenaData.nuevaContrasena !== contrasenaData.confirmarContrasena) {
      newErrors.confirmarContrasena = 'Las contraseñas no coinciden';
    }

    if (contrasenaData.contrasenaActual === contrasenaData.nuevaContrasena) {
      newErrors.nuevaContrasena = 'La nueva contraseña debe ser diferente a la actual';
    }

    setContrasenaErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      setCambiandoContrasena(false);
      return;
    }

    try {
      const id = cliente?.id_cliente ?? cliente?.idCliente ?? cliente?.id;
      if (!id) {
        alert('Error: no se pudo determinar el id del cliente');
        setCambiandoContrasena(false);
        return;
      }

      const response = await fetch(`http://localhost:8080/api/clientes/${id}/cambiar-contrasena`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contrasenaActual: contrasenaData.contrasenaActual,
          nuevaContrasena: contrasenaData.nuevaContrasena,
          confirmarContrasena: contrasenaData.confirmarContrasena
        })
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setContrasenaErrors({ general: data.message || 'Error al cambiar contraseña' });
        setCambiandoContrasena(false);
        return;
      }

      alert('✅ Contraseña actualizada exitosamente');
      setShowCambiarContrasena(false);
      setContrasenaData({
        contrasenaActual: '',
        nuevaContrasena: '',
        confirmarContrasena: ''
      });
      setContrasenaErrors({});
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Error al cambiar contraseña:', error);
      setContrasenaErrors({ general: 'Error de conexión con el servidor' });
    } finally {
      setCambiandoContrasena(false);
    }
  };

  return (
    <div className="am-backdrop" onClick={onClose}>
      <div className="am-modal" onClick={(e) => e.stopPropagation()}>
        <div className="am-header">
          <h2>Configuración de Cuenta</h2>
          <button className="am-close" onClick={onClose}>&times;</button>
        </div>

        <form className="am-form" onSubmit={handleSubmit}>
          <div className="am-row am-row-split">
            <div>
              <label>Nombres</label>
              <input name="nombre" value={form.nombre || ''} onChange={handleChange} />
              {errors.nombre && <small className="am-error">{errors.nombre}</small>}
            </div>
            <div>
              <label>Apellidos</label>
              <input name="apellido" value={form.apellido || ''} onChange={handleChange} />
              {errors.apellido && <small className="am-error">{errors.apellido}</small>}
            </div>
          </div>

          <div className="am-row">
            <label>Teléfono</label>
            <input 
              name="telefono" 
              value={form.telefono || ''} 
              onChange={handleChange} 
              maxLength={9} 
              placeholder="9XXXXXXXX"
              disabled={validatingTelefono}
            />
            {validatingTelefono && <small style={{ color: '#666', fontSize: '0.85em' }}>Verificando...</small>}
            {errors.telefono && <small className="am-error">{errors.telefono}</small>}
          </div>

          <div className="am-row">
            <label>Dirección</label>
            <input name="direccion" value={form.direccion || ''} onChange={handleChange} />
          </div>

          <div className="am-row">
            <label>DNI</label>
            <input
              name="dni"
              value={String(form.dni || '')}
              disabled
              className="am-disabled am-disabled-highlight"
              style={{ background: '#eceff1', borderColor: '#cfcfcf', color: '#222' }}
              placeholder="12345678"
            />
            <small style={{ color: '#666', fontSize: '0.85em' }}>El DNI no se puede modificar</small>
          </div>

          <div className="am-row">
            <label>Correo</label>
            <input
              name="correo"
              type="email"
              value={form.correo || ''}
              onChange={handleChange}
              placeholder="ejemplo@correo.com"
              className={errors.correo ? 'am-input-error' : ''}
            />
            {errors.correo && <small className="am-error">{errors.correo}</small>}
          </div>

          <div className="am-row">
            <div style={{ width: '100%', borderTop: '1px solid #e0e0e0', paddingTop: '1rem', marginTop: '1rem' }}>
              <button
                type="button"
                onClick={() => setShowCambiarContrasena(!showCambiarContrasena)}
                style={{
                  background: 'transparent',
                  border: '1px solid #2196F3',
                  color: '#2196F3',
                  padding: '0.5rem 1rem',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '0.9rem'
                }}
              >
                {showCambiarContrasena ? '✕ Cancelar cambio de contraseña' : '🔒 Cambiar contraseña'}
              </button>
            </div>
          </div>

          {showCambiarContrasena && (
            <div className="am-cambiar-contrasena-section">
              <h3 style={{ marginBottom: '1rem', color: '#333', fontSize: '1.1rem' }}>Cambiar Contraseña</h3>
              
              {contrasenaErrors.general && (
                <div style={{ 
                  background: '#ffebee', 
                  color: '#c62828', 
                  padding: '0.75rem', 
                  borderRadius: '4px', 
                  marginBottom: '1rem',
                  fontSize: '0.9rem'
                }}>
                  {contrasenaErrors.general}
                </div>
              )}

              <div className="am-row">
                <label>Contraseña Actual</label>
                <input
                  name="contrasenaActual"
                  type="password"
                  value={contrasenaData.contrasenaActual}
                  onChange={handleContrasenaChange}
                  placeholder="Ingresa tu contraseña actual"
                  className={contrasenaErrors.contrasenaActual ? 'am-input-error' : ''}
                />
                {contrasenaErrors.contrasenaActual && (
                  <small className="am-error">{contrasenaErrors.contrasenaActual}</small>
                )}
              </div>

              <div className="am-row">
                <label>Nueva Contraseña</label>
                <input
                  name="nuevaContrasena"
                  type="password"
                  value={contrasenaData.nuevaContrasena}
                  onChange={handleContrasenaChange}
                  placeholder="Mínimo 6 caracteres"
                  className={contrasenaErrors.nuevaContrasena ? 'am-input-error' : ''}
                />
                {contrasenaErrors.nuevaContrasena && (
                  <small className="am-error">{contrasenaErrors.nuevaContrasena}</small>
                )}
              </div>

              <div className="am-row">
                <label>Confirmar Nueva Contraseña</label>
                <input
                  name="confirmarContrasena"
                  type="password"
                  value={contrasenaData.confirmarContrasena}
                  onChange={handleContrasenaChange}
                  placeholder="Confirma tu nueva contraseña"
                  className={contrasenaErrors.confirmarContrasena ? 'am-input-error' : ''}
                />
                {contrasenaErrors.confirmarContrasena && (
                  <small className="am-error">{contrasenaErrors.confirmarContrasena}</small>
                )}
              </div>

              <div className="am-row" style={{ marginTop: '1rem' }}>
                <button
                  type="button"
                  onClick={handleCambiarContrasena}
                  disabled={cambiandoContrasena}
                  style={{
                    background: cambiandoContrasena ? '#ccc' : '#4CAF50',
                    color: 'white',
                    border: 'none',
                    padding: '0.75rem 1.5rem',
                    borderRadius: '4px',
                    cursor: cambiandoContrasena ? 'not-allowed' : 'pointer',
                    fontSize: '1rem',
                    fontWeight: '600'
                  }}
                >
                  {cambiandoContrasena ? 'Cambiando...' : 'Cambiar Contraseña'}
                </button>
              </div>
            </div>
          )}

          <div className="am-actions">
            <button type="button" className="am-btn am-btn-secondary" onClick={onClose}>Cancelar</button>
            <button type="submit" className="am-btn am-btn-primary">Guardar cambios</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AccountModal;
