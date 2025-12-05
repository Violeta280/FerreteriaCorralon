import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import "./Articulos.css";
import { apiService } from '../services/api';

function ListarProveedores() {
  const { isAdmin } = useAuth();
  const [proveedores, setProveedores] = useState([]);
  const [filteredProveedores, setFilteredProveedores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  
  // Estados para selección múltiple
  const [selectedProveedores, setSelectedProveedores] = useState([]);
  const [isSelectMode, setIsSelectMode] = useState(false);

  // Estados para agregar proveedor
  const [formData, setFormData] = useState({
    nombre: "",
    ruc: "",
    telefono: "",
    direccion: ""
  });
  const [loadingProvider, setLoadingProvider] = useState(false);

  useEffect(() => {
    fetchProveedores();
  }, []);

  useEffect(() => {
    const filtered = proveedores.filter(proveedor =>
      proveedor.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (proveedor.ruc && proveedor.ruc.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (proveedor.telefono && proveedor.telefono.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (proveedor.direccion && proveedor.direccion.toLowerCase().includes(searchTerm.toLowerCase()))
    );
    setFilteredProveedores(filtered);
    setCurrentPage(1);
  }, [searchTerm, proveedores]);

  // Refresh proveedores when component becomes visible
  useEffect(() => {
    const handleFocus = () => {
      fetchProveedores();
    };

    window.addEventListener('focus', handleFocus);
    
    // Also refresh when navigating back to this page
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        fetchProveedores();
      }
    };
    
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const fetchProveedores = async () => {
    try {
      console.log('=== CARGANDO PROVEEDORES DESDE BACKEND ===');
      const response = await apiService.get('/proveedores');
      console.log('Proveedores desde backend:', response);
      setProveedores(response);
      setLoading(false);
    } catch (error) {
      console.error('Error al cargar proveedores:', error);
      // Fallback to localStorage if backend fails
      console.log('Fallback a localStorage');
      loadMockAndLocalStorageData();
      setLoading(false);
    }
  };

  const loadMockAndLocalStorageData = () => {
    console.log('=== CARGANDO PROVEEDORES ===');
    
    // Cargar desde el sistema unificado de proveedores
    let todosLosProveedores = JSON.parse(localStorage.getItem('todoslosproveedores') || '[]');
    
    // Si no existen proveedores unificados, inicializar con datos mock y proveedores del usuario
    if (todosLosProveedores.length === 0) {
      const mockData = [
        {
          id: 1,
          codigo: 'PROV001',
          nombre: 'Distribuidora Central S.A.',
          ruc: '80012345-7',
          telefono: '021-555-0001',
          direccion: 'Av. Mariscal López 1234, Asunción',
          contacto: 'Juan Pérez',
          tipo_producto: 'Herramientas y Materiales',
          esMock: true
        },
        {
          id: 2,
          codigo: 'PROV002',
          nombre: 'Ferretería Industrial del Este',
          ruc: '80023456-8',
          telefono: '061-444-0002',
          direccion: 'Ruta 2 Km 15, Ciudad del Este',
          contacto: 'María González',
          tipo_producto: 'Materiales de Construcción',
          esMock: true
        },
        {
          id: 3,
          codigo: 'PROV003',
          nombre: 'Pinturas y Acabados SA',
          ruc: '80034567-9',
          telefono: '021-333-0003',
          direccion: 'Av. España 567, Asunción',
          contacto: 'Carlos Rodríguez',
          tipo_producto: 'Pinturas y Barnices',
          esMock: true
        }
      ];

      // Cargar proveedores creados por el usuario
      const proveedoresUsuario = JSON.parse(localStorage.getItem('proveedores') || '[]');
      
      todosLosProveedores = [...mockData, ...proveedoresUsuario];
      localStorage.setItem('todoslosproveedores', JSON.stringify(todosLosProveedores));
    }
    
    console.log('Total proveedores a mostrar:', todosLosProveedores.length, todosLosProveedores);
    
    setProveedores(todosLosProveedores);
  };

  // Pagination logic
  const totalPages = Math.ceil(filteredProveedores.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentProveedores = filteredProveedores.slice(indexOfFirstItem, indexOfLastItem);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  // Funciones para selección múltiple
  const toggleSelectMode = () => {
    setIsSelectMode(!isSelectMode);
    setSelectedProveedores([]);
  };

  const toggleSelectProveedor = (proveedorId) => {
    setSelectedProveedores(prev => 
      prev.includes(proveedorId) 
        ? prev.filter(id => id !== proveedorId)
        : [...prev, proveedorId]
    );
  };

  const selectAllProveedores = () => {
    const currentPageIds = currentProveedores.map(p => p.id);
    const allCurrentSelected = currentPageIds.every(id => selectedProveedores.includes(id));
    
    if (allCurrentSelected) {
      // Deseleccionar todos los de la página actual
      setSelectedProveedores(prev => prev.filter(id => !currentPageIds.includes(id)));
    } else {
      // Seleccionar todos los de la página actual (mantener los de otras páginas)
      setSelectedProveedores(prev => {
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

  const eliminarProveedoresSeleccionados = async () => {
    if (selectedProveedores.length === 0) {
      alert('No hay proveedores seleccionados para eliminar');
      return;
    }

    const mensaje = `¿Estás seguro de que deseas eliminar ${selectedProveedores.length} proveedor${selectedProveedores.length > 1 ? 'es' : ''}? Esta acción no se puede deshacer.`;
    
    if (window.confirm(mensaje)) {
      try {
        const response = await apiService.delete('/proveedores/bulk', {
          ids: selectedProveedores
        });
        
        console.log('Bulk delete response:', response);
        alert(`${response.deletedCount} proveedores eliminados exitosamente`);
        
        // Reload data from backend
        await fetchProveedores();
        setSelectedProveedores([]);
        setIsSelectMode(false);
        
      } catch (error) {
        console.error('Error al eliminar proveedores:', error);
        alert(`Error al eliminar proveedores: ${error.message || 'Error desconocido'}`);
      }
    }
  };

  // Funciones para agregar proveedores
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoadingProvider(true);

    try {
      // Create proveedor via backend API
      const nuevoProveedor = {
        nombre: formData.nombre,
        ruc: formData.ruc,
        telefono: formData.telefono,
        direccion: formData.direccion
      };

      console.log('Enviando proveedor al backend:', nuevoProveedor);
      const response = await apiService.post('/proveedores', nuevoProveedor);
      console.log('Proveedor creado en backend:', response);

      alert('Proveedor agregado exitosamente');

      // Reset form
      setFormData({
        nombre: "",
        ruc: "",
        telefono: "",
        direccion: ""
      });

      setLoadingProvider(false);
      fetchProveedores(); // Recargar la lista de proveedores
    } catch (error) {
      console.error('Error al crear proveedor:', error);
      alert(`Error al crear proveedor: ${error.message || 'Error desconocido'}`);
      setLoadingProvider(false);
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
          Mostrando {indexOfFirstItem + 1} a {Math.min(indexOfLastItem, filteredProveedores.length)} de {filteredProveedores.length} proveedores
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
        <h1>GESTIÓN DE PROVEEDORES</h1>
        <p>Cargando proveedores...</p>
      </div>
    );
  }

  return (
    <div className="content">
      <div style={{ marginBottom: '20px' }}>
        <h1 style={{ margin: 0 }}>Nuevo Proveedor</h1>
      </div>

      {/* Formulario de Nuevo Proveedor - Solo para Admin */}
      {isAdmin() && (
        <div style={{
          backgroundColor: '#f8f9fa',
          border: '1px solid #dee2e6',
          borderRadius: '8px',
          padding: '24px',
          marginBottom: '24px'
        }}>
          <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '20px', color: '#333' }}>
            Agregar Nuevo Proveedor
          </h3>
          
          <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: '500' }}>
                Nombre del Proveedor
              </label>
              <input
                type="text"
                name="nombre"
                value={formData.nombre}
                onChange={handleChange}
                placeholder="Ej: Distribuidora Central S.A."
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
                RUC
              </label>
              <input
                type="text"
                name="ruc"
                value={formData.ruc}
                onChange={handleChange}
                placeholder="80012345-7"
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
                Teléfono
              </label>
              <input
                type="text"
                name="telefono"
                value={formData.telefono}
                onChange={handleChange}
                placeholder="021-555-0000"
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ccc',
                  borderRadius: '4px',
                  fontSize: '14px'
                }}
              />
            </div>

            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: '500' }}>
                Dirección
              </label>
              <textarea
                name="direccion"
                value={formData.direccion}
                onChange={handleChange}
                placeholder="Av. Mariscal López 1234, Asunción"
                rows="3"
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ccc',
                  borderRadius: '4px',
                  fontSize: '14px',
                  resize: 'vertical'
                }}
              />
            </div>

            <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', gap: '12px', paddingTop: '16px', borderTop: '1px solid #dee2e6' }}>
              <button
                type="submit"
                disabled={loadingProvider}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#28a745',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: loadingProvider ? 'not-allowed' : 'pointer',
                  opacity: loadingProvider ? 0.7 : 1
                }}
              >
                {loadingProvider ? 'Guardando...' : 'Guardar Proveedor'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Título de la sección de listado */}
      <div style={{ marginTop: '40px', marginBottom: '20px' }}>
        <h2 style={{ margin: 0, fontSize: '24px', fontWeight: '600', color: '#333' }}>Listado de Proveedores</h2>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div className="search-container" style={{ flex: 1, marginRight: '20px' }}>
          <input
            type="text"
            placeholder="Buscar proveedores..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="search-input"
          />
        </div>
        
        {/* Controles de selección múltiple - Solo para Admin */}
        {isAdmin() && currentProveedores.length > 0 && (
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
                  {selectedProveedores.length} seleccionado{selectedProveedores.length !== 1 ? 's' : ''}
                </span>
                <button
                  onClick={selectAllProveedores}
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
                  {selectedProveedores.length === currentProveedores.length ? 'Deseleccionar Todo' : 'Seleccionar Todo'}
                </button>
                <button
                  onClick={eliminarProveedoresSeleccionados}
                  disabled={selectedProveedores.length === 0}
                  style={{
                    padding: '4px 8px',
                    backgroundColor: selectedProveedores.length === 0 ? '#6c757d' : '#dc3545',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    fontSize: '11px',
                    cursor: selectedProveedores.length === 0 ? 'not-allowed' : 'pointer',
                    opacity: selectedProveedores.length === 0 ? 0.6 : 1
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
                    checked={currentProveedores.length > 0 && currentProveedores.every(p => selectedProveedores.includes(p.id))}
                    onChange={selectAllProveedores}
                    style={{ cursor: 'pointer' }}
                  />
                </th>
              )}
              <th style={{ padding: '18px 15px', textAlign: 'left', color: 'white', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '14px', width: '10%' }}>ID</th>
              <th style={{ padding: '18px 15px', textAlign: 'left', color: 'white', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '14px', width: '30%' }}>Nombre</th>
              <th style={{ padding: '18px 15px', textAlign: 'left', color: 'white', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '14px', width: '20%' }}>RUC</th>
              <th style={{ padding: '18px 15px', textAlign: 'left', color: 'white', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '14px', width: '15%' }}>Teléfono</th>
              <th style={{ padding: '18px 15px', textAlign: 'left', color: 'white', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '14px', width: '25%' }}>Dirección</th>
            </tr>
          </thead>
          <tbody>
            {currentProveedores.length === 0 ? (
              <tr>
                <td colSpan={isSelectMode ? "6" : "5"} style={{ padding: '20px', textAlign: 'center', color: '#6c757d' }}>
                  {searchTerm ? 'No se encontraron proveedores que coincidan con la búsqueda' : 'No hay proveedores registrados'}
                </td>
              </tr>
            ) : (
              currentProveedores.map((proveedor) => (
                <tr key={proveedor.id} style={{ 
                  borderBottom: '1px solid #f1f3f4'
                }}>
                  {isSelectMode && (
                    <td style={{ padding: '12px', textAlign: 'center' }}>
                      <input
                        type="checkbox"
                        checked={selectedProveedores.includes(proveedor.id)}
                        onChange={() => toggleSelectProveedor(proveedor.id)}
                        style={{ cursor: 'pointer' }}
                      />
                    </td>
                  )}
                  <td style={{ padding: '12px' }}>{proveedor.id}</td>
                  <td style={{ padding: '12px' }}>{proveedor.nombre}</td>
                  <td style={{ padding: '12px' }}>{proveedor.ruc || 'N/A'}</td>
                  <td style={{ padding: '12px' }}>{proveedor.telefono || 'N/A'}</td>
                  <td style={{ padding: '12px' }}>{proveedor.direccion || 'N/A'}</td>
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

export default ListarProveedores;