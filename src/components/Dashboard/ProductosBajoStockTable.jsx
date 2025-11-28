import React from 'react';
import './ProductosTable.css';

const ProductosBajoStockTable = ({ productos }) => {
  console.log('🔍 PRODUCTOS BAJO STOCK EN TABLA:', productos);

  if (!productos || productos.length === 0) {
    return (
      <div className="productos-table">
        <h3>⚠️ Productos Bajo Stock</h3>
        <p>No hay productos con stock bajo actualmente</p>
      </div>
    );
  }

  return (
    <div className="productos-table">
      <h3>⚠️ Productos Bajo Stock (Stock &lt; 10)</h3>
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Producto</th>
              <th>Stock</th>
              <th>Categoría</th>
              <th>Marca</th>
              <th>Precio</th>
            </tr>
          </thead>
          <tbody>
            {productos.map((producto, index) => {
              // Determinar el color según el nivel de stock
              const stock = producto.stock || 0;
              let stockClass = '';
              if (stock <= 3) {
                stockClass = 'stock-critico';
              } else if (stock <= 5) {
                stockClass = 'stock-bajo';
              } else {
                stockClass = 'stock-medio';
              }

              return (
                <tr key={producto.idProducto || index}>
                  <td className="rank">{index + 1}</td>
                  <td className="product-name">
                    <span className="neon-text">
                      {producto.nombre || 'Producto sin nombre'}
                    </span>
                  </td>
                  <td className={`quantity ${stockClass}`}>
                    <span className="stock-badge">{stock}</span>
                  </td>
                  <td className="category">
                    {producto.categoria || 'Sin categoría'}
                  </td>
                  <td className="brand">
                    {producto.marca || 'Sin marca'}
                  </td>
                  <td className="revenue">
                    S/. {(producto.precio || 0).toLocaleString()}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ProductosBajoStockTable;

