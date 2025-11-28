import React, { useState, useEffect } from 'react';
import './CatalogoProductos.css';
import { clienteService, carritoService } from '../../services/clienteService';
import axios from 'axios';

const CatalogoProductos = ({ onCarritoActualizado }) => {

  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [marcas, setMarcas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtroCategoria, setFiltroCategoria] = useState('');
  const [filtroMarca, setFiltroMarca] = useState('');
  const [filtroPrecio, setFiltroPrecio] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    cargarProductos();
    cargarMarcas();
  }, []);

  const cargarProductos = async () => {
    try {
      setLoading(true);
      setMensaje('');
      console.log('🔄 Cargando productos...');
      
      const data = await clienteService.obtenerProductos();
      console.log('📦 Respuesta del backend:', data);
      
      if (data.success) {
        setProductos(data.productos || []);
        setCategorias(data.categorias || []);
        console.log(`✅ ${data.productos?.length || 0} productos cargados`);
        
        if (!data.productos || data.productos.length === 0) {
          setMensaje('No hay productos disponibles en este momento');
        }
      } else {
        setMensaje(data.message || 'Error al cargar productos');
        console.error('❌ Error del backend:', data.message);
      }
    } catch (error) {
      console.error('💥 Error al cargar productos:', error);
      setMensaje(error.error || 'Error de conexión con el servidor');
      setProductos([]);
      setCategorias([]);
    } finally {
      setLoading(false);
    }
  };

  const cargarMarcas = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/marcas');
      setMarcas(response.data || []);
    } catch (error) {
      console.error('Error al cargar marcas:', error);
    }
  };

const agregarAlCarrito = (producto) => {
  try {
    carritoService.agregarAlCarrito(producto);

    // 🔥 ACTUALIZAR BADGE EN TIEMPO REAL
    if (onCarritoActualizado) {
      onCarritoActualizado();
    }

    setMensaje(`✅ ${producto.nombre} agregado al carrito`);
    setTimeout(() => setMensaje(''), 3000);
  } catch (error) {
    setMensaje(`❌ ${error.message}`);
    setTimeout(() => setMensaje(''), 3000);
  }
};


  const productosFiltrados = productos.filter(producto => {
    // Filtro por categoría
    const coincideCategoria = !filtroCategoria || producto.categoria === filtroCategoria;
    
    // Filtro por marca
    const marcaProducto = producto.marca?.nombre || producto.marca || '';
    const coincideMarca = !filtroMarca || marcaProducto === filtroMarca;
    
    // Filtro por rango de precio
    let coincidePrecio = true;
    if (filtroPrecio) {
      const precio = producto.precio || 0;
      switch (filtroPrecio) {
        case 'menos-100':
          coincidePrecio = precio < 100;
          break;
        case '100-500':
          coincidePrecio = precio >= 100 && precio <= 500;
          break;
        case '500-1000':
          coincidePrecio = precio > 500 && precio <= 1000;
          break;
        case 'mas-1000':
          coincidePrecio = precio > 1000;
          break;
        default:
          coincidePrecio = true;
      }
    }
    
    // Filtro por búsqueda
    const coincideBusqueda = !busqueda || 
      producto.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      (producto.descripcion && producto.descripcion.toLowerCase().includes(busqueda.toLowerCase()));
    
    return coincideCategoria && coincideMarca && coincidePrecio && coincideBusqueda;
  });

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Cargando productos...</p>
      </div>
    );
  }

  return (
    <div className="catalogo-productos">
      <div className="catalogo-header">
        <h1>🛍️ Catálogo de Productos</h1>
        <p>Encuentra los mejores productos electrónicos</p>
        
        {mensaje && (
          <div className={`mensaje ${mensaje.includes('✅') ? 'success' : 'error'}`}>
            {mensaje}
          </div>
        )}
        
        <div className="filtros">
          <div className="busqueda">
            <input
              type="text"
              placeholder="🔍 Buscar productos..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>
          
          <div className="filtro-categoria">
            <select 
              value={filtroCategoria} 
              onChange={(e) => setFiltroCategoria(e.target.value)}
            >
              <option value="">Todas las categorías</option>
              {categorias.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div className="filtro-marca">
            <select 
              value={filtroMarca} 
              onChange={(e) => setFiltroMarca(e.target.value)}
            >
              <option value="">Todas las marcas</option>
              {marcas.map(marca => (
                <option key={marca.idMarca} value={marca.nombre}>{marca.nombre}</option>
              ))}
            </select>
          </div>

          <div className="filtro-precio">
            <select 
              value={filtroPrecio} 
              onChange={(e) => setFiltroPrecio(e.target.value)}
            >
              <option value="">Todos los precios</option>
              <option value="menos-100">Menos de S/ 100</option>
              <option value="100-500">S/ 100 - S/ 500</option>
              <option value="500-1000">S/ 500 - S/ 1000</option>
              <option value="mas-1000">Más de S/ 1000</option>
            </select>
          </div>

          <button 
            onClick={cargarProductos}
            className="btn-recargar"
          >
            🔄 Recargar
          </button>
        </div>
      </div>

      <div className="productos-grid">
        {productosFiltrados.map(producto => (
          <div key={producto.id_producto} className="producto-card">
            <div className="producto-imagen">
              <img 
                src={producto.imagen_url} 
                alt={producto.nombre}
                onError={(e) => {
                  e.target.src = 'https://via.placeholder.com/300x200/667eea/white?text=Imagen+No+Disponible';
                }}
              />
              {producto.stock === 0 && (
                <div className="producto-agotado">Agotado</div>
              )}
            </div>
            
            <div className="producto-info">
              <h3>{producto.nombre}</h3>
              <p className="producto-descripcion">{producto.descripcion}</p>
              <p className="producto-categoria">📁 {producto.categoria}</p>
              
              <div className="producto-precio-stock">
                <span className="precio">S/ {producto.precio?.toFixed(2)}</span>
                <span className={`stock ${producto.stock === 0 ? 'agotado' : 'disponible'}`}>
                  {producto.stock === 0 ? '❌ Agotado' : `✅ Stock: ${producto.stock}`}
                </span>
              </div>

              <button
                className={`btn-agregar-carrito ${producto.stock === 0 ? 'disabled' : ''}`}
                onClick={() => agregarAlCarrito(producto)}
                disabled={producto.stock === 0}
              >
                {producto.stock === 0 ? 'Producto Agotado' : '🛒 Agregar al Carrito'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {productosFiltrados.length === 0 && !loading && (
        <div className="no-productos">
          <h3>No se encontraron productos</h3>
          <p>Intenta con otros términos de búsqueda o categorías</p>
          <button onClick={cargarProductos} className="btn-recargar">
            🔄 Recargar productos
          </button>
        </div>
      )}
    </div>
  );
};

export default CatalogoProductos;