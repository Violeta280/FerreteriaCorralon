import React, { useState } from 'react';
import '../styles/AgregarCliente.css';

function AgregarCliente() {
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    telefono: '',
    direccion: '',
    documento: '',
    tipo_documento: 'CI'
  });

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

    console.log('Datos del cliente a enviar:', formData);

    // Validaciones básicas
    if (!formData.nombre.trim()) {
      alert('El nombre es obligatorio');
      setLoading(false);
      return;
    }

    if (!formData.email.trim()) {
      alert('El email es obligatorio');
      setLoading(false);
      return;
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      alert('Por favor ingresa un email válido');
      setLoading(false);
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
    
    setLoading(false);
  };

  return (
    <div className="agregar-cliente-container">
      <div className="agregar-cliente-header">
        <h1>Ingresar Cliente</h1>
        <p>Completa los datos del cliente para agregarlo al sistema</p>
      </div>

      <form onSubmit={handleSubmit} className="cliente-form">
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="nombre">Nombre Completo *</label>
            <input
              type="text"
              id="nombre"
              name="nombre"
              value={formData.nombre}
              onChange={handleChange}
              placeholder="Juan Pérez"
              required
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email *</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="juan@email.com"
              required
              className="form-input"
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="telefono">Teléfono</label>
            <input
              type="tel"
              id="telefono"
              name="telefono"
              value={formData.telefono}
              onChange={handleChange}
              placeholder="0981-123-456"
              className="form-input"
            />
          </div>

          <div className="form-group" style={{ flex: '0 0 48%' }}>
            <label htmlFor="tipo_documento">Tipo de Documento</label>
            <select
              id="tipo_documento"
              name="tipo_documento"
              value={formData.tipo_documento}
              onChange={handleChange}
              className="form-select"
            >
              <option value="CI">Cédula de Identidad</option>
              <option value="RUC">RUC</option>
              <option value="PASAPORTE">Pasaporte</option>
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group full-width">
            <label htmlFor="documento">Número de Documento</label>
            <input
              type="text"
              id="documento"
              name="documento"
              value={formData.documento}
              onChange={handleChange}
              placeholder="1234567"
              className="form-input"
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group full-width">
            <label htmlFor="direccion">Dirección</label>
            <textarea
              id="direccion"
              name="direccion"
              value={formData.direccion}
              onChange={handleChange}
              placeholder="Calle, número, barrio, ciudad"
              rows="3"
              className="form-textarea"
            />
          </div>
        </div>

        <div className="form-actions">
          <button
            type="submit"
            disabled={loading}
            className={`btn-submit ${loading ? 'loading' : ''}`}
          >
            {loading ? 'Guardando...' : 'Guardar Cliente'}
          </button>
          
          <button
            type="button"
            onClick={() => setFormData({
              nombre: '',
              email: '',
              telefono: '',
              direccion: '',
              documento: '',
              tipo_documento: 'CI'
            })}
            className="btn-reset"
          >
            Limpiar Formulario
          </button>
        </div>
      </form>
    </div>
  );
}

export default AgregarCliente;