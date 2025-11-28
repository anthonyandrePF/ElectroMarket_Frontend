import React, { useState } from 'react';
import './ClienteRegistro.css';
import { clienteService } from '../../services/clienteService';

const ClienteRegistro = ({ onRegistroSuccess, onSwitchToLogin }) => {
  const [clienteData, setClienteData] = useState({
    nombre: '',
    correo: '',
    contrasena: '',
    confirmarContrasena: '',
    dni: '',
    direccion: '',
    telefono: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const validateForm = (data) => {
    const errors = {};
    
    // Validar nombre (solo letras y espacios)
    if (!data.nombre.trim()) {
      errors.nombre = 'El nombre es obligatorio';
    } else if (data.nombre.trim().length < 3) {
      errors.nombre = 'El nombre debe tener al menos 3 caracteres';
    } else if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(data.nombre)) {
      errors.nombre = 'El nombre solo puede contener letras';
    }

    // Validar correo
    if (!data.correo.trim()) {
      errors.correo = 'El correo es obligatorio';
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(data.correo.trim())) {
        errors.correo = 'Ingresa un correo electrónico válido';
      }
    }

    // Validar contraseña (mínimo 6 caracteres, letras y números)
    if (!data.contrasena) {
      errors.contrasena = 'La contraseña es obligatoria';
    } else {
      if (data.contrasena.length < 6) {
        errors.contrasena = 'La contraseña debe tener al menos 6 caracteres';
      } else {
        const passwordRegex = /^(?=.*[a-zA-Z])(?=.*\d).+$/;
        if (!passwordRegex.test(data.contrasena)) {
          errors.contrasena = 'Debe incluir letras y números';
        }
      }
    }

    // Validar confirmación de contraseña
    if (!data.confirmarContrasena) {
      errors.confirmarContrasena = 'Debes confirmar tu contraseña';
    } else if (data.contrasena !== data.confirmarContrasena) {
      errors.confirmarContrasena = 'Las contraseñas no coinciden';
    }

    // Validar DNI (exactamente 8 dígitos)
    if (!data.dni.trim()) {
      errors.dni = 'El DNI es obligatorio';
    } else {
      const dniRegex = /^\d{8}$/;
      if (!dniRegex.test(data.dni.trim())) {
        errors.dni = 'El DNI debe tener exactamente 8 dígitos numéricos';
      }
    }

    // Validar dirección
    if (!data.direccion.trim()) {
      errors.direccion = 'La dirección es obligatoria';
    } else if (data.direccion.trim().length < 5) {
      errors.direccion = 'La dirección debe tener al menos 5 caracteres';
    }

    // Validar teléfono (Perú: debe empezar con 9 y tener exactamente 9 dígitos)
    if (!data.telefono.trim()) {
      errors.telefono = 'El teléfono es obligatorio';
    } else {
      const phoneRegex = /^9\d{8}$/;
      if (!phoneRegex.test(data.telefono.trim())) {
        errors.telefono = 'El teléfono debe empezar con 9 y tener exactamente 9 dígitos';
      }
    }

    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    const validationErrors = validateForm(clienteData);
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      setError('Por favor corrige los campos marcados.');
      setLoading(false);
      return;
    }
    setFieldErrors({});

    try {
      const { confirmarContrasena, ...datosEnvio } = clienteData;
      const response = await clienteService.registrar(datosEnvio);
      
      // Si el registro fue exitoso
      if (response.success) {
        setSuccess(response.message || 'Cliente registrado exitosamente');
        // Limpiar el formulario
        setClienteData({
          nombre: '',
          correo: '',
          contrasena: '',
          confirmarContrasena: '',
          dni: '',
          direccion: '',
          telefono: ''
        });
        setFieldErrors({});
        // Llamar al callback después de un breve delay para mostrar el mensaje
        setTimeout(() => {
          onRegistroSuccess();
        }, 1500);
      } else {
        setError(response.message || 'Error al registrar cliente');
      }
    } catch (error) {
      setError(error.error || error.message || 'Error al registrar cliente');
    } finally {
      setLoading(false);
    }
  };

  const handleNumericInput = (value, maxLength) => value.replace(/\D/g, '').slice(0, maxLength);

  const handleLettersOnly = (value) => value.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑ\s]/g, '');

  const handleChange = (e) => {
    setClienteData({
      ...clienteData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="cliente-registro">
      <div className="registro-container">
        <h2>Registro de Cliente</h2>
        <form onSubmit={handleSubmit}>
          {error && <div className="error-message">{error}</div>}
          {success && <div className="success-message">{success}</div>}
          
          <div className="form-group">
            <label>Nombre Completo *</label>
            <input
              type="text"
              name="nombre"
              value={clienteData.nombre}
              onChange={(e) => {
                const value = handleLettersOnly(e.target.value);
                setClienteData((prev) => ({ ...prev, nombre: value }));
              }}
              onKeyDown={(e) => {
                if (
                  !['Backspace', 'Tab', 'ArrowLeft', 'ArrowRight', 'Delete', ' '].includes(e.key) &&
                  !/^[a-zA-ZáéíóúÁÉÍÓÚñÑ]$/.test(e.key)
                ) {
                  e.preventDefault();
                }
              }}
              className={fieldErrors.nombre ? 'input-error' : ''}
              required
            />
            {fieldErrors.nombre && <span className="field-error">{fieldErrors.nombre}</span>}
          </div>

          <div className="form-group">
            <label>Correo Electrónico *</label>
            <input
              type="email"
              name="correo"
              value={clienteData.correo}
              onChange={handleChange}
              className={fieldErrors.correo ? 'input-error' : ''}
              required
            />
            {fieldErrors.correo && <span className="field-error">{fieldErrors.correo}</span>}
          </div>

          <div className="form-group">
            <label>Contraseña *</label>
            <input
              type="password"
              name="contrasena"
              value={clienteData.contrasena}
              onChange={handleChange}
              className={fieldErrors.contrasena ? 'input-error' : ''}
              required
            />
            {fieldErrors.contrasena && <span className="field-error">{fieldErrors.contrasena}</span>}
          </div>

          <div className="form-group">
            <label>Confirmar Contraseña *</label>
            <input
              type="password"
              name="confirmarContrasena"
              value={clienteData.confirmarContrasena}
              onChange={handleChange}
              className={fieldErrors.confirmarContrasena ? 'input-error' : ''}
              required
            />
            {fieldErrors.confirmarContrasena && (
              <span className="field-error">{fieldErrors.confirmarContrasena}</span>
            )}
          </div>

          <div className="form-group">
            <label>DNI *</label>
            <input
              type="text"
              name="dni"
              value={clienteData.dni}
              inputMode="numeric"
              pattern="\d{8}"
              onChange={(e) => {
                const value = handleNumericInput(e.target.value, 8);
                setClienteData((prev) => ({ ...prev, dni: value }));
              }}
              onKeyDown={(e) => {
                if (
                  !['Backspace', 'Tab', 'ArrowLeft', 'ArrowRight', 'Delete'].includes(e.key) &&
                  !/^\d$/.test(e.key)
                ) {
                  e.preventDefault();
                }
              }}
              onPaste={(e) => {
                e.preventDefault();
                const paste = e.clipboardData.getData('text');
                const value = handleNumericInput(paste, 8);
                setClienteData((prev) => ({ ...prev, dni: value }));
              }}
              className={fieldErrors.dni ? 'input-error' : ''}
              maxLength={8}
              required
            />
            {fieldErrors.dni && <span className="field-error">{fieldErrors.dni}</span>}
          </div>

          <div className="form-group">
            <label>Dirección *</label>
            <input
              type="text"
              name="direccion"
              value={clienteData.direccion}
              onChange={handleChange}
              className={fieldErrors.direccion ? 'input-error' : ''}
              required
            />
            {fieldErrors.direccion && <span className="field-error">{fieldErrors.direccion}</span>}
          </div>

          <div className="form-group">
            <label>Teléfono (Perú: 9XXXXXXXX) *</label>
            <input
              type="tel"
              name="telefono"
              value={clienteData.telefono}
              inputMode="numeric"
              onChange={(e) => {
                let value = e.target.value.replace(/\D/g, '').slice(0, 9);
                // Solo permitir si está vacío o empieza con 9
                if (value.length === 0 || value[0] === '9') {
                  setClienteData((prev) => ({ ...prev, telefono: value }));
                } else if (value[0] !== '9' && value.length > 0) {
                  // Si no empieza con 9, no hacer nada (rechazar el cambio)
                  return;
                }
              }}
              onKeyDown={(e) => {
                if (
                  !['Backspace', 'Tab', 'ArrowLeft', 'ArrowRight', 'Delete'].includes(e.key) &&
                  !/^\d$/.test(e.key)
                ) {
                  e.preventDefault();
                }
              }}
              onPaste={(e) => {
                e.preventDefault();
                let paste = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 9);
                // Solo aceptar si empieza con 9
                if (paste.length > 0 && paste[0] === '9') {
                  setClienteData((prev) => ({ ...prev, telefono: paste }));
                }
              }}
              className={fieldErrors.telefono ? 'input-error' : ''}
              maxLength={9}
              placeholder="9XXXXXXXX"
              required
            />
            {fieldErrors.telefono && <span className="field-error">{fieldErrors.telefono}</span>}
          </div>

          <button type="submit" disabled={loading}>
            {loading ? 'Registrando...' : 'Registrarse'}
          </button>
        </form>

        <div className="switch-auth">
          <p>¿Ya tienes cuenta? 
            <button type="button" onClick={onSwitchToLogin} className="link-button">
              Inicia sesión aquí
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default ClienteRegistro;