import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import '../styles/ListarClientes.css';
import { apiService } from '../services/api';

function ListarClientes() {
  const { isAdmin } = useAuth();
  const [clientes, setClientes] = useState([]);
  const [filteredClientes, setFilteredClientes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  
  // Estados para selección múltiple
  const [selectedClientes, setSelectedClientes] = useState([]);
  const [isSelectMode, setIsSelectMode] = useState(false);
  
  // Estados para agregar cliente
  const [showClientForm, setShowClientForm] = useState(false);
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    telefono: '',
    direccion: '',
    documento: '',
    tipo_documento: 'CI'
  });
  const [loadingForm, setLoadingForm] = useState(false);

  useEffect(() => {
    fetchClientes();
  }, []);

  useEffect(() => {
    const filtered = clientes.filter(cliente =>
      cliente.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cliente.email.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredClientes(filtered);
    setCurrentPage(1);
  }, [searchTerm, clientes]);

  const fetchClientes = async () => {
    setLoading(true);
    console.log('=== CARGANDO CLIENTES ===');
    loadMockAndLocalStorageData();
    setLoading(false);
  };

  const loadMockAndLocalStorageData = () => {
    console.log('=== CARGANDO CLIENTES ===');
    
    // Datos mock iniciales
    const mockData = getMockClientes();

    // Cargar clientes desde localStorage
    const clientesGuardados = JSON.parse(localStorage.getItem('clientes') || '[]');
    console.log('Clientes en localStorage:', clientesGuardados.length, clientesGuardados);

    // Combinar datos mock con clientes guardados
    const todosLosClientes = [...mockData, ...clientesGuardados];
    console.log('Total clientes a mostrar:', todosLosClientes.length, todosLosClientes);
    
    setClientes(todosLosClientes);
  };

  const getMockClientes = () => [
    { id: 1, nombre: 'Juan Pérez', email: 'juan@email.com', telefono: '0981-123-456', direccion: 'Asunción, Paraguay' },
    { id: 2, nombre: 'María García', email: 'maria@email.com', telefono: '0982-234-567', direccion: 'San Lorenzo, Paraguay' },
    { id: 3, nombre: 'Carlos López', email: 'carlos@email.com', telefono: '0983-345-678', direccion: 'Fernando de la Mora, Paraguay' },
    { id: 4, nombre: 'Ana Martínez', email: 'ana@email.com', telefono: '0984-456-789', direccion: 'Lambaré, Paraguay' },
    { id: 5, nombre: 'Luis Rodríguez', email: 'luis@email.com', telefono: '0985-567-890', direccion: 'Luque, Paraguay' },
    { id: 6, nombre: 'Sofia Benítez', email: 'sofia@email.com', telefono: '0986-678-901', direccion: 'Villa Elisa, Paraguay' },
    { id: 7, nombre: 'Roberto Silva', email: 'roberto@email.com', telefono: '0987-789-012', direccion: 'Capiatá, Paraguay' },
    { id: 8, nombre: 'Laura Vega', email: 'laura@email.com', telefono: '0988-890-123', direccion: 'Ñemby, Paraguay' },
    { id: 9, nombre: 'Diego Torres', email: 'diego@email.com', telefono: '0989-901-234', direccion: 'Mariano Roque Alonso, Paraguay' },
    { id: 10, nombre: 'Carmen Flores', email: 'carmen@email.com', telefono: '0980-012-345', direccion: 'Villa Hayes, Paraguay' },
    { id: 11, nombre: 'Pablo Guerrero', email: 'pablo@email.com', telefono: '0981-123-789', direccion: 'Itauguá, Paraguay' },
    { id: 12, nombre: 'Lucía Morales', email: 'lucia@email.com', telefono: '0982-234-890', direccion: 'Guarambaré, Paraguay' },
    { id: 13, nombre: 'Fernando Castro', email: 'fernando@email.com', telefono: '0983-345-901', direccion: 'San Antonio, Paraguay' },
    { id: 14, nombre: 'Elena Ramírez', email: 'elena@email.com', telefono: '0984-456-012', direccion: 'Villeta, Paraguay' },
    { id: 15, nombre: 'Andrés Mendoza', email: 'andres@email.com', telefono: '0985-567-123', direccion: 'Areguá, Paraguay' }
  ];

  const totalPages = Math.ceil(filteredClientes.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentClientes = filteredClientes.slice(indexOfFirstItem, indexOfLastItem);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleEdit = (cliente) => {
    alert(`Función de editar cliente: ${cliente.nombre} (ID: ${cliente.id})`);
    // TODO: Implement edit functionality
  };

  const handleDelete = (id) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar este cliente?')) {
      // Remove from localStorage (only affects user-created clients)
      const clientesGuardados = JSON.parse(localStorage.getItem('clientes') || '[]');
      const updatedClientes = clientesGuardados.filter(c => c.id !== id);
      localStorage.setItem('clientes', JSON.stringify(updatedClientes));
      
      alert('Cliente eliminado exitosamente');
      fetchClientes();
    }
  };

  // Funciones para selección múltiple
  const toggleSelectMode = () => {
    setIsSelectMode(!isSelectMode);
    setSelectedClientes([]);
  };

  const toggleSelectCliente = (clienteId) => {
    setSelectedClientes(prev => 
      prev.includes(clienteId) 
        ? prev.filter(id => id !== clienteId)
        : [...prev, clienteId]
    );
  };

  const selectAllClientes = () => {
    const currentPageIds = currentClientes.map(c => c.id);
    const allCurrentSelected = currentPageIds.every(id => selectedClientes.includes(id));
    
    if (allCurrentSelected) {
      // Deseleccionar todos los de la página actual
      setSelectedClientes(prev => prev.filter(id => !currentPageIds.includes(id)));
    } else {
      // Seleccionar todos los de la página actual (mantener los de otras páginas)
      setSelectedClientes(prev => {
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

  const eliminarClientesSeleccionados = async () => {
    if (selectedClientes.length === 0) {
      alert('No hay clientes seleccionados para eliminar');
      return;
    }

    const mensaje = `¿Estás seguro de que deseas eliminar ${selectedClientes.length} cliente${selectedClientes.length > 1 ? 's' : ''}? Esta acción no se puede deshacer.`;
    
    if (window.confirm(mensaje)) {
      try {
        const response = await apiService.delete('/clientes/bulk', {
          ids: selectedClientes
        });
        
        console.log('Bulk delete response:', response);
        alert(`${response.deletedCount} clientes eliminados exitosamente`);
        
        // Reload data from backend
        await fetchClientes();
        setSelectedClientes([]);
        setIsSelectMode(false);
        
      } catch (error) {
        console.error('Error al eliminar clientes:', error);
        alert(`Error al eliminar clientes: ${error.message || 'Error desconocido'}`);
      }
    }
  };

  // Funciones para agregar cliente
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoadingForm(true);

    console.log('Datos del cliente a enviar:', formData);

    // Validaciones básicas
    if (!formData.nombre.trim()) {
      alert('El nombre es obligatorio');
      setLoadingForm(false);
      return;
    }

    if (!formData.email.trim()) {
      alert('El email es obligatorio');
      setLoadingForm(false);
      return;
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      alert('Por favor ingresa un email válido');
      setLoadingForm(false);
      return;
    }

    const clienteData = {
      nombre: formData.nombre.trim(),
      email: formData.email.trim().toLowerCase(),
      telefono: formData.telefono.trim(),
      direccion: formData.direccion.trim(),
      documento: formData.documento.trim(),
      tipo_documento: formData.tipo_documento
    };

    // En modo desarrollo, guardar directamente en localStorage
    let clientesGuardados = JSON.parse(localStorage.getItem('clientes') || '[]');
    
    // Si hay clientes con IDs muy grandes (timestamps), limpiarlos
    clientesGuardados = clientesGuardados.filter(c => c.id <= 1000);
    
    // Generar ID secuencial: empezar desde 16 (después de los mock) o el siguiente disponible
    const maxId = clientesGuardados.length > 0 ? Math.max(...clientesGuardados.map(c => c.id)) : 15;
    const nuevoCliente = {
      id: maxId + 1,
      ...clienteData
    };
    clientesGuardados.push(nuevoCliente);
    localStorage.setItem('clientes', JSON.stringify(clientesGuardados));
    
    console.log('Cliente guardado en localStorage:', nuevoCliente);
    console.log('Total clientes guardados:', clientesGuardados.length);
    alert('Cliente agregado exitosamente');
    
    // Limpiar formulario
    setFormData({
      nombre: '',
      email: '',
      telefono: '',
      direccion: '',
      documento: '',
      tipo_documento: 'CI'
    });
    
    setShowClientForm(false);
    setLoadingForm(false);
    fetchClientes(); // Recargar la lista de clientes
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
          Mostrando {indexOfFirstItem + 1} a {Math.min(indexOfLastItem, filteredClientes.length)} de {filteredClientes.length} clientes
        </div>
        
        <div className="pagination">
          <button
            onClick={() => onPageChange(1)}
            disabled={currentPage === 1}
            className="pagination-btn"
          >
            Primera
          </button>
          
          <button
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="pagination-btn"
          >
            Anterior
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
          >
            Siguiente
          </button>
          
          <button
            onClick={() => onPageChange(totalPages)}
            disabled={currentPage === totalPages}
            className="pagination-btn"
          >
            Última
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="content">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1 style={{ margin: 0 }}>Gestión de Clientes</h1>
        <button
          onClick={() => setShowClientForm(!showClientForm)}
          style={{
            padding: '12px 24px',
            backgroundColor: '#28a745',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            fontSize: '14px',
            fontWeight: '500',
            cursor: 'pointer',
            transition: 'background-color 0.2s'
          }}
          onMouseOver={(e) => e.target.style.backgroundColor = '#218838'}
          onMouseOut={(e) => e.target.style.backgroundColor = '#28a745'}
        >
          {showClientForm ? 'Cancelar' : '+ Nuevo Cliente'}
        </button>
      </div>

      {/* Formulario de Nuevo Cliente */}
      {showClientForm && (
        <div style={{
          backgroundColor: '#f8f9fa',
          border: '1px solid #dee2e6',
          borderRadius: '8px',
          padding: '24px',
          marginBottom: '24px'
        }}>
          <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '20px', color: '#333' }}>
            Agregar Nuevo Cliente
          </h3>
          
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: '500' }}>
                  Nombre Completo *
                </label>
                <input
                  type="text"
                  name="nombre"
                  value={formData.nombre}
                  onChange={handleChange}
                  placeholder="Juan Pérez"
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
                  Email *
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="juan@email.com"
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
                  Teléfono
                </label>
                <input
                  type="tel"
                  name="telefono"
                  value={formData.telefono}
                  onChange={handleChange}
                  placeholder="0981-123-456"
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
                  Tipo de Documento
                </label>
                <select
                  name="tipo_documento"
                  value={formData.tipo_documento}
                  onChange={handleChange}
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '1px solid #ccc',
                    borderRadius: '4px',
                    fontSize: '14px'
                  }}
                >
                  <option value="CI">Cédula de Identidad</option>
                  <option value="RUC">RUC</option>
                  <option value="PASAPORTE">Pasaporte</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: '500' }}>
                  Número de Documento
                </label>
                <input
                  type="text"
                  name="documento"
                  value={formData.documento}
                  onChange={handleChange}
                  placeholder="1234567"
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '1px solid #ccc',
                    borderRadius: '4px',
                    fontSize: '14px'
                  }}
                />
              </div>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: '500' }}>
                Dirección
              </label>
              <textarea
                name="direccion"
                value={formData.direccion}
                onChange={handleChange}
                placeholder="Calle, número, barrio, ciudad"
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

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', paddingTop: '16px', borderTop: '1px solid #dee2e6' }}>
              <button
                type="button"
                onClick={() => setShowClientForm(false)}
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
                disabled={loadingForm}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#28a745',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: loadingForm ? 'not-allowed' : 'pointer',
                  opacity: loadingForm ? 0.7 : 1
                }}
              >
                {loadingForm ? 'Guardando...' : 'Guardar Cliente'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div className="search-container" style={{ flex: 1, marginRight: '20px' }}>
          <input
            type="text"
            placeholder="Buscar por nombre o email..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="search-input"
          />
        </div>
        
        {/* Controles de selección múltiple - Solo para Admin */}
        {isAdmin() && currentClientes.length > 0 && (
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
                  {selectedClientes.length} seleccionado{selectedClientes.length !== 1 ? 's' : ''}
                </span>
                <button
                  onClick={selectAllClientes}
                  style={{
                    padding: '4px 8px',
                    backgroundColor: '#28a745',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    fontSize: '11px',
                    cursor: 'pointer'
                  }}
                >
                  {selectedClientes.length === currentClientes.length ? 'Deseleccionar Todo' : 'Seleccionar Todo'}
                </button>
                <button
                  onClick={eliminarClientesSeleccionados}
                  disabled={selectedClientes.length === 0}
                  style={{
                    padding: '4px 8px',
                    backgroundColor: selectedClientes.length === 0 ? '#6c757d' : '#dc3545',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    fontSize: '11px',
                    cursor: selectedClientes.length === 0 ? 'not-allowed' : 'pointer',
                    opacity: selectedClientes.length === 0 ? 0.6 : 1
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

      {loading ? (
        <div style={{ padding: '20px', textAlign: 'center', color: '#6c757d' }}>
          Cargando clientes...
        </div>
      ) : (
        <>
          <div className="table-container">
            <table>
              <thead>
                <tr style={{ background: 'linear-gradient(135deg, #28a745 0%, #20c997 100%)' }}>
                  {isSelectMode && (
                    <th style={{ padding: '18px 15px', textAlign: 'center', color: 'white', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '14px', width: '40px' }}>
                      <input
                        type="checkbox"
                        checked={currentClientes.length > 0 && currentClientes.every(c => selectedClientes.includes(c.id))}
                        onChange={selectAllClientes}
                        style={{ cursor: 'pointer' }}
                      />
                    </th>
                  )}
                  <th style={{ padding: '18px 15px', textAlign: 'left', color: 'white', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '14px', width: '8%' }}>ID</th>
                  <th style={{ padding: '18px 15px', textAlign: 'left', color: 'white', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '14px', width: '22%' }}>Nombre</th>
                  <th style={{ padding: '18px 15px', textAlign: 'left', color: 'white', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '14px', width: '22%' }}>Email</th>
                  <th style={{ padding: '18px 15px', textAlign: 'left', color: 'white', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '14px', width: '13%' }}>Teléfono</th>
                  <th style={{ padding: '18px 15px', textAlign: 'left', color: 'white', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '14px', width: '20%' }}>Dirección</th>
                </tr>
              </thead>
              <tbody>
                {currentClientes.length === 0 ? (
                  <tr>
                    <td colSpan={isSelectMode ? "7" : "6"} style={{ padding: '20px', textAlign: 'center', color: '#6c757d' }}>
                      {searchTerm ? 'No se encontraron clientes que coincidan con la búsqueda' : 'No hay clientes registrados'}
                    </td>
                  </tr>
                ) : (
                  currentClientes.map(cliente => (
                    <tr key={cliente.id} style={{ 
                      borderBottom: '1px solid #f1f3f4'
                    }}>
                      {isSelectMode && (
                        <td style={{ padding: '12px', textAlign: 'center' }}>
                          <input
                            type="checkbox"
                            checked={selectedClientes.includes(cliente.id)}
                            onChange={() => toggleSelectCliente(cliente.id)}
                            style={{ cursor: 'pointer' }}
                          />
                        </td>
                      )}
                      <td style={{ padding: '12px' }}>{cliente.id}</td>
                      <td style={{ padding: '12px' }}>{cliente.nombre}</td>
                      <td style={{ padding: '12px' }}>{cliente.email}</td>
                      <td style={{ padding: '12px' }}>{cliente.telefono || 'N/A'}</td>
                      <td style={{ padding: '12px' }}>{cliente.direccion || 'N/A'}</td>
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
        </>
      )}
    </div>
  );
}

export default ListarClientes;