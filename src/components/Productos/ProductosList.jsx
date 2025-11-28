import React, { useState, useEffect } from "react";
import { productoService, productoImagenService } from "../../services/api";
import "./ProductosList.css";
import MarcasList from "./MarcasList";
import CategoriasList from "./CategoriasList";

// ✅ COMPONENTE SEPARADO PARA MANEJO DE IMÁGENES CON FALLBACK
const ImagenConFallback = ({
  src,
  alt,
  className,
  fallbackText = "Imagen no disponible",
}) => {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div className={`image-error ${className || ""}`}>
        <span>📷</span>
        <br />
        <small>{fallbackText}</small>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => {
        console.log("❌ Error cargando imagen:", src);
        setHasError(true);
      }}
      loading="lazy"
    />
  );
};

const ProductosList = () => {
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingProduct, setEditingProduct] = useState(null);
  const [editForm, setEditForm] = useState({
    imagenesLocales: [],
  });
  const [showStockModal, setShowStockModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [newStock, setNewStock] = useState("");

  const [newImageUrl, setNewImageUrl] = useState("");
  const [savingImages, setSavingImages] = useState(false);

const [modalOpen, setModalOpen] = useState(false);
  const [modalPosY, setModalPosY] = useState(0); // <-- AQUÍ
const [categorias, setCategorias] = useState([]);
const [marcas, setMarcas] = useState([]);
const [creatingProduct, setCreatingProduct] = useState(false);
const [createForm, setCreateForm] = useState({
  nombre: "",
  descripcion: "",
  precio: "",
  stock: 0,
  idCategoria: "",
  idProveedor: "", 
  marca: "",
  imagenesLocales: []
});
const [newCreateImageUrl, setNewCreateImageUrl] = useState("");
const [proveedores, setProveedores] = useState([]);
const [searchQuery, setSearchQuery] = useState("");

// Modales para CRUD rápido de datos maestros
const [showMarcaModal, setShowMarcaModal] = useState(false);
const [showCategoriaModal, setShowCategoriaModal] = useState(false);
const [showProveedorModalQuick, setShowProveedorModalQuick] = useState(false);
const [newProveedorName, setNewProveedorName] = useState("");

useEffect(() => {
  const fetchProveedores = async () => {
    try {
      const res = await fetch("http://localhost:8080/api/proveedores");
      const data = await res.json();
      setProveedores(data);
    } catch (error) {
      console.error("Error cargando proveedores:", error);
    }
  };

  fetchProveedores();
}, []);

// Cargar marcas (para selects)
useEffect(() => {
  const fetchMarcas = async () => {
    try {
      const res = await fetch("http://localhost:8080/api/marcas");
      if (!res.ok) return;
      const data = await res.json();
      setMarcas(data || []);
    } catch (error) {
      console.error("Error cargando marcas:", error);
    }
  };
  fetchMarcas();
}, []);

const getProveedorNombre = (id) => {
  const prov = proveedores.find((p) => p.idProveedor === id);
  return prov ? prov.nombre : "Desconocido";
};
  
  useEffect(() => {
    cargarProductos();
  }, []);
// Cargar categorías para el SELECT
useEffect(() => {
  const fetchCategorias = async () => {
    try {
      const res = await fetch("http://localhost:8080/api/categorias");
      const data = await res.json();
      setCategorias(data);
    } catch (error) {
      console.error("Error cargando categorías", error);
    }
  };

  fetchCategorias();
}, []);


 const openModal = () => {
  setModalPosY(window.scrollY + window.innerHeight / 2 - 150); // centrar + seguir scroll
  setModalOpen(true);
};

const closeModal = () => setModalOpen(false);

  const cargarProductos = async () => {
    try {
      const response = await productoService.getAll();
      console.log("📦 Productos cargados:", response.data);

      const productosData = response.data;

      if (Array.isArray(productosData)) {
        setProductos(productosData);
      } else {
        setProductos([]);
      }
    } catch (error) {
      console.error("Error cargando productos:", error);
      setProductos([]);
    } finally {
      setLoading(false);
    }
  };

  const cargarImagenesProducto = async (productoId) => {
    try {
      const response = await productoImagenService.getByProducto(productoId);
      return response.data;
    } catch (error) {
      console.error("Error cargando imágenes:", error);
      return [];
    }
  };

const actualizarProducto = async (e) => {
  e.preventDefault();

  try {
    // LOGS correctamente ubicados
    console.log("EDIT FORM ===>", editForm);

    const datosActualizados = {
      nombre: editForm.nombre,
      descripcion: editForm.descripcion,
      precio: editForm.precio,
      stock: editForm.stock,
      idCategoria: editForm.idCategoria,
      idProveedor: editForm.idProveedor || editForm.proveedor, // ← seguro
      marca: editForm.marca,
      imagenes: editForm.imagenesLocales.map((img) => img.urlImagen),
      imagenPrincipal: editForm.imagenesLocales.findIndex(
        (img) => img.principal === "S"
      ),
    };

    console.log("DATOS ENVIADOS ===>", datosActualizados);

    const response = await productoService.update(
      editingProduct.idProducto,
      datosActualizados
    );

    await guardarImagenesBackend();
    setEditingProduct(null);
    setEditForm({ imagenesLocales: [] });
    await cargarProductos();

    alert("✅ Producto actualizado correctamente");
  } catch (error) {
    console.error("❌ Error completo:", error);
    alert(
      "❌ Error al actualizar el producto: " +
        (error.response?.data || error.message)
    );
  }
};



const crearProducto = async (e) => {
  e.preventDefault();

  try {
    const nuevoProducto = {
      ...createForm,
      imagenes: createForm.imagenesLocales.map((img) => img.urlImagen),
      imagenPrincipal: createForm.imagenesLocales.findIndex(
        (img) => img.principal === "S"
      ),
    };

    const res = await productoService.create(nuevoProducto);
       console.log("RESPUESTA CREAR PRODUCTO:", res.data);
    // Guardar imágenes
    for (const img of createForm.imagenesLocales) {
      await productoImagenService.addImagen(res.data.idProducto, {
        urlImagen: img.urlImagen,
        principal: img.principal,
      });
    }

    alert("✅ Producto creado correctamente");
    setCreatingProduct(false);
    cargarProductos();
  } catch (error) {
    console.error(error);
    alert("❌ Error al crear producto");
  }
};

const eliminarProducto = async (idProducto) => {
  const confirmar = window.confirm(
    "¿Seguro que deseas eliminar este producto? Esta acción no se puede deshacer."
  );

  if (!confirmar) return;

try {
  const response = await fetch(
    `http://localhost:8080/api/productos/${idProducto}`,
    {
      method: "DELETE",
    }
  );

  if (response.status === 200 || response.status === 204) {
    cargarProductos(); // ✔ usar el método correcto
    alert("Producto eliminado correctamente✅");
    return;
  }

  alert("Hubo un problema al eliminar el producto");
} catch (error) {
  console.error("Error al eliminar:", error);
  alert("Hubo un problema al eliminar el producto");
}


};

  const guardarImagenesBackend = async () => {
    if (!editForm.imagenesLocales || editForm.imagenesLocales.length === 0) {
      return;
    }

    setSavingImages(true);
    try {
      const imagenesParaGuardar = editForm.imagenesLocales;

      // Eliminar imágenes existentes
      try {
        const imagenesExistentes = await cargarImagenesProducto(
          editingProduct.idProducto
        );
        for (const imagen of imagenesExistentes) {
          await productoImagenService.deleteImagen(imagen.idImagen);
        }
      } catch (error) {
        console.log(
          "ℹ️ No había imágenes existentes o error al eliminarlas:",
          error
        );
      }

      // Guardar nuevas imágenes
      for (const imagen of imagenesParaGuardar) {
        try {
          const imagenData = {
            urlImagen: imagen.urlImagen,
            principal: imagen.principal || "N",
          };
          await productoImagenService.addImagen(
            editingProduct.idProducto,
            imagenData
          );
        } catch (error) {
          console.error("❌ Error guardando imagen:", error);
        }
      }
    } catch (error) {
      console.error("❌ Error en guardarImagenesBackend:", error);
      throw error;
    } finally {
      setSavingImages(false);
    }
  };

  const agregarImagen = () => {
    if (!newImageUrl.trim()) {
      alert("❌ Por favor ingresa una URL válida");
      return;
    }

    try {
      new URL(newImageUrl);
    } catch (error) {
      alert(
        "❌ Por favor ingresa una URL válida (debe empezar con http:// o https://): " +
          error.message
      );
      return;
    }

    const urlExistente = editForm.imagenesLocales?.some(
      (img) => img.urlImagen === newImageUrl
    );

    if (urlExistente) {
      alert("❌ Esta URL de imagen ya está agregada");
      return;
    }

    const esPrimeraImagen =
      !editForm.imagenesLocales || editForm.imagenesLocales.length === 0;

    const nuevaImagen = {
      urlImagen: newImageUrl,
      principal: esPrimeraImagen ? "S" : "N",
      idImagen: `temp-${Date.now()}`,
    };

    const nuevasImagenes = [...(editForm.imagenesLocales || []), nuevaImagen];

    setEditForm({
      ...editForm,
      imagenesLocales: nuevasImagenes,
    });
    setNewImageUrl("");
  };

  const eliminarImagen = async (index, imagenId) => {
    if (!confirm("¿Estás seguro de que quieres eliminar esta imagen?")) {
      return;
    }

    if (imagenId && typeof imagenId === "number" && imagenId > 1000) {
      try {
        await productoImagenService.deleteImagen(imagenId);
      } catch (error) {
        console.error("❌ Error eliminando imagen del backend:", error);
      }
    }

    const nuevasImagenes = [...(editForm.imagenesLocales || [])];
    const imagenEliminada = nuevasImagenes[index];

    nuevasImagenes.splice(index, 1);

    if (imagenEliminada.principal === "S" && nuevasImagenes.length > 0) {
      const otraPrincipal = nuevasImagenes.find((img) => img.principal === "S");
      if (!otraPrincipal) {
        nuevasImagenes[0].principal = "S";
      }
    }

    setEditForm({
      ...editForm,
      imagenesLocales: nuevasImagenes,
    });
  };

  const establecerImagenPrincipal = async (index) => {
    const imagen = editForm.imagenesLocales[index];

    if (
      imagen.idImagen &&
      typeof imagen.idImagen === "number" &&
      imagen.idImagen > 1000
    ) {
      try {
        await productoImagenService.setPrincipal(imagen.idImagen);
      } catch (error) {
        console.error(
          "❌ Error estableciendo imagen principal en backend:",
          error
        );
        alert("❌ Error al establecer imagen principal en el servidor");
        return;
      }
    }

    const nuevasImagenes = [...editForm.imagenesLocales];

    nuevasImagenes.forEach((img) => {
      if (img.principal === "S") {
        img.principal = "N";
      }
    });

    nuevasImagenes[index].principal = "S";

    setEditForm({
      ...editForm,
      imagenesLocales: nuevasImagenes,
    });
  };

    // ---------- FUNCIONES PARA EL MODAL DE CREAR PRODUCTO ----------
  const agregarImagenCrear = () => {
    if (!newCreateImageUrl || !newCreateImageUrl.trim()) {
      alert("❌ Por favor ingresa una URL válida");
      return;
    }

    try {
      new URL(newCreateImageUrl);
    } catch (error) {
      alert(
        "❌ Por favor ingresa una URL válida (debe empezar con http:// o https://): " +
          error.message
      );
      return;
    }

    const urlExistente = createForm.imagenesLocales?.some(
      (img) => img.urlImagen === newCreateImageUrl
    );

    if (urlExistente) {
      alert("❌ Esta URL de imagen ya está agregada");
      return;
    }

    const esPrimeraImagen =
      !createForm.imagenesLocales || createForm.imagenesLocales.length === 0;

    const nuevaImagen = {
      idImagen: `temp-${Date.now()}`,
      urlImagen: newCreateImageUrl,
      principal: esPrimeraImagen ? "S" : "N",
    };

    setCreateForm({
      ...createForm,
      imagenesLocales: [...(createForm.imagenesLocales || []), nuevaImagen],
    });

    setNewCreateImageUrl("");
  };

  const eliminarImagenCrear = (index) => {
    if (!confirm("¿Estás seguro de que quieres eliminar esta imagen?")) {
      return;
    }

    const nuevas = [...(createForm.imagenesLocales || [])];
    const imagenEliminada = nuevas[index];

    nuevas.splice(index, 1);

    // Si eliminamos la principal, asignar otra si existe
    if (imagenEliminada?.principal === "S" && nuevas.length > 0) {
      const otraPrincipal = nuevas.find((img) => img.principal === "S");
      if (!otraPrincipal) {
        nuevas[0].principal = "S";
      }
    }

    setCreateForm({
      ...createForm,
      imagenesLocales: nuevas,
    });
  };

  const setPrincipalCrear = (index) => {
    const nuevas = [...(createForm.imagenesLocales || [])];
    nuevas.forEach((img) => (img.principal = "N"));
    if (nuevas[index]) {
      nuevas[index].principal = "S";
    }
    setCreateForm({
      ...createForm,
      imagenesLocales: nuevas,
    });
  };
  // ---------- FIN funciones crear ----------

  // ✅ FUNCIÓN: Obtener imagen principal
  const obtenerImagenPrincipal = (producto) => {
    if (!producto.imagenes || producto.imagenes.length === 0) {
      return ""; // URL de imagen por defecto si lo deseas
    }
    const imagenPrincipal = producto.imagenes.find(
      (img) => img.principal === "S"
    );
    return imagenPrincipal
      ? imagenPrincipal.urlImagen
      : producto.imagenes[0].urlImagen;
  };

  const actualizarStock = async (productoId, stock) => {
    try {
      const stockValue = parseInt(stock);
      if (isNaN(stockValue) || stockValue < 0) {
        alert("❌ El stock debe ser un número válido y no negativo");
        return;
      }

      const response = await productoService.actualizarStock(
        productoId,
        stockValue
      );

      if (response.success) {
        cargarProductos();
        setShowStockModal(false);
        setNewStock("");
        alert("✅ Stock actualizado correctamente");
      } else {
        alert("❌ Error al actualizar stock");
      }
    } catch (error) {
      console.error("❌ Error actualizando stock:", error);
      alert(
        "❌ Error al actualizar el stock: " +
          (error.response?.data?.message || error.message)
      );
    }
  };

const abrirModalEdicion = async (producto, e) => {
  const y = e.target.getBoundingClientRect().top + window.scrollY;
  setModalPosY(y);

  // cargar imágenes
  const imagenesBackend = await cargarImagenesProducto(producto.idProducto);

  setEditingProduct(producto);
setEditForm({
  idProducto: producto.idProducto,
  nombre: producto.nombre || "",
  descripcion: producto.descripcion || "",
  precio: producto.precio || "",
  stock: producto.stock || 0,
  idCategoria: producto.categoria?.idCategoria || "",

  // ✔️ Guarda ID y también nombre del proveedor
  idProveedor: producto.proveedor?.idProveedor || "",
  nombreProveedor: producto.proveedor?.nombre || "Desconocido",

  // Guardar el id de la marca si viene como objeto, o el valor si viene como id/tring
  marca: producto.marca?.idMarca || producto.marca || "",

  imagenesLocales: imagenesBackend.map((img) => ({
    idImagen: img.idImagen,
    urlImagen: img.urlImagen,
    principal: img.principal,
  })),
});


  setNewImageUrl("");
};


  const abrirModalStock = (producto) => {
    setSelectedProduct(producto);
    setNewStock(producto.stock?.toString() || "0");
    setShowStockModal(true);
  };

  if (loading) return <div className="loading">Cargando productos...</div>;

return (
  <>
    {/* CONTENEDOR PRINCIPAL */}
    <div className="productos-container">
      <h2 className="productos-titulo">⚙️ Gestión de Productos</h2>

      {/* Agregar aquí el botón de crear producto */}
  <button
  className="btn-crear-producto"
  onClick={() => {
    // Resetear formulario de creación
    setCreateForm({
      nombre: "",
      descripcion: "",
      precio: "",
      stock: "",
      proveedor: "",
      marca: "",
      idCategoria: "",
      imagenesLocales: [],
    });

    // Limpiar input de URL de nueva imagen
    setNewCreateImageUrl("");

    // Abrir el modal
    setCreatingProduct(true);
  }}
>
  ➕ Crear Nuevo Producto
</button>

      {/* BARRA DE ACCIONES: buscador y creación rápida de maestros */}
      <div className="productos-actions-row" style={{marginTop:12, display:'flex', gap:12, alignItems:'center'}}>
        <input
          type="text"
          placeholder="🔎 Buscar productos por nombre, marca, categoría o proveedor"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="productos-search"
          style={{flex:1, padding:'6px 10px'}}
        />

        <button className="btn-secondary" onClick={() => setShowMarcaModal(true)}>➕ Marca</button>
        <button className="btn-secondary" onClick={() => setShowCategoriaModal(true)}>➕ Categoría</button>
        {/* <button className="btn-secondary" onClick={() => setShowProveedorModalQuick(true)}>➕ Proveedor</button> */}
      </div>



      <div className="productos-grid">
        {productos
          .filter((producto) => {
            if (!searchQuery || searchQuery.trim() === "") return true;
            const q = searchQuery.toLowerCase();
            return (
              (producto.nombre || "").toString().toLowerCase().includes(q) ||
              (producto.marca?.nombre || producto.marca || "")
                .toString()
                .toLowerCase()
                .includes(q) ||
              (producto.categoria?.nombre || "")
                .toString()
                .toLowerCase()
                .includes(q) ||
              (producto.proveedor?.nombre || "")
                .toString()
                .toLowerCase()
                .includes(q)
            );
          })
          .map((producto) => (
          <div key={producto.idProducto} className="producto-card">
            <div className="producto-imagen">
              <ImagenConFallback
                src={obtenerImagenPrincipal(producto)}
                alt={producto.nombre}
                className="card-imagen"
                fallbackText="Sin imagen"
              />
            </div>

            <div className="producto-header">
              <h3>{producto.nombre}</h3>
              <span
                className={`stock-badge ${
                  producto.stock < 10 ? "low-stock" : ""
                }`}
              >
                Stock: {producto.stock}
              </span>
            </div>

            <p className="producto-descripcion">{producto.descripcion}</p>
            <p className="producto-precio">S/. {producto.precio}</p>

            <div className="producto-info">
              <p>
                <strong>Categoría:</strong>{" "}
                {producto.categoria?.nombre ?? "Sin categoría"}
              </p>
           <p>
  <strong>Marca:</strong> {producto.marca?.nombre || producto.marca || "Sin marca"}
</p>

<p><strong>Proveedor:</strong> {getProveedorNombre(producto.proveedor?.idProveedor)}</p>



            </div>

            <div className="producto-actions">
            <button
  onClick={(e) => abrirModalEdicion(producto, e)}
  className="btn-editar"
>
  ✏️ Editar
</button>

            <button
  onClick={() => eliminarProducto(producto.idProducto)}
  className="btn-delete"
>
  🗑️ Eliminar
</button>
            </div>
          </div>
        ))}
      </div>
    </div>

    {/* MODAL DE STOCK — FUERA DEL CONTENEDOR */}
    {showStockModal && selectedProduct && (
      <div
        className="modal-overlay"
        onClick={() => setShowStockModal(false)} // click fuera cierra
      >
        <div
          className="modal-content"
          onClick={(e) => e.stopPropagation()} // evitar cierre por clicks internos
        >
          <h3>Actualizar Stock</h3>
          <p>
            <strong>Producto:</strong> {selectedProduct.nombre}
          </p>
          <p>
            <strong>Stock actual:</strong> {selectedProduct.stock}
          </p>

          <div className="form-group">
            <label>Nuevo Stock:</label>
            <input
              type="number"
              value={newStock}
              onChange={(e) => setNewStock(e.target.value)}
              min="0"
              className="stock-input"
              placeholder="Ingrese el nuevo stock"
            />
          </div>

          <div className="modal-actions">
            <button
              onClick={() =>
                actualizarStock(selectedProduct.idProducto, newStock)
              }
              className="btn-confirm"
            >
              ✅ Actualizar Stock
            </button>
            <button
              onClick={() => setShowStockModal(false)}
              className="btn-cancel"
            >
              ❌ Cancelar
            </button>
          </div>
        </div>
      </div>
    )}

{creatingProduct && (
  <div
    className="modal-overlay-edit"
    onClick={() => setCreatingProduct(false)}
  >
    <div
      className="modal-content-edit"
      onClick={(e) => e.stopPropagation()}
    >
      <h3>Crear Nuevo Producto</h3>

      <form onSubmit={crearProducto}>
        <div className="form-section">
          <h4>Información Básica</h4>

          <div className="form-row">
            <div className="form-group">
              <label>Nombre:</label>
              <input
                type="text"
                value={createForm.nombre}
                onChange={(e) =>
                  setCreateForm({ ...createForm, nombre: e.target.value })
                }
                required
              />
            </div>

            <div className="form-group">
              <label>Precio (S/.):</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={createForm.precio}
                onChange={(e) =>
                  setCreateForm({ ...createForm, precio: e.target.value })
                }
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Descripción:</label>
            <textarea
              rows="3"
              value={createForm.descripcion}
              onChange={(e) =>
                setCreateForm({ ...createForm, descripcion: e.target.value })
              }
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Stock:</label>
              <input
                type="number"
                min="0"
                value={createForm.stock}
                onChange={(e) =>
                  setCreateForm({
                    ...createForm,
                    stock: parseInt(e.target.value) || 0,
                  })
                }
                required
              />
            </div>

            <div className="form-group">
              <label>Categoría:</label>
              <select
                value={createForm.idCategoria}
                onChange={(e) =>
                  setCreateForm({
                    ...createForm,
                    idCategoria: parseInt(e.target.value),
                  })
                }
                required
              >
                <option value="">Seleccione categoría</option>
                {categorias.map((cat) => (
                  <option key={cat.idCategoria} value={cat.idCategoria}>
                    {cat.nombre}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
<label>Proveedor:</label>
<select
  value={createForm.idProveedor}
  onChange={(e) =>
    setCreateForm({
      ...createForm,
      idProveedor: Number(e.target.value)
    })
  }
  className="form-select"
>
  <option value="">Seleccione proveedor</option>

  {proveedores.map((prov) => (
    <option key={prov.idProveedor} value={prov.idProveedor}>
      {prov.nombre}
    </option>
  ))}
</select>


            </div>

            <div className="form-group">
              <label>Marca:</label>
              <select
                value={createForm.marca || ""}
                onChange={(e) =>
                  setCreateForm({ ...createForm, marca: e.target.value })
                }
                required
              >
                <option value="">Seleccione marca</option>
                {marcas.map((m) => (
                  <option key={m.idMarca} value={m.idMarca}>
                    {m.nombre}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="form-section">
          <h4>Gestión de Imágenes</h4>

          <div className="image-url-section">
            <h5>Agregar nueva imagen</h5>
            <div className="url-input-group">
              <input
                type="text"
                value={newCreateImageUrl}
                onChange={(e) => setNewCreateImageUrl(e.target.value)}
                placeholder="https://ejemplo.com/imagen.jpg"
                className="url-input"
              />
              <button
                type="button"
                onClick={agregarImagenCrear}
                className="btn-secondary"
              >
                ➕ Agregar
              </button>
            </div>
            <small className="url-help">
              Ingresa una URL válida que empiece con http:// o https://
            </small>
          </div>

          <div className="existing-images-section">
            <h5>
              Imágenes del Producto (
              {createForm.imagenesLocales ? createForm.imagenesLocales.length : 0}
              )
            </h5>
            {createForm.imagenesLocales && createForm.imagenesLocales.length > 0 ? (
              <div className="images-grid">
                {createForm.imagenesLocales.map((img, index) => (
                  <div key={img.idImagen || index} className="image-item">
                    <ImagenConFallback
                      src={img.urlImagen}
                      alt={`Imagen ${index + 1}`}
                      className="image-preview"
                      fallbackText="Error cargando imagen"
                    />
                    <div className="image-info">
                      <span className="image-index">#{index + 1}</span>
                      {img.principal === "S" && (
                        <span className="badge-principal">⭐ Principal</span>
                      )}
                    </div>
                    <div className="image-actions">
                      {img.principal !== "S" && (
                        <button
                          type="button"
                          onClick={() => setPrincipalCrear(index)}
                          className="btn-set-main"
                        >
                          Hacer Principal
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => eliminarImagenCrear(index)}
                        className="btn-delete"
                      >
                        🗑️ Eliminar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="no-images-message">No hay imágenes agregadas</p>
            )}
          </div>
        </div>

        <div className="modal-actions">
          <button type="submit" className="btn-confirm">💾 Crear Producto</button>
          <button
            type="button"
            onClick={() => {
              setCreatingProduct(false);

              // Limpieza completa del formulario
              setCreateForm({
                nombre: "",
                descripcion: "",
                precio: "",
                stock: "",
                proveedor: "",
                marca: "",
                idCategoria: "",
                imagenesLocales: [],
              });

              setNewCreateImageUrl(""); // Limpia la URL de imágenes
            }}
            className="btn-cancel"
          >
            ❌ Cancelar
          </button>
        </div>
      </form>
    </div>
  </div>
)}

{/* MODAL: Gestión de Marcas */}
{showMarcaModal && (
  <div className="modal-overlay" onClick={() => setShowMarcaModal(false)}>
    <div className="modal-content large-modal" onClick={(e) => e.stopPropagation()}>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '15px' }}>
        <button 
          className="btn-cancel" 
          onClick={() => setShowMarcaModal(false)}
          style={{ padding: '6px 12px', fontSize: '0.9rem' }}
        >
          ✕ Cerrar
        </button>
      </div>
      <MarcasList
        onMarcaCreated={async () => {
          // Recargar marcas después de crear
          const res = await fetch("http://localhost:8080/api/marcas");
          if (res.ok) {
            const data = await res.json();
            setMarcas(data || []);
          }
        }}
        onMarcaUpdated={async () => {
          // Recargar marcas después de actualizar
          const res = await fetch("http://localhost:8080/api/marcas");
          if (res.ok) {
            const data = await res.json();
            setMarcas(data || []);
          }
        }}
        onMarcaDeleted={async () => {
          // Recargar marcas después de eliminar
          const res = await fetch("http://localhost:8080/api/marcas");
          if (res.ok) {
            const data = await res.json();
            setMarcas(data || []);
          }
        }}
      />
    </div>
  </div>
)}

{/* MODAL: Gestión de Categorías */}
{showCategoriaModal && (
  <div className="modal-overlay" onClick={() => setShowCategoriaModal(false)}>
    <div className="modal-content large-modal" onClick={(e) => e.stopPropagation()}>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '15px' }}>
        <button 
          className="btn-cancel" 
          onClick={() => setShowCategoriaModal(false)}
          style={{ padding: '6px 12px', fontSize: '0.9rem' }}
        >
          ✕ Cerrar
        </button>
      </div>
      <CategoriasList
        onCategoriaCreated={async () => {
          // Recargar categorías después de crear
          const res = await fetch("http://localhost:8080/api/categorias");
          if (res.ok) {
            const data = await res.json();
            setCategorias(data || []);
          }
        }}
        onCategoriaUpdated={async () => {
          // Recargar categorías después de actualizar
          const res = await fetch("http://localhost:8080/api/categorias");
          if (res.ok) {
            const data = await res.json();
            setCategorias(data || []);
          }
        }}
        onCategoriaDeleted={async () => {
          // Recargar categorías después de eliminar
          const res = await fetch("http://localhost:8080/api/categorias");
          if (res.ok) {
            const data = await res.json();
            setCategorias(data || []);
          }
        }}
      />
    </div>
  </div>
)}

{/* /* MODAL RÁPIDO: Crear Proveedor
{showProveedorModalQuick && (
  <div className="modal-overlay" onClick={() => setShowProveedorModalQuick(false)}>
    <div className="modal-content small-modal" onClick={(e) => e.stopPropagation()}>
      <h3>Crear Proveedor</h3>
      <div className="form-group">
        <label>Nombre del proveedor</label>
        <input value={newProveedorName} onChange={(e) => setNewProveedorName(e.target.value)} />
      </div>
      <div className="modal-actions">
        <button
          className="btn-confirm"
          onClick={async () => {
            if (!newProveedorName || !newProveedorName.trim()) return alert('Ingrese nombre de proveedor');
            try {
              const res = await fetch('http://localhost:8080/api/proveedores', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ nombre: newProveedorName }),
              });
              if (!res.ok) throw new Error('Error creando proveedor');
              const saved = await res.json();
              setProveedores((prev) => (prev ? [saved, ...prev] : [saved]));
              setNewProveedorName('');
              setShowProveedorModalQuick(false);
              alert('Proveedor creado');
            } catch (err) {
              console.error(err);
              alert('Error creando proveedor');
            }
          }}
        >
          Guardar
        </button>
        <button className="btn-cancel" onClick={() => setShowProveedorModalQuick(false)}>Cancelar</button>
      </div>
    </div>
  </div>
)} } */}


{modalOpen && (
  <div className="modal-overlay" onClick={closeModal}>
<div
  className="modal-content"
  style={{ "--modal-pos-y": modalPosY + "px" }}
  onClick={(e) => e.stopPropagation()}
>
      <h2 className="modal-title">Editar datos</h2>

      <div className="modal-body">
        {/* Aquí va tu contenido */}
      </div>

      <button className="modal-close-btn" onClick={closeModal}>
        Cerrar
      </button>
    </div>
  </div>
)}
    {/* MODAL DE EDICIÓN — CENTRADO Y FULLSCREEN RESPONSIVE */}
{editingProduct && ( 
<div
 className="modal-overlay-edit"
 onClick={() => setEditingProduct(null)} 
> 
<div 
className="modal-content-edit"
 onClick={(e) => e.stopPropagation()} 
>

          <h3>Editar Producto: {editingProduct.nombre}</h3>
          <form onSubmit={actualizarProducto}>
         <div className="form-section">
  <h4>Información Básica</h4>

  <div className="form-row">
    <div className="form-group">
      <label>Nombre:</label>
      <input
        type="text"
        value={editForm.nombre || ""}
        onChange={(e) =>
          setEditForm({ ...editForm, nombre: e.target.value })
        }
        required
      />
    </div>

                   <div className="form-group">
      <label>Precio (S/.):</label>
      <input
        type="number"
        step="0.01"
        value={editForm.precio || ""}
        onChange={(e) =>
          setEditForm({ ...editForm, precio: e.target.value })
        }
        required
        min="0"
      />
    </div>
  </div>

           <div className="form-group">
    <label>Descripción:</label>
    <textarea
      value={editForm.descripcion || ""}
      onChange={(e) =>
        setEditForm({ ...editForm, descripcion: e.target.value })
      }
      rows="3"
    />
  </div>

        <div className="form-row">
    <div className="form-group">
      <label>Stock:</label>
      <input
        type="number"
        value={editForm.stock || 0}
        onChange={(e) =>
          setEditForm({
            ...editForm,
            stock: parseInt(e.target.value) || 0,
          })
        }
        required
        min="0"
      />
    </div>

            <div className="form-group">
      <label>Categoría:</label>
      <select
        value={editForm.idCategoria || ""}
        onChange={(e) =>
          setEditForm({
            ...editForm,
            idCategoria: parseInt(e.target.value),
          })
        }
        required
      >
        <option value="">Seleccione categoría</option>
        {categorias.map((cat) => (
          <option key={cat.idCategoria} value={cat.idCategoria}>
            {cat.nombre}
          </option>
        ))}
      </select>
    </div>
  </div>


              <div className="form-row">
                <div className="form-group">
                  <label>Proveedor:</label>
<select
  value={editForm.idProveedor}
  onChange={(e) =>
    setEditForm({
      ...editForm,
      idProveedor: parseInt(e.target.value),
    })
  }
  required
>
  <option value="">Seleccione un proveedor</option>

  {proveedores.map((prov) => (
    <option key={prov.idProveedor} value={prov.idProveedor}>
      {prov.nombre}
    </option>
  ))}
</select>



                </div>

                <div className="form-group">
                  <label>Marca:</label>
                  <select
                    value={editForm.marca || ""}
                    onChange={(e) =>
                      setEditForm({ ...editForm, marca: e.target.value })
                    }
                    required
                  >
                    <option value="">Seleccione marca</option>
                    {marcas.map((m) => (
                      <option key={m.idMarca} value={m.idMarca}>
                        {m.nombre}
                      </option>
                    ))}
                  </select>

                </div>
              </div>
            </div>

            <div className="form-section">
              <h4>Gestión de Imágenes</h4>

              <div className="image-url-section">
                <h5>Agregar nueva imagen</h5>
                <div className="url-input-group">
                  <input
                    type="text"
                    value={newImageUrl}
                    onChange={(e) => setNewImageUrl(e.target.value)}
                    placeholder="https://ejemplo.com/imagen.jpg"
                    className="url-input"
                  />
                  <button
                    type="button"
                    onClick={agregarImagen}
                    className="btn-secondary"
                  >
                    ➕ Agregar
                  </button>
                </div>
                <small className="url-help">
                  Ingresa una URL válida que empiece con http:// o https://
                </small>
              </div>

              <div className="existing-images-section">
                <h5>
                  Imágenes del Producto (
                  {editForm.imagenesLocales ? editForm.imagenesLocales.length : 0}
                  )
                </h5>
                {editForm.imagenesLocales && editForm.imagenesLocales.length > 0 ? (
                  <div className="images-grid">
                    {editForm.imagenesLocales.map((imagen, index) => (
                      <div key={imagen.idImagen || index} className="image-item">
                        <ImagenConFallback
                          src={imagen.urlImagen}
                          alt={`Imagen ${index + 1} de ${editingProduct.nombre}`}
                          className="image-preview"
                          fallbackText="Error cargando imagen"
                        />
                        <div className="image-info">
                          <span className="image-index">#{index + 1}</span>
                          {imagen.principal === "S" && (
                            <span className="badge-principal">⭐ Principal</span>
                          )}
                        </div>
                        <div className="image-actions">
                          {imagen.principal !== "S" && (
                            <button
                              type="button"
                              onClick={() => establecerImagenPrincipal(index)}
                              className="btn-set-main"
                            >
                              Hacer Principal
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => eliminarImagen(index, imagen.idImagen)}
                            className="btn-delete"
                          >
                            🗑️ Eliminar
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="no-images-message">No hay imágenes para este producto</p>
                )}
              </div>
            </div>

            <div className="modal-actions">
              <button type="submit" className="btn-confirm" disabled={savingImages}>
                {savingImages ? "💾 Guardando..." : "💾 Guardar Cambios"}
              </button>
              <button type="button" onClick={() => setEditingProduct(null)} className="btn-cancel">
                ❌ Cancelar
              </button>
            </div>
          </form>
        </div>
      </div>
    )}
  </>
);
}

export default ProductosList;
