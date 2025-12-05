import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import "./Articulos.css";
import { formatCurrency } from "../utils/currency";
import jsPDF from 'jspdf';
import { apiService } from '../services/api';

function ListarProductos() {
  const { isAdmin } = useAuth();
  const [productos, setProductos] = useState([]);
  const [filteredProductos, setFilteredProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  
  // Estados para selección múltiple
  const [selectedProductos, setSelectedProductos] = useState([]);
  const [isSelectMode, setIsSelectMode] = useState(false);

  // Estados para agregar producto
  const [showProductForm, setShowProductForm] = useState(false);
  const [formData, setFormData] = useState({
    nombre: "",
    precio: "",
    stock: "",
    categoria_id: "",
    proveedor_id: ""
  });
  const [loadingProduct, setLoadingProduct] = useState(false);

  // Categories and providers from backend
  const [categorias, setCategorias] = useState([]);
  const [proveedores, setProveedores] = useState([]);

  useEffect(() => {
    fetchProductos();
    fetchCategorias();
    fetchProveedores();
  }, []);

  useEffect(() => {
    const filtered = productos.filter(producto =>
      producto.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      producto.codigo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      producto.categoria.toLowerCase().includes(searchTerm.toLowerCase()) ||
      producto.proveedor.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredProductos(filtered);
    setCurrentPage(1);
  }, [searchTerm, productos]);

  // Refresh products when component becomes visible
  useEffect(() => {
    const handleFocus = () => {
      fetchProductos();
    };

    window.addEventListener('focus', handleFocus);
    
    // Also refresh when navigating back to this page
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        fetchProductos();
      }
    };
    
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const fetchProductos = async () => {
    try {
      console.log('=== CARGANDO PRODUCTOS DESDE BACKEND ===');
      setLoading(true);
      
      const token = localStorage.getItem('token');
      console.log('Token disponible para productos:', !!token);
      
      if (!token) {
        console.log('No hay token, usando productos de fallback');
        const fallbackProductos = [
          { id: 1, codigo: 'PRD001', nombre: 'Martillo', precio: 25500, stock: 15, categoria: 'Herramientas', proveedor: 'Proveedor A' },
          { id: 2, codigo: 'PRD002', nombre: 'Destornillador', precio: 12000, stock: 30, categoria: 'Herramientas', proveedor: 'Proveedor B' },
          { id: 3, codigo: 'PRD003', nombre: 'Tornillos', precio: 5750, stock: 100, categoria: 'Accesorios', proveedor: 'Proveedor C' }
        ];
        setProductos(fallbackProductos);
        verificarStockBajo(fallbackProductos);
        return;
      }
      
      console.log('Intentando cargar productos desde backend con token...');
      const productosData = await apiService.get('/productos');
      console.log('✅ Productos cargados exitosamente desde backend:', productosData.length, productosData);
      
      setProductos(productosData);
      
      // Verificar stock bajo al cargar productos
      verificarStockBajo(productosData);
      
    } catch (error) {
      console.error('❌ Error al cargar productos desde backend:', error);
      // Fallback to mock data if backend fails
      const fallbackProductos = [
        { id: 1, codigo: 'PRD001', nombre: 'Martillo', precio: 25500, stock: 15, categoria: 'Herramientas', proveedor: 'Proveedor A' },
        { id: 2, codigo: 'PRD002', nombre: 'Destornillador', precio: 12000, stock: 30, categoria: 'Herramientas', proveedor: 'Proveedor B' },
        { id: 3, codigo: 'PRD003', nombre: 'Tornillos', precio: 5750, stock: 100, categoria: 'Accesorios', proveedor: 'Proveedor C' }
      ];
      console.log('Usando productos de fallback por error:', fallbackProductos);
      setProductos(fallbackProductos);
      verificarStockBajo(fallbackProductos);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategorias = async () => {
    try {
      console.log('=== CARGANDO CATEGORÍAS DESDE BACKEND ===');
      const token = localStorage.getItem('token');
      console.log('Token disponible para categorías:', !!token);
      
      if (!token) {
        console.log('No hay token, usando categorías de fallback');
        const fallbackCategorias = [
          { id: 1, nombre: 'Herramientas' },
          { id: 2, nombre: 'Materiales de Construcción' },
          { id: 3, nombre: 'Pintura' },
          { id: 4, nombre: 'Electricidad' },
          { id: 5, nombre: 'Plomería' },
          { id: 6, nombre: 'Ferretería General' },
          { id: 7, nombre: 'Jardinería' },
          { id: 8, nombre: 'Seguridad' }
        ];
        setCategorias(fallbackCategorias);
        return;
      }
      
      console.log('Intentando cargar categorías desde backend con token...');
      const categoriasData = await apiService.get('/categorias');
      console.log('✅ Categorías cargadas exitosamente desde backend:', categoriasData.length, categoriasData);
      setCategorias(categoriasData);
    } catch (error) {
      console.error('Error al cargar categorías:', error);
      // Fallback to mock data if backend fails
      const fallbackCategorias = [
        { id: 1, nombre: 'Herramientas' },
        { id: 2, nombre: 'Materiales de Construcción' },
        { id: 3, nombre: 'Pintura' },
        { id: 4, nombre: 'Electricidad' },
        { id: 5, nombre: 'Plomería' },
        { id: 6, nombre: 'Ferretería General' },
        { id: 7, nombre: 'Jardinería' },
        { id: 8, nombre: 'Seguridad' }
      ];
      console.log('Usando categorías de fallback por error:', fallbackCategorias);
      setCategorias(fallbackCategorias);
    }
  };

  const fetchProveedores = async () => {
    try {
      console.log('=== CARGANDO PROVEEDORES (BACKEND + LOCALSTORAGE) ===');
      const token = localStorage.getItem('token');
      console.log('Token disponible para proveedores:', !!token);
      
      let proveedoresBackend = [];
      let proveedoresLocal = [];
      
      // Intentar cargar desde backend si hay token
      if (token) {
        try {
          console.log('Cargando proveedores desde backend...');
          const backendData = await apiService.get('/proveedores');
          proveedoresBackend = backendData.map(p => ({
            id: p.id,
            nombre: p.nombre
          }));
          console.log('✅ Proveedores del backend:', proveedoresBackend.length);
        } catch (error) {
          console.log('❌ Error al cargar desde backend:', error.message);
        }
      }
      
      // Cargar proveedores del usuario desde localStorage
      const todosLosProveedores = JSON.parse(localStorage.getItem('todoslosproveedores') || '[]');
      if (todosLosProveedores.length > 0) {
        proveedoresLocal = todosLosProveedores.map(p => ({
          id: p.id,
          nombre: p.nombre
        }));
        console.log('✅ Proveedores de localStorage:', proveedoresLocal.length);
      }
      
      // Combinar y eliminar duplicados (localStorage tiene prioridad)
      const proveedoresCombinados = [...proveedoresLocal];
      
      // Agregar proveedores del backend que no estén en localStorage
      proveedoresBackend.forEach(provBackend => {
        const existeEnLocal = proveedoresLocal.find(p => p.id === provBackend.id);
        if (!existeEnLocal) {
          proveedoresCombinados.push(provBackend);
        }
      });
      
      // Si no hay proveedores de ninguna fuente, usar fallback
      if (proveedoresCombinados.length === 0) {
        console.log('No hay proveedores, usando fallback');
        const fallbackProveedores = [
          { id: 1, nombre: 'Distribuidora Central S.A.' },
          { id: 2, nombre: 'Ferretería Industrial del Este' },
          { id: 3, nombre: 'Pinturas y Acabados SA' },
          { id: 4, nombre: 'Materiales del Sur' },
          { id: 5, nombre: 'Hierros y Metales SA' },
          { id: 6, nombre: 'Pinturas del Este' },
          { id: 7, nombre: 'Herramientas Pro' },
          { id: 8, nombre: 'Construcciones Norte' }
        ];
        setProveedores(fallbackProveedores);
      } else {
        console.log(`🎯 Total proveedores disponibles: ${proveedoresCombinados.length}`);
        setProveedores(proveedoresCombinados);
      }
      
    } catch (error) {
      console.error('Error general al cargar proveedores:', error);
      // Fallback final
      const fallbackProveedores = [
        { id: 1, nombre: 'Distribuidora Central S.A.' },
        { id: 2, nombre: 'Ferretería Industrial del Este' },
        { id: 3, nombre: 'Pinturas y Acabados SA' },
        { id: 4, nombre: 'Materiales del Sur' },
        { id: 5, nombre: 'Hierros y Metales SA' },
        { id: 6, nombre: 'Pinturas del Este' },
        { id: 7, nombre: 'Herramientas Pro' },
        { id: 8, nombre: 'Construcciones Norte' }
      ];
      setProveedores(fallbackProveedores);
    }
  };

  const verificarStockBajo = (listaProductos) => {
    const productosConStockBajo = listaProductos.filter(producto => producto.stock <= 5 && producto.stock > 0);
    const productosAgotados = listaProductos.filter(producto => producto.stock === 0);
    
    if (productosConStockBajo.length > 0 || productosAgotados.length > 0) {
      let mensaje = '';
      
      if (productosAgotados.length > 0) {
        mensaje += `🚨 PRODUCTOS AGOTADOS (${productosAgotados.length}):\n`;
        productosAgotados.slice(0, 5).forEach(producto => {
          mensaje += `• ${producto.codigo} - ${producto.nombre}\n`;
        });
        if (productosAgotados.length > 5) {
          mensaje += `... y ${productosAgotados.length - 5} más\n`;
        }
        mensaje += '\n';
      }
      
      if (productosConStockBajo.length > 0) {
        mensaje += `⚠️ STOCK BAJO (${productosConStockBajo.length} productos ≤5 unidades):\n`;
        productosConStockBajo.slice(0, 5).forEach(producto => {
          mensaje += `• ${producto.codigo} - ${producto.nombre} (Stock: ${producto.stock})\n`;
        });
        if (productosConStockBajo.length > 5) {
          mensaje += `... y ${productosConStockBajo.length - 5} más\n`;
        }
      }
      
      // Solo mostrar aviso una vez por sesión
      const avisoMostrado = sessionStorage.getItem('avisoStockMostrado');
      if (!avisoMostrado) {
        setTimeout(() => {
          if (window.confirm(mensaje + '\n¿Deseas revisar la lista completa de productos?')) {
            // El usuario ya está en la página de productos, solo hacer scroll al top
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }, 1000);
        sessionStorage.setItem('avisoStockMostrado', 'true');
      }
    }
  };

  // Pagination logic
  const totalPages = Math.ceil(filteredProductos.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentProductos = filteredProductos.slice(indexOfFirstItem, indexOfLastItem);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  // Funciones para selección múltiple
  const toggleSelectMode = () => {
    setIsSelectMode(!isSelectMode);
    setSelectedProductos([]);
  };

  const toggleSelectProducto = (productoId) => {
    setSelectedProductos(prev => 
      prev.includes(productoId) 
        ? prev.filter(id => id !== productoId)
        : [...prev, productoId]
    );
  };

  const selectAllProductos = () => {
    const currentPageIds = currentProductos.map(p => p.id);
    const allCurrentSelected = currentPageIds.every(id => selectedProductos.includes(id));
    
    if (allCurrentSelected) {
      // Deseleccionar todos los de la página actual
      setSelectedProductos(prev => prev.filter(id => !currentPageIds.includes(id)));
    } else {
      // Seleccionar todos los de la página actual (mantener los de otras páginas)
      setSelectedProductos(prev => {
        const newSelection = [...prev];
        currentPageIds.forEach(id => {
          if (!newSelection.includes(id)) {
            newSelection.push(id);
          }
        });
        return newSelection;
      });
    }
  };

  const eliminarProductosSeleccionados = async () => {
    if (selectedProductos.length === 0) {
      alert('No hay productos seleccionados para eliminar');
      return;
    }

    const mensaje = `¿Estás seguro de que deseas eliminar ${selectedProductos.length} producto${selectedProductos.length > 1 ? 's' : ''}? Esta acción no se puede deshacer.`;
    
    if (window.confirm(mensaje)) {
      try {
        const response = await apiService.delete('/productos/bulk', {
          ids: selectedProductos
        });
        
        console.log('Bulk delete response:', response);
        alert(`${response.deletedCount} productos eliminados exitosamente`);
        
        // Reload data from backend
        await fetchProductos();
        setSelectedProductos([]);
        setIsSelectMode(false);
        
      } catch (error) {
        console.error('Error al eliminar productos:', error);
        alert(`Error al eliminar productos: ${error.message || 'Error desconocido'}`);
      }
    }
  };



  // Funciones para agregar productos
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoadingProduct(true);

    try {
      // Basic validation
      if (!formData.categoria_id || !formData.proveedor_id) {
        alert('Por favor selecciona una categoría y un proveedor');
        setLoadingProduct(false);
        return;
      }

      // Prepare data for backend API
      const productoData = {
        nombre: formData.nombre,
        precio: parseFloat(formData.precio),
        stock: parseInt(formData.stock),
        categoria_id: parseInt(formData.categoria_id),
        proveedor_id: parseInt(formData.proveedor_id)
      };

      console.log('Sending product to backend:', productoData);

      // Send product to backend
      const nuevoProducto = await apiService.post('/productos', productoData);
      console.log('Product created:', nuevoProducto);

      alert('Producto agregado exitosamente en el backend');

      // Reset form
      setFormData({
        nombre: "",
        precio: "",
        stock: "",
        categoria_id: "",
        proveedor_id: ""
      });

      setShowProductForm(false);
      
      // Reload products from backend
      await fetchProductos();

    } catch (error) {
      console.error('Error creating product:', error);
      alert(`Error al crear el producto: ${error.message || 'Error desconocido'}`);
    } finally {
      setLoadingProduct(false);
    }
  };


  const Pagination = ({ totalPages, currentPage, onPageChange }) => {
    const pageNumbers = [];
    const maxPagesToShow = 5;
    
    let startPage = Math.max(1, currentPage - Math.floor(maxPagesToShow / 2));
    let endPage = Math.min(totalPages, startPage + maxPagesToShow - 1);
    
    if (endPage - startPage + 1 < maxPagesToShow) {
      startPage = Math.max(1, endPage - maxPagesToShow + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pageNumbers.push(i);
    }

    return (
      <div className="pagination-container">
        <div className="pagination-info">
          Mostrando {indexOfFirstItem + 1} a {Math.min(indexOfLastItem, filteredProductos.length)} de {filteredProductos.length} productos
        </div>
        
        <div className="pagination">
          <button
            onClick={() => onPageChange(1)}
            disabled={currentPage === 1}
            className="pagination-btn"
            title="Primera página"
          >
            «
          </button>
          
          <button
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="pagination-btn"
            title="Página anterior"
          >
            ‹
          </button>
          
          {pageNumbers.map(number => (
            <button
              key={number}
              onClick={() => onPageChange(number)}
              className={`pagination-btn ${currentPage === number ? 'active' : ''}`}
            >
              {number}
            </button>
          ))}
          
          <button
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="pagination-btn"
            title="Página siguiente"
          >
            ›
          </button>
          
          <button
            onClick={() => onPageChange(totalPages)}
            disabled={currentPage === totalPages}
            className="pagination-btn"
            title="Última página"
          >
            »
          </button>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="content">
        <h1>Lista de Productos</h1>
        <p>Cargando productos...</p>
      </div>
    );
  }

  return (
    <div className="content">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1 style={{ margin: 0 }}>{isAdmin() ? 'Gestión de Productos' : 'Lista de Productos'}</h1>
        {isAdmin() && (
          <button
            onClick={() => setShowProductForm(!showProductForm)}
            style={{
              padding: '12px 24px',
              backgroundColor: '#2196f3',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              fontSize: '14px',
              fontWeight: '500',
              cursor: 'pointer',
              transition: 'background-color 0.2s'
            }}
            onMouseOver={(e) => e.target.style.backgroundColor = '#1976d2'}
            onMouseOut={(e) => e.target.style.backgroundColor = '#2196f3'}
          >
            {showProductForm ? 'Cancelar' : '+ Nuevo Producto'}
          </button>
        )}
      </div>

      {/* Nota informativa para vendedores */}
      {!isAdmin() && (
        <div style={{
          backgroundColor: '#e3f2fd',
          border: '1px solid #2196f3',
          borderRadius: '6px',
          padding: '12px 16px',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2196f3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"/>
            <path d="M12 16v-4"/>
            <path d="M12 8h.01"/>
          </svg>
          <span style={{ fontSize: '14px', color: '#1565c0' }}>
            Visualizando productos y stock. Solo los administradores pueden agregar o modificar productos.
          </span>
        </div>
      )}

      {/* Formulario de Nuevo Producto - Solo para Admin */}
      {isAdmin() && showProductForm && (
        <div style={{
          backgroundColor: '#f8f9fa',
          border: '1px solid #dee2e6',
          borderRadius: '8px',
          padding: '24px',
          marginBottom: '24px'
        }}>
          <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '20px', color: '#333' }}>
            Agregar Nuevo Producto
          </h3>
          
          <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: '500' }}>
                Nombre del Producto
              </label>
              <input
                type="text"
                name="nombre"
                value={formData.nombre}
                onChange={handleChange}
                placeholder="Ej: Martillo de acero"
                required
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ccc',
                  borderRadius: '4px',
                  fontSize: '14px'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: '500' }}>
                Precio (₲)
              </label>
              <input
                type="number"
                name="precio"
                value={formData.precio}
                onChange={handleChange}
                step="1"
                min="0"
                placeholder="150000"
                required
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ccc',
                  borderRadius: '4px',
                  fontSize: '14px'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: '500' }}>
                Stock Inicial
              </label>
              <input
                type="number"
                name="stock"
                value={formData.stock}
                onChange={handleChange}
                min="0"
                placeholder="10"
                required
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ccc',
                  borderRadius: '4px',
                  fontSize: '14px'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: '500' }}>
                Categoría
              </label>
              <select
                name="categoria_id"
                value={formData.categoria_id}
                onChange={handleChange}
                required
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ccc',
                  borderRadius: '4px',
                  fontSize: '14px'
                }}
              >
                <option value="">Seleccionar categoría</option>
                {categorias.map((categoria) => (
                  <option key={categoria.id} value={categoria.id}>
                    {categoria.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: '500' }}>
                Proveedor
              </label>
              <select
                name="proveedor_id"
                value={formData.proveedor_id}
                onChange={handleChange}
                required
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ccc',
                  borderRadius: '4px',
                  fontSize: '14px'
                }}
              >
                <option value="">Seleccionar proveedor</option>
                {proveedores.map((proveedor) => (
                  <option key={proveedor.id} value={proveedor.id}>
                    {proveedor.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', gap: '12px', paddingTop: '16px', borderTop: '1px solid #dee2e6' }}>
              <button
                type="button"
                onClick={() => setShowProductForm(false)}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#6c757d',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={loadingProduct}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#28a745',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: loadingProduct ? 'not-allowed' : 'pointer',
                  opacity: loadingProduct ? 0.7 : 1
                }}
              >
                {loadingProduct ? 'Guardando...' : 'Guardar Producto'}
              </button>
            </div>
          </form>
        </div>
      )}
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div className="search-container" style={{ flex: 1, marginRight: '20px' }}>
          <input
            type="text"
            placeholder="Buscar por nombre, código, categoría o proveedor..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="search-input"
          />
        </div>
        
        {/* Controles de selección múltiple - Solo para Admin */}
        {isAdmin() && currentProductos.length > 0 && (
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            {!isSelectMode ? (
              <button
                onClick={toggleSelectMode}
                style={{
                  padding: '6px 12px',
                  backgroundColor: '#6c757d',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  fontSize: '12px',
                  cursor: 'pointer'
                }}
              >
                Seleccionar Items
              </button>
            ) : (
              <>
                <span style={{ fontSize: '12px', color: '#666' }}>
                  {selectedProductos.length} seleccionado{selectedProductos.length !== 1 ? 's' : ''}
                </span>
                <button
                  onClick={selectAllProductos}
                  style={{
                    padding: '4px 8px',
                    backgroundColor: '#2196f3',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    fontSize: '11px',
                    cursor: 'pointer'
                  }}
                >
                  {selectedProductos.length === currentProductos.length ? 'Deseleccionar Todo' : 'Seleccionar Todo'}
                </button>
                <button
                  onClick={eliminarProductosSeleccionados}
                  disabled={selectedProductos.length === 0}
                  style={{
                    padding: '4px 8px',
                    backgroundColor: selectedProductos.length === 0 ? '#6c757d' : '#dc3545',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    fontSize: '11px',
                    cursor: selectedProductos.length === 0 ? 'not-allowed' : 'pointer',
                    opacity: selectedProductos.length === 0 ? 0.6 : 1
                  }}
                >
                  Eliminar Seleccionados
                </button>
                <button
                  onClick={toggleSelectMode}
                  style={{
                    padding: '4px 8px',
                    backgroundColor: '#6c757d',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    fontSize: '11px',
                    cursor: 'pointer'
                  }}
                >
                  Cancelar
                </button>
              </>
            )}
          </div>
        )}
      </div>
      

      <div className="table-container">
        <table>
          <thead>
            <tr style={{ background: 'linear-gradient(135deg, #2196f3 0%, #1565c0 100%)' }}>
              {isSelectMode && (
                <th style={{ padding: '18px 15px', textAlign: 'center', color: 'white', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '14px', width: '40px' }}>
                  <input
                    type="checkbox"
                    checked={currentProductos.length > 0 && currentProductos.every(p => selectedProductos.includes(p.id))}
                    onChange={selectAllProductos}
                    style={{ cursor: 'pointer' }}
                  />
                </th>
              )}
              <th style={{ padding: '18px 15px', textAlign: 'left', color: 'white', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '14px', width: '10%' }}>Código</th>
              <th style={{ padding: '18px 15px', textAlign: 'left', color: 'white', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '14px', width: '25%' }}>Nombre/Descripción</th>
              <th style={{ padding: '18px 15px', textAlign: 'left', color: 'white', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '14px', width: '12%' }}>Precio</th>
              <th style={{ padding: '18px 15px', textAlign: 'left', color: 'white', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '14px', width: '8%' }}>Stock</th>
              <th style={{ padding: '18px 15px', textAlign: 'left', color: 'white', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '14px', width: '15%' }}>Categoría</th>
              <th style={{ padding: '18px 15px', textAlign: 'left', color: 'white', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '14px', width: '15%' }}>Proveedor</th>
            </tr>
          </thead>
          <tbody>
            {currentProductos.length === 0 ? (
              <tr>
                <td colSpan={isSelectMode ? "7" : "6"} style={{ padding: '20px', textAlign: 'center', color: '#6c757d' }}>
                  {searchTerm ? 'No se encontraron productos que coincidan con la búsqueda' : 'No hay productos registrados'}
                </td>
              </tr>
            ) : (
              currentProductos.map((producto) => (
                <tr key={producto.id} style={{ 
                  borderBottom: '1px solid #f1f3f4',
                  backgroundColor: producto.stock === 0 ? '#ffebee' : producto.stock <= 5 ? '#fff3e0' : 'transparent'
                }}>
                  {isSelectMode && (
                    <td style={{ padding: '12px', textAlign: 'center' }}>
                      <input
                        type="checkbox"
                        checked={selectedProductos.includes(producto.id)}
                        onChange={() => toggleSelectProducto(producto.id)}
                        style={{ cursor: 'pointer' }}
                      />
                    </td>
                  )}
                  <td style={{ padding: '12px' }}>{producto.codigo}</td>
                  <td style={{ padding: '12px' }}>{producto.nombre}</td>
                  <td style={{ padding: '12px', width: '120px', minWidth: '120px', whiteSpace: 'nowrap' }}>{formatCurrency(producto.precio)}</td>
                  <td style={{ 
                    padding: '12px',
                    fontWeight: producto.stock <= 5 ? 'bold' : 'normal',
                    color: producto.stock === 0 ? '#d32f2f' : producto.stock <= 5 ? '#f57c00' : 'inherit'
                  }}>
                    {producto.stock}
                  </td>
                  <td style={{ padding: '12px' }}>{producto.categoria}</td>
                  <td style={{ padding: '12px' }}>{producto.proveedor}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <Pagination
          totalPages={totalPages}
          currentPage={currentPage}
          onPageChange={handlePageChange}
        />
      )}

    </div>
  );
}

export default ListarProductos;