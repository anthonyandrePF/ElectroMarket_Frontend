import axios from "axios";

const API_BASE_URL = "http://localhost:8080/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor JWT
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// =======================
//   SERVICIO PRODUCTOS
// =======================
export const productoService = {
  getAll: () => api.get("/productos"),
  getById: (id) => api.get(`/productos/${id}`),
  getByCategory: (categoriaId) =>
    api.get(`/productos/categoria/${categoriaId}`),
  getByMarca: (marcaId) => api.get(`/productos/marca/${marcaId}`),
  create: (producto) => api.post("/productos", producto),
  update: (id, productoData) => api.put(`/productos/${id}`, productoData),
  actualizarStock: (id, stock) =>
    api.put(`/productos/${id}/stock`, { stock }),
  delete: (id) => api.delete(`/productos/${id}`),
};

// =============================
//   SERVICIO IMÁGENES PRODUCTO
// =============================
export const productoImagenService = {
  // Obtener imágenes de un producto
  getByProducto: (productoId) =>
    api.get(`/producto-imagenes/producto/${productoId}`),

  // AGREGAR IMAGEN (ruta correcta actualizada)
  addImagen: (productoId, imagenData) =>
    api.post(
      `/producto-imagenes/producto/${productoId}/agregar`,
      imagenData
    ),

  // ELIMINAR IMAGEN
  deleteImagen: (imagenId) =>
    api.delete(`/producto-imagenes/${imagenId}`),

  // Establecer principal
  setPrincipal: (imagenId) =>
    api.put(`/producto-imagenes/${imagenId}/establecer-principal`),

  // Quitar principal a todas
  removePrincipal: (productoId) =>
    api.put(`/producto-imagenes/producto/${productoId}/quitar-principal`),
};

// =======================
//   SERVICIO CLIENTES
// =======================
export const clienteService = {
  getAll: () => api.get("/clientes"),
  getById: (id) => api.get(`/clientes/${id}`),
  create: (cliente) => api.post("/clientes", cliente),
};

// =======================
//   SERVICIO VENTAS
// =======================
export const ventaService = {
  getAll: () => api.get("/ventas"),
  create: (venta) => api.post("/ventas", venta),
};

export default api;
