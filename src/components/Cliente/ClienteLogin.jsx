import React, { useState } from 'react';
import './ClienteLogin.css';
import { clienteService } from '../../services/clienteService';

const ClienteLogin = ({ onLoginSuccess, onSwitchToRegistro }) => {
  const [credenciales, setCredenciales] = useState({
    correo: '',
    contrasena: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const resultado = await clienteService.login(credenciales);
      localStorage.setItem('cliente', JSON.stringify(resultado.cliente));
      localStorage.setItem('clienteToken', resultado.token);
      onLoginSuccess(resultado.cliente);
    } catch (error) {
      setError(error.error || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setCredenciales({
      ...credenciales,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="cliente-login">
      <div className="login-container">
        <h2>Iniciar Sesión - Cliente</h2>
        <form onSubmit={handleSubmit}>
          {error && <div className="error-message">{error}</div>}
          
          <div className="form-group">
            <label>Correo Electrónico</label>
            <input
              type="email"
              name="correo"
              value={credenciales.correo}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Contraseña</label>
            <input
              type="password"
              name="contrasena"
              value={credenciales.contrasena}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" disabled={loading}>
            {loading ? 'Iniciando Sesión...' : 'Iniciar Sesión'}
          </button>
        </form>

        <div className="switch-auth">
          <p>¿No tienes cuenta? 
            <button type="button" onClick={onSwitchToRegistro} className="link-button">
              Regístrate aquí
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default ClienteLogin;