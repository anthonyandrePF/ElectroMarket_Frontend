import React, { useState, useEffect } from "react";
import "./App.css";
import ProductosList from "./components/Productos/ProductosList";
import ClientesList from "./components/Clientes/ClientesList";
import VentasList from "./components/Ventas/VentasList";
import LoginForm from "./components/Login/LoginForm";
import Dashboard from "./components/Dashboard/Dashboard";
import GestionUsuario from "./components/Usuarios/GestionUsuario";
import NavAdmin from "./components/Shared/NavAdmin";
import Nav from "./components/Shared/Nav";
import Footer from "./components/Shared/Footer";
// Importamos los componentes del cliente
import VistaCliente from "./components/Cliente/VistaCliente";
import ProveedoresList from "./components/Proveedores/ProveedoresList";
import { carritoService } from "./services/clienteService";

function App() {
  const [currentView, setCurrentView] = useState("inicio");
  const [vistaCliente, setVistaCliente] = useState("catalogo");
  const [cantidadCarrito, setCantidadCarrito] = useState(0);
  const [usuario, setUsuario] = useState(null);
  const [tipoUsuario, setTipoUsuario] = useState(null); // 'admin' o 'cliente'
  const [horaActual, setHoraActual] = useState("");
  const [frase, setFrase] = useState("Organiza tus ventas con estilo 🚀");

  // Frases motivacionales / informativas
  const frases = [
    "Organiza tus ventas con estilo 🚀",
    "Control total de tu negocio 💼",
    "Optimiza tu inventario en segundos ⚡",
    "Administra clientes con eficiencia 👥",
  ];

  // 🕒 Reloj en vivo
  useEffect(() => {
    const actualizarHora = () => {
      const fecha = new Date();
      const dias = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
      const meses = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

      const diaSemana = dias[fecha.getDay()];
      const dia = fecha.getDate();
      const mes = meses[fecha.getMonth()];

      let horas = fecha.getHours();
      const minutos = fecha.getMinutes().toString().padStart(2, "0");
      const ampm = horas >= 12 ? "p.m." : "a.m.";
      horas = ((horas + 11) % 12) + 1;

      const horaFormateada = `${horas}:${minutos} ${ampm}`;
      const fechaFormateada = `${diaSemana}, ${dia} de ${mes}`;

      setHoraActual(`${fechaFormateada} — ${horaFormateada} | Lima, Perú`);
    };

    actualizarHora();
    const interval = setInterval(actualizarHora, 1000);
    return () => clearInterval(interval);
  }, []);

  // Escuchar actualizaciones de usuario desde componentes hijos (por ejemplo VistaCliente)
  useEffect(() => {
    const handler = (e) => {
      const updated = e.detail;
      if (!updated) return;
      // Actualizar localStorage y estado global
      try {
        localStorage.setItem('cliente', JSON.stringify(updated));
      } catch (err) {
        // eslint-disable-next-line no-console
        console.warn('[App] no se pudo guardar cliente en localStorage', err);
      }
      setUsuario(updated);
      setTipoUsuario('cliente');
    };
    window.addEventListener('usuarioActualizado', handler);
    return () => window.removeEventListener('usuarioActualizado', handler);
  }, []);

  // Actualizar cantidad del carrito cuando cambia la vista del cliente
  useEffect(() => {
    if (tipoUsuario === 'cliente') {
      setCantidadCarrito(carritoService.obtenerCantidadTotal());
    }
  }, [vistaCliente, tipoUsuario]);

  // Frase rotatoria
  useEffect(() => {
    const interval = setInterval(() => {
      setFrase(frases[Math.floor(Math.random() * frases.length)]);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const savedUser = localStorage.getItem("usuario");
    const savedCliente = localStorage.getItem("cliente");
    const savedTipo = localStorage.getItem("tipoUsuario");

 if (savedTipo === "admin" && savedUser) {
  setUsuario(JSON.parse(savedUser));
  setTipoUsuario("admin");
} 
  
if (savedTipo === "cliente" && savedCliente) {
  setUsuario(JSON.parse(savedCliente));
  setTipoUsuario("cliente");
}

  }, []);

const handleLoginSuccess = (usuarioData, tipo) => {
  console.log("🟦 handleLoginSuccess() recibió:", usuarioData, "tipo:", tipo);

  setUsuario(usuarioData);
  setTipoUsuario(tipo);
  setCurrentView("inicio");
};



  const handleLogout = () => {
    localStorage.removeItem("usuario");
    localStorage.removeItem("cliente");
    localStorage.removeItem("tipoUsuario");
    localStorage.removeItem("carrito");
    setUsuario(null);
    setTipoUsuario(null);
    setCurrentView("inicio");
  };

  const renderContent = () => {
    if (!usuario) {
      return <LoginForm onLoginSuccess={handleLoginSuccess} />;
    }

    // Si es cliente, mostrar vista especial del cliente
    if (tipoUsuario === "cliente") {
      return (
        <VistaCliente 
          cliente={usuario} 
          onLogout={handleLogout}
          vistaActual={vistaCliente}
          onVistaChange={setVistaCliente}
          onCarritoActualizado={() => setCantidadCarrito(carritoService.obtenerCantidadTotal())}
        />
      );
    }

    // Si es admin, mostrar el sistema administrativo normal
    switch (currentView) {
      case "dashboard":
        return <Dashboard />;
      case "productos":
        return <ProductosList />;
      case "proveedores":
        return <ProveedoresList />;
      case "clientes":
        return <ClientesList />;
      case "ventas":
        return <VentasList />;
      case "usuarios":
        return <GestionUsuario />;
      default:
        return (
          <div className="welcome-container">
            <div className="welcome-card">
              <h2 className="welcome-title">
                ¡Hola, <span>{usuario.nombre}</span>! 👋
              </h2>
              <p className="welcome-text">{frase}</p>

              {/* Animación tipo escritura */}
              <div className="welcome-animation">
                <p className="typing-text">
                  ⚡ Sistema rápido, intuitivo y moderno ⚡
                </p>
              </div>

              {/* Fecha y hora */}
              <p className="welcome-time">{horaActual}</p>
            </div>
          </div>
        );
    }
  };

if (tipoUsuario === "cliente" && usuario) {
  return (
    <div className="App">
      <VistaCliente 
        cliente={usuario} 
        onLogout={handleLogout}
        vistaActual={vistaCliente}
        onVistaChange={setVistaCliente}
        onCarritoActualizado={() => setCantidadCarrito(carritoService.obtenerCantidadTotal())}
        nav={
          <Nav 
            vistaActual={vistaCliente}
            onVistaChange={setVistaCliente}
            cantidadCarrito={cantidadCarrito}
          />
        }
      />
    </div>
  );
}


  return (
    <div className="App">
      {usuario ? (
        <>
          {/* HEADER SOLO PARA ADMIN */}
          <header className="app-header">
            <div className="header-content">
              <div className="header-title">
                <h1 className="text-fluor hover-grow">🏪 ElectroMarket</h1>
                <p>Sistema de Gestión de Ventas (Admin)</p>
              </div>
              <div className="user-info">
                <span>Bienvenido, {usuario.nombre}</span>
                <button onClick={handleLogout} className="logout-btn">
                  Cerrar Sesión
                </button>
              </div>
            </div>
          </header>

          {/* NAVBAR SOLO PARA ADMIN */}
          <NavAdmin 
            vistaActual={currentView}
            onVistaChange={setCurrentView}
          />

          <main className="main-content">
            {renderContent()}
          </main>
          
          <Footer />
        </>
      ) : (
        renderContent()
      )}
    </div>
  );
}

export default App;