import React, { useState, useEffect } from "react";
import "./Articulos.css";

function IngresarProducto() {
  const [formData, setFormData] = useState({
    nombre: "",
    precio: "",
    stock: "",
    categoria_id: "",
    proveedor_id: ""
  });

  // Set mock data immediately instead of async loading
  const [categorias] = useState([
    { id: 1, nombre: 'Herramientas' },
    { id: 2, nombre: 'Materiales de Construcción' },
    { id: 3, nombre: 'Pintura' },
    { id: 4, nombre: 'Electricidad' },
    { id: 5, nombre: 'Plomería' },
    { id: 6, nombre: 'Ferretería General' },
    { id: 7, nombre: 'Jardinería' },
    { id: 8, nombre: 'Seguridad' }
  ]);
  
  const [proveedores] = useState([
    { id: 1, nombre: 'Proveedor ABC' },
    { id: 2, nombre: 'Distribuidora XYZ' },
    { id: 3, nombre: 'Ferretería Central' },
    { id: 4, nombre: 'Materiales del Sur' },
    { id: 5, nombre: 'Hierros y Metales SA' },
    { id: 6, nombre: 'Pinturas del Este' },
    { id: 7, nombre: 'Herramientas Pro' },
    { id: 8, nombre: 'Construcciones Norte' }
  ]);

  const [loading, setLoading] = useState(false);


  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Basic validation
    if (!formData.categoria_id || !formData.proveedor_id) {
      alert('Por favor selecciona una categoría y un proveedor');
      setLoading(false);
      return;
    }

    // Find selected category and provider
    const categoriaSeleccionada = categorias.find(c => c.id === parseInt(formData.categoria_id));
    const proveedorSeleccionado = proveedores.find(p => p.id === parseInt(formData.proveedor_id));

    // Create product with all required fields (ID will be set later)
    const nuevoProducto = {
      nombre: formData.nombre,
      precio: parseFloat(formData.precio),
      stock: parseInt(formData.stock),
      categoria_id: parseInt(formData.categoria_id),
      categoria: categoriaSeleccionada?.nombre || 'Sin categoría',
      proveedor_id: parseInt(formData.proveedor_id),
      proveedor: proveedorSeleccionado?.nombre || 'Sin proveedor'
    };

    // Cargar todos los productos para generar ID
    let todosLosProductos = JSON.parse(localStorage.getItem('todolosproductos') || '[]');
    
    // Si no existe el sistema unificado, inicializarlo
    if (todosLosProductos.length === 0) {
      const mockData = [
        { id: 1, codigo: 'PROD001', nombre: 'Martillo de Acero', precio: 35000, stock: 25, categoria: 'Herramientas', categoria_id: 1, proveedor: 'Proveedor ABC', proveedor_id: 1, esMock: true },
        { id: 2, codigo: 'PROD002', nombre: 'Taladro Eléctrico', precio: 150000, stock: 8, categoria: 'Herramientas', categoria_id: 1, proveedor: 'Distribuidora XYZ', proveedor_id: 2, esMock: true },
        { id: 3, codigo: 'PROD003', nombre: 'Pintura Blanca 1L', precio: 25000, stock: 15, categoria: 'Pintura', categoria_id: 3, proveedor: 'Ferretería Central', proveedor_id: 3, esMock: true }
      ];
      const productosUsuario = JSON.parse(localStorage.getItem('productos') || '[]');
      todosLosProductos = [...mockData, ...productosUsuario];
    }
    
    // Generar ID secuencial: siguiente después del ID más alto
    const maxId = todosLosProductos.length > 0 ? Math.max(...todosLosProductos.map(p => p.id)) : 3;
    
    // Actualizar el producto con el nuevo ID
    nuevoProducto.id = maxId + 1;
    nuevoProducto.codigo = `PROD${String(maxId + 1).padStart(3, '0')}`;
    
    // Agregar al sistema unificado
    todosLosProductos.push(nuevoProducto);
    localStorage.setItem('todolosproductos', JSON.stringify(todosLosProductos));
    
    // También mantener el sistema antiguo para compatibilidad
    let productosGuardados = JSON.parse(localStorage.getItem('productos') || '[]');
    productosGuardados.push(nuevoProducto);
    localStorage.setItem('productos', JSON.stringify(productosGuardados));

    console.log('Producto creado:', nuevoProducto);
    console.log('Guardado en localStorage. Total productos:', productosGuardados.length);

    alert('Producto agregado exitosamente');

    // Reset form
    setFormData({
      nombre: "",
      precio: "",
      stock: "",
      categoria_id: "",
      proveedor_id: ""
    });

    setLoading(false);
  };


  return (
    <div className="content">
      <h1>Ingresar Producto</h1>
      <form className="form-card" onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Nombre del Producto</label>
          <input
            type="text"
            name="nombre"
            value={formData.nombre}
            onChange={handleChange}
            placeholder="Ej: Martillo de acero"
            required
          />
        </div>

        <div className="form-group">
          <label>Precio (₲)</label>
          <input
            type="number"
            name="precio"
            value={formData.precio}
            onChange={handleChange}
            step="1"
            min="0"
            placeholder="150000"
            required
          />
        </div>

        <div className="form-group">
          <label>Stock Inicial</label>
          <input
            type="number"
            name="stock"
            value={formData.stock}
            onChange={handleChange}
            min="0"
            placeholder="10"
            required
          />
        </div>

        <div className="form-group">
          <label>Categoría</label>
          <select
            name="categoria_id"
            value={formData.categoria_id}
            onChange={handleChange}
            required
          >
            <option value="">Seleccionar categoría</option>
            {categorias.map((categoria) => (
              <option key={categoria.id} value={categoria.id}>
                {categoria.nombre}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Proveedor</label>
          <select
            name="proveedor_id"
            value={formData.proveedor_id}
            onChange={handleChange}
            required
          >
            <option value="">Seleccionar proveedor</option>
            {proveedores.map((proveedor) => (
              <option key={proveedor.id} value={proveedor.id}>
                {proveedor.nombre}
              </option>
            ))}
          </select>
        </div>

        <button 
          type="submit" 
          disabled={loading}
          style={{ 
            opacity: loading ? 0.7 : 1,
            cursor: loading ? 'not-allowed' : 'pointer'
          }}
        >
          {loading ? 'Guardando...' : 'Guardar Producto'}
        </button>
      </form>
    </div>
  );
}

export default IngresarProducto;