import { clienteProductoService, clienteVentaService } from './clienteApi';

export const clienteService = {
  // Login de cliente (usa el api.js original para auth)
  login: async (credenciales) => {
    try {
      const response = await fetch('http://localhost:8080/api/auth/cliente/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credenciales),
      });
      const data = await response.json();
      return data;
    } catch (error) {
      throw { error: 'Error de conexión' };
    }
  },

  // Registrar nuevo cliente
  registrar: async (clienteData) => {
    try {
      const response = await fetch('http://localhost:8080/api/auth/cliente/registro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(clienteData),
      });
      const data = await response.json();
      
      // Verificar si la respuesta indica error
      if (!response.ok || !data.success) {
        throw { 
          error: data.message || 'Error al registrar cliente',
          success: false 
        };
      }
      
      return data;
    } catch (error) {
      // Si ya es un error formateado, lanzarlo tal cual
      if (error.error) {
        throw error;
      }
      // Si es un error de conexión o parsing
      throw { error: error.message || 'Error de conexión' };
    }
  },

  // Obtener productos para catálogo (USA EL NUEVO SERVICIO)
  obtenerProductos: async () => {
    try {
      console.log('🔄 ClienteService: Obteniendo productos...');
      const response = await clienteProductoService.obtenerProductos();
      console.log('✅ ClienteService: Productos obtenidos:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ ClienteService: Error al obtener productos:', error);
      throw error.response?.data || { error: 'Error al obtener productos' };
    }
  },

  // Obtener producto por ID
  obtenerProducto: async (id) => {
    try {
      const response = await clienteProductoService.obtenerProducto(id);
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Error al obtener producto' };
    }
  },

  // Realizar compra
  realizarCompra: async (ventaData) => {
    try {
      const response = await clienteVentaService.realizarCompra(ventaData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Error al procesar compra' };
    }
  },

  // Obtener historial de compras del cliente
  obtenerMisCompras: async (clienteId) => {
    try {
      const response = await clienteVentaService.obtenerMisCompras(clienteId);
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Error al obtener compras' };
    }
  }
};

// Servicio para manejar el carrito en localStorage (se mantiene igual)
export const carritoService = {
  obtenerCarrito: () => {
    const carrito = localStorage.getItem('carrito');
    return carrito ? JSON.parse(carrito) : [];
  },

  agregarAlCarrito: (producto, cantidad = 1) => {
    const carrito = carritoService.obtenerCarrito();
    const productoExistente = carrito.find(item => item.id_producto === producto.id_producto);

    if (productoExistente) {
      const nuevaCantidad = productoExistente.cantidad + cantidad;
      if (nuevaCantidad > producto.stock) {
        throw new Error(`No hay suficiente stock. Máximo disponible: ${producto.stock}`);
      }
      productoExistente.cantidad = nuevaCantidad;
    } else {
      if (cantidad > producto.stock) {
        throw new Error(`No hay suficiente stock. Máximo disponible: ${producto.stock}`);
      }
      carrito.push({
        ...producto,
        cantidad: cantidad,
        subtotal: producto.precio * cantidad
      });
    }

    localStorage.setItem('carrito', JSON.stringify(carrito));
    return carrito;
  },

  actualizarCantidad: (productoId, nuevaCantidad) => {
    const carrito = carritoService.obtenerCarrito();
    const producto = carrito.find(item => item.id_producto === productoId);

    if (producto) {
      if (nuevaCantidad <= 0) {
        return carritoService.eliminarDelCarrito(productoId);
      }
      
      if (nuevaCantidad > producto.stock) {
        throw new Error(`No hay suficiente stock. Máximo disponible: ${producto.stock}`);
      }
      
      producto.cantidad = nuevaCantidad;
      producto.subtotal = producto.precio * nuevaCantidad;
      localStorage.setItem('carrito', JSON.stringify(carrito));
    }

    return carrito;
  },

  eliminarDelCarrito: (productoId) => {
    const carrito = carritoService.obtenerCarrito();
    const nuevoCarrito = carrito.filter(item => item.id_producto !== productoId);
    localStorage.setItem('carrito', JSON.stringify(nuevoCarrito));
    return nuevoCarrito;
  },

  limpiarCarrito: () => {
    localStorage.removeItem('carrito');
    return [];
  },

  obtenerTotal: () => {
    const carrito = carritoService.obtenerCarrito();
    return carrito.reduce((total, item) => total + (item.precio * item.cantidad), 0);
  },

  obtenerCantidadTotal: () => {
    const carrito = carritoService.obtenerCarrito();
    return carrito.reduce((total, item) => total + item.cantidad, 0);
  }
};