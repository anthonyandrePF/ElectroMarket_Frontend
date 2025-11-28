import React, { useState, useEffect } from "react";
import "./LoginForm.css";

export default function LoginForm({ onLoginSuccess }) {
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [error, setError] = useState("");
  const [showRegistro, setShowRegistro] = useState(false);

  const [regData, setRegData] = useState({
    nombre: "",
    apellido: "",
    direccion: "",
    telefono: "",
    correo: "",
    contrasena: "",
    dni: "",
  });
  const [regError, setRegError] = useState("");

  // Estados para recuperación de contraseña
  const [showOlvidoContrasena, setShowOlvidoContrasena] = useState(false);
  const [recuperarEmail, setRecuperarEmail] = useState("");
  const [recuperarErrorMsg, setRecuperarErrorMsg] = useState("");
  const [recuperarStep, setRecuperarStep] = useState(1); // 1: email, 2: codigo, 3: nueva contraseña
  const [codigoVerificacion, setCodigoVerificacion] = useState("");
  const [nuevaContrasena, setNuevaContrasena] = useState("");
  const [confirmarContrasena, setConfirmarContrasena] = useState("");
  const [codigoEnviado, setCodigoEnviado] = useState(""); // Código enviado del backend (para pruebas)
  const [tiempoExpiracion, setTiempoExpiracion] = useState(0); // Contador en segundos
  const [codigoExpirado, setCodigoExpirado] = useState(false); // Estado de expiración

const handleLogin = async (e) => {
  e.preventDefault();
  setError("");

  try {
    const response = await fetch("http://localhost:8080/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ correo, contrasena }),
    });

    const data = await response.json();

    console.log("📥 DATA DEL BACKEND:", data);

    if (!response.ok || !data.success) {
      // Mostrar mensaje genérico e consistente para credenciales inválidas
      setError('Credenciales inválidas'); 
      return;
    }

    // ADMIN
    if (data.tipo === "ADMIN") {
      console.log("🟥 ES ADMIN");
      localStorage.setItem("tipoUsuario", "admin");
      localStorage.setItem("usuario", JSON.stringify(data.usuario));

      console.log("🟥 Guardado tipoUsuario = admin");
      onLoginSuccess(data.usuario, "admin");
      return;
    }

    // CLIENTE
    if (data.tipo === "CLIENTE") {
      console.log("🟩 ES CLIENTE");
      localStorage.setItem("tipoUsuario", "cliente");
      localStorage.setItem("cliente", JSON.stringify(data.cliente));

      console.log("🟩 Guardado tipoUsuario = cliente");
      onLoginSuccess(data.cliente, "cliente");
      return;
    }

    console.log("❌ data.tipo desconocido:", data.tipo);
    setError("Tipo de usuario desconocido.");

  } catch (err) {
    setError("Error al conectar con el servidor");
  }
};


  const handleRegistro = async (e) => {
    e.preventDefault();
    setError("");
    setRegError("");

    // Validaciones cliente-side antes de enviar
    const trimmed = Object.fromEntries(Object.entries(regData).map(([k,v])=>[k, typeof v === 'string' ? v.trim() : v]));
    const errors = [];
    if (!trimmed.nombre) errors.push('Nombre es obligatorio');
    if (!trimmed.apellido) errors.push('Apellido es obligatorio');
    if (!trimmed.direccion) errors.push('Dirección es obligatoria');
    if (!trimmed.telefono) errors.push('Teléfono es obligatorio');
    else if (!/^\d{6,9}$/.test(trimmed.telefono)) errors.push('Teléfono debe tener entre 6 y 9 dígitos numéricos');
    if (!trimmed.dni) errors.push('DNI es obligatorio');
    else if (!/^\d{8}$/.test(trimmed.dni)) errors.push('DNI debe tener exactamente 8 dígitos');
    if (!trimmed.correo) errors.push('Correo es obligatorio');
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed.correo)) errors.push('Correo con formato inválido');
    if (!trimmed.contrasena) errors.push('Contraseña es obligatoria');
    else if (trimmed.contrasena.length < 6) errors.push('Contraseña debe tener al menos 6 caracteres');

    if (errors.length) {
      setRegError(errors[0]);
      return;
    }
    try {
      const response = await fetch(
        "http://localhost:8080/api/auth/cliente/registro",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(regData),
        }
      );

      const data = await response.json();
      
      if (!response.ok || !data.success) {
        setError(data.message || "Error al registrar usuario");
        return;
      }

      alert("✅ El cliente ha sido registrado correctamente.");
      // Limpiar el formulario
      setRegData({
        nombre: "",
        apellido: "",
        direccion: "",
        telefono: "",
        correo: "",
        contrasena: "",
        dni: "",
      });
      setShowRegistro(false);
    } catch (error) {
      setError("Error de conexión con el servidor");
      console.error("Error al registrar:", error);
    }
  };

  const handleChange = (field, value) => {
    setRegData((prev) => ({ ...prev, [field]: value }));
  };

  // Hook para el countdown del código
  useEffect(() => {
    if (tiempoExpiracion === 0) return;

    const interval = setInterval(() => {
      setTiempoExpiracion((prev) => {
        if (prev <= 1) {
          setCodigoExpirado(true);
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [tiempoExpiracion]);

  // ============================================================
  //    HANDLERS PARA RECUPERACIÓN DE CONTRASEÑA
  // ============================================================

  const handleSolicitarCodigo = async (e) => {
    e.preventDefault();
    setRecuperarErrorMsg("");

    if (!recuperarEmail.trim()) {
      setRecuperarErrorMsg("⚠️ Ingresa tu correo electrónico");
      return;
    }

    try {
      const response = await fetch("http://localhost:8080/api/auth/recuperar-contrasena", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ correo: recuperarEmail }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setRecuperarErrorMsg(data.message || "Error al solicitar código");
        return;
      }

      setCodigoEnviado(data.codigoEnviado); // Guardar para pruebas
      setRecuperarStep(2); // Pasar al paso 2: ingresar código
      setRecuperarErrorMsg("");
      setTiempoExpiracion(30); // Inicia contador en 30 segundos
      setCodigoExpirado(false);
      setCodigoVerificacion(""); // Limpiar input de código
    } catch (error) {
      setRecuperarErrorMsg("❌ Error de conexión con el servidor");
    }
  };

  const handleVerificarCodigo = (e) => {
    e.preventDefault();
    setRecuperarErrorMsg("");

    if (codigoExpirado) {
      setRecuperarErrorMsg("⚠️ El código ha expirado. Por favor, solicita uno nuevo");
      return;
    }

    if (!codigoVerificacion.trim()) {
      setRecuperarErrorMsg("⚠️ Ingresa el código de 3 dígitos");
      return;
    }

    if (!codigoVerificacion.match(/^\d{3}$/)) {
      setRecuperarErrorMsg("⚠️ El código debe ser exactamente 3 dígitos");
      return;
    }

    // En prueba, cualquier código de 3 dígitos es válido
    setRecuperarStep(3); // Pasar al paso 3: nueva contraseña
    setRecuperarErrorMsg("");
  };

  const handleReenviarCodigo = async (e) => {
    e.preventDefault();
    setRecuperarErrorMsg("");

    try {
      const response = await fetch("http://localhost:8080/api/auth/recuperar-contrasena", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ correo: recuperarEmail }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setRecuperarErrorMsg(data.message || "Error al reenviar código");
        return;
      }

      setCodigoEnviado(data.codigoEnviado); // Guardar nuevo código
      setCodigoVerificacion(""); // Limpiar input
      setTiempoExpiracion(30); // Reiniciar contador
      setCodigoExpirado(false); // Marcar como vigente
      setRecuperarErrorMsg("");
    } catch (error) {
      setRecuperarErrorMsg("❌ Error de conexión con el servidor");
    }
  };

  const handleCambiarContrasena = async (e) => {
    e.preventDefault();
    setRecuperarErrorMsg("");

    if (codigoExpirado) {
      setRecuperarErrorMsg("⚠️ El código ha expirado. Solicita uno nuevo");
      return;
    }

    if (!nuevaContrasena.trim()) {
      setRecuperarErrorMsg("⚠️ Ingresa la nueva contraseña");
      return;
    }

    if (!confirmarContrasena.trim()) {
      setRecuperarErrorMsg("⚠️ Confirma la nueva contraseña");
      return;
    }

    if (nuevaContrasena !== confirmarContrasena) {
      setRecuperarErrorMsg("⚠️ Las contraseñas no coinciden");
      return;
    }

    try {
      const response = await fetch("http://localhost:8080/api/auth/cambiar-contrasena", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          correo: recuperarEmail,
          codigo: codigoVerificacion,
          nuevaContrasena: nuevaContrasena,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setRecuperarErrorMsg(data.message || "Error al cambiar contraseña");
        return;
      }

      alert("✅ Contraseña actualizada correctamente");
      // Limpiar y cerrar modal
      setShowOlvidoContrasena(false);
      setRecuperarStep(1);
      setRecuperarEmail("");
      setCodigoVerificacion("");
      setNuevaContrasena("");
      setConfirmarContrasena("");
      setRecuperarErrorMsg("");
    } catch (error) {
      setRecuperarErrorMsg("❌ Error de conexión con el servidor");
    }
  };

  const handleCerrarRecuperacion = () => {
    setShowOlvidoContrasena(false);
    setRecuperarStep(1);
    setRecuperarEmail("");
    setCodigoVerificacion("");
    setNuevaContrasena("");
    setConfirmarContrasena("");
    setRecuperarErrorMsg("");
    setCodigoEnviado("");
    setTiempoExpiracion(0);
    setCodigoExpirado(false);
  };

  return (
    <div className="login-bg">

      <div className="login-container fade-in">
        <h2 className="titulo-login">Iniciar Sesión</h2>

        <form onSubmit={handleLogin} className="form-login">
          <input
            type="email"
            placeholder="Correo electrónico"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Contraseña"
            value={contrasena}
            onChange={(e) => setContrasena(e.target.value)}
            required
          />

          <div className="olvido-contrasena-container">
            <button
              type="button"
              className="btn-olvido-contrasena"
              onClick={() => setShowOlvidoContrasena(true)}
            >
              ¿Olvidaste tu contraseña?
            </button>
          </div>

          <button type="submit" className="btn-login">
            Ingresar
          </button>

          {error && <p className="error">{error}</p>}
        </form>

        <div className="registro-texto">
          <p>¿No tienes cuenta?</p>
          <button
            className="btn-registro-link"
            onClick={() => setShowRegistro(true)}
          >
            Regístrate aquí
          </button>
        </div>
      </div>

      {showRegistro && (
        <div className="modal-bg fade-in">
          <div className="modal-registro slide-up">
            <h2 className="titulo-modal">Registro de Cliente</h2>

            <form noValidate onSubmit={handleRegistro} className="form-registro">
              {error && <p className="error">{error}</p>}
              <input
                type="text"
                placeholder="Nombre"
                value={regData.nombre}
                onChange={(e) => handleChange("nombre", e.target.value)}
                maxLength={100}
                required
              />

              <input
                type="text"
                placeholder="Apellido"
                value={regData.apellido}
                onChange={(e) => handleChange("apellido", e.target.value)}
                maxLength={100}
                required
              />

              <input
                type="text"
                placeholder="Dirección"
                value={regData.direccion}
                onChange={(e) => handleChange("direccion", e.target.value)}
                maxLength={200}
                required
              />

              <input
                type="tel"
                inputMode="numeric"
                placeholder="Teléfono"
                value={regData.telefono}
                onChange={(e) => handleChange("telefono", e.target.value.replace(/[^0-9]/g, ''))}
                maxLength={9}
                pattern="[0-9]{6,9}"
                title="Ingrese entre 6 y 9 dígitos numéricos"
                required
              />

              <input
                type="text"
                placeholder="DNI (8 dígitos)"
                value={regData.dni}
                onChange={(e) => handleChange("dni", e.target.value)}
                maxLength={8}
                pattern="\\d{8}"
                required
              />

              <input
                type="email"
                placeholder="Correo"
                value={regData.correo}
                onChange={(e) => handleChange("correo", e.target.value)}
                maxLength={100}
                required
              />

              <input
                type="password"
                placeholder="Contraseña"
                value={regData.contrasena}
                onChange={(e) => handleChange("contrasena", e.target.value)}
                minLength={6}
                required
              />

              <button type="submit" className="btn-registrar">
                Crear Cuenta
              </button>

              {regError && <p className="error">{regError}</p>}

              <button
                type="button"
                className="btn-cerrar"
                onClick={() => setShowRegistro(false)}
              >
                Cerrar
              </button>
            </form>
          </div>
        </div>
      )}

      {showOlvidoContrasena && (
        <div className="modal-bg fade-in">
          <div className="modal-recuperacion slide-up">
            <h2 className="titulo-modal">Recuperar Contraseña</h2>

            {recuperarStep === 1 && (
              <form onSubmit={handleSolicitarCodigo} className="form-recuperacion">
                <p className="paso-label">Paso 1: Ingresa tu correo electrónico</p>
                <input
                  type="email"
                  placeholder="Correo electrónico"
                  value={recuperarEmail}
                  onChange={(e) => setRecuperarEmail(e.target.value)}
                  required
                />
                <button type="submit" className="btn-siguiente">
                  Siguiente
                </button>
                {recuperarErrorMsg && <p className="error">{recuperarErrorMsg}</p>}
              </form>
            )}

            {recuperarStep === 2 && (
              <form onSubmit={handleVerificarCodigo} className="form-recuperacion">
                <p className="paso-label">
                  ✅ Se envió un código a: <strong>{recuperarEmail}</strong>
                </p>
                <p className="paso-label">Paso 2: Ingresa el código (3 dígitos)</p>

                {/* Mostrar contador de expiración */}
                <div className={`contador-expiracion ${codigoExpirado ? "expirado" : ""}`}>
                  <span className="tiempo-restante">
                    {codigoExpirado ? "⏰ Código expirado" : `⏱️ Expira en: ${tiempoExpiracion}s`}
                  </span>
                </div>

                {/* Botón para reenviar código */}
                <button
                  type="button"
                  className={`btn-reenviar-codigo ${codigoExpirado ? "activo" : "inactivo"}`}
                  onClick={handleReenviarCodigo}
                  disabled={!codigoExpirado}
                >
                  Reenviar Código
                </button>

                <div className="codigo-input-container">
                  <input
                    type="text"
                    placeholder="000"
                    maxLength="3"
                    value={codigoVerificacion}
                    onChange={(e) => setCodigoVerificacion(e.target.value)}
                    className="codigo-input"
                    required
                    disabled={codigoExpirado}
                  />
                </div>
                <p className="codigo-mostrado">
                  (Código de prueba: {codigoEnviado})
                </p>
                <button
                  type="submit"
                  className="btn-siguiente"
                  disabled={codigoExpirado}
                >
                  Verificar Código
                </button>
                {recuperarErrorMsg && <p className="error">{recuperarErrorMsg}</p>}
              </form>
            )}

            {recuperarStep === 3 && (
              <form onSubmit={handleCambiarContrasena} className="form-recuperacion">
                <p className="paso-label">Paso 3: Crea tu nueva contraseña</p>
                <input
                  type="password"
                  placeholder="Nueva contraseña"
                  value={nuevaContrasena}
                  onChange={(e) => setNuevaContrasena(e.target.value)}
                  required
                />
                <input
                  type="password"
                  placeholder="Confirmar contraseña"
                  value={confirmarContrasena}
                  onChange={(e) => setConfirmarContrasena(e.target.value)}
                  required
                />
                <button type="submit" className="btn-siguiente">
                  Actualizar Contraseña
                </button>
                {recuperarErrorMsg && <p className="error">{recuperarErrorMsg}</p>}
              </form>
            )}

            <button
              type="button"
              className="btn-cerrar-recuperacion"
              onClick={handleCerrarRecuperacion}
            >
              Cancelar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
