import axios from "axios";

// API específica para el cliente (diferente base URL)
const CLIENTE_API_BASE_URL = "http://localhost:8080/api/clientes";

const clienteApi = axios.create({
  baseURL: CLIENTE_API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor para debugging
clienteApi.interceptors.request.use(
  (config) => {
    console.log(`🛒 [CLIENTE] ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('❌ [CLIENTE] Error en request:', error);
    return Promise.reject(error);
  }
);

clienteApi.interceptors.response.use(
  (response) => {
    console.log(`✅ [CLIENTE] ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error('❌ [CLIENTE] Error en response:', error.response?.status, error.response?.data);
    return Promise.reject(error);
  }
);

// Servicios específicos para el cliente
export const clienteProductoService = {
  obtenerProductos: () => clienteApi.get("/productos"),
  obtenerProducto: (id) => clienteApi.get(`/productos/${id}`),
};

export const clienteVentaService = {
  realizarCompra: (ventaData) =>
    axios.post(
      "http://localhost:8080/api/ventas/registrar",
      ventaData,
      { headers: { "Content-Type": "application/json" } }
    ),

  obtenerMisCompras: (clienteId) =>
    clienteApi.get(`/${clienteId}/compras`),
};

// Exportar la instancia axios por defecto para llamadas directas (GET /:id etc.)
export default clienteApi;
