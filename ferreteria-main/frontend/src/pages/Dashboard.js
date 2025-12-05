import React, { useState, useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import Layout from "../components/layout/Layout";
import IngresarProducto from "./IngresarProducto";
import ListarProductos from "./ListarProductos";
import NuevaVenta from "./NuevaVenta";
import HistorialVentas from "./HistorialVentas";
import ListarClientes from "./ListarClientes";
import AgregarCliente from "./AgregarCliente";
import ListarProveedores from "./ListarProveedores";
import GestionUsuarios from "./GestionUsuarios";
import CambiarContrasena from "./CambiarContrasena";
import ConfiguracionSeguridad from "./ConfiguracionSeguridad";
import EditarPerfil from "./EditarPerfil";
import RecuperarContrasena from "./RecuperarContrasena";
import { formatCurrency } from "../utils/currency";
import "../styles/Dashboard.css";

const PanelHome = () => {
  const [stats, setStats] = useState({
    totalProductos: 0,
    ventasDelMes: 0,
    comprobantesDelMes: 0
  });

  useEffect(() => {
    cargarEstadisticas();
  }, []);

  const cargarEstadisticas = () => {
    // Cargar productos
    const productos = JSON.parse(localStorage.getItem('todolosproductos') || '[]');
    const totalProductos = productos.length;

    // Cargar comprobantes
    const comprobantes = JSON.parse(localStorage.getItem('comprobantes') || '[]');
    
    // Obtener mes y año actual
    const fechaActual = new Date();
    const mesActual = fechaActual.getMonth();
    const anioActual = fechaActual.getFullYear();

    // Filtrar comprobantes del mes actual
    const comprobantesDelMes = comprobantes.filter(comprobante => {
      const fechaComprobante = new Date(comprobante.fecha);
      return fechaComprobante.getMonth() === mesActual && 
             fechaComprobante.getFullYear() === anioActual;
    });

    // Calcular total de ventas del mes
    const ventasDelMes = comprobantesDelMes.reduce((total, comprobante) => {
      return total + (comprobante.monto || 0);
    }, 0);

    setStats({
      totalProductos,
      ventasDelMes,
      comprobantesDelMes: comprobantesDelMes.length
    });
  };

  return (
    <div className="panel-home">
      <div className="panel-home__header">
        <div className="panel-home__header-icon">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            {/* Llave inglesa diagonal */}
            <path d="M7 7l10 10"/>
            <path d="M6 8l3-3"/>
            <path d="M15 15l3 3"/>
            <path d="M5 9l2-2"/>
            {/* Destornillador diagonal cruzado */}
            <path d="M17 7L7 17"/>
            <circle cx="17" cy="7" r="1.5" fill="currentColor"/>
            <circle cx="7" cy="17" r="1.5" fill="currentColor"/>
          </svg>
        </div>
        <h1>Ferretería Corralón Tajy</h1>
        <p>Gestiona tu ferretería de manera eficiente y profesional</p>
      </div>
      
      <div className="panel-stats">
        <div className="stat-card">
          <div className="stat-card__content">
            <h3>Productos</h3>
            <p className="stat-card__value">{stats.totalProductos}</p>
            <p className="stat-card__label">En inventario</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-card__content">
            <h3>Ventas del Mes</h3>
            <p className="stat-card__value">{formatCurrency(stats.ventasDelMes)}</p>
            <p className="stat-card__label">Ingresos totales</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-card__content">
            <h3>Comprobantes</h3>
            <p className="stat-card__value">{stats.comprobantesDelMes}</p>
            <p className="stat-card__label">Generados este mes</p>
          </div>
        </div>
      </div>
    
  </div>
  );
};

function Panel() {
  return (
    <Layout>
      <Routes>
        {/* Productos */}
        <Route path="/productos/ingresar" element={<IngresarProducto />} />
        <Route path="/productos/listar" element={<ListarProductos />} />
        
        {/* Clientes */}
        <Route path="/clientes/listar" element={<ListarClientes />} />
        <Route path="/clientes/nuevo" element={<AgregarCliente />} />
        
        {/* Proveedores */}
        <Route path="/proveedores/listar" element={<ListarProveedores />} />

        {/* Usuarios */}
        <Route path="/usuarios" element={<GestionUsuarios />} />
        
        {/* Ventas */}
        <Route path="/ventas/nueva" element={<NuevaVenta />} />
        <Route path="/ventas/historial" element={<HistorialVentas />} />
        
        {/* Administración */}
        <Route path="/admin/cambiar-contrasena" element={<CambiarContrasena />} />
        <Route path="/admin/configuracion-seguridad" element={<ConfiguracionSeguridad />} />
        <Route path="/admin/editar-perfil" element={<EditarPerfil />} />
        <Route path="/admin/recuperar-contrasena" element={<RecuperarContrasena />} />
        
        {/* Panel Home */}
        <Route path="/" element={<PanelHome />} />
      </Routes>
    </Layout>
  );
}

export default Panel;