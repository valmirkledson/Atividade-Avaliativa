
import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Explore from './pages/Explore';
import EventDetails from './pages/EventDetails';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import MyEvents from './pages/MyEvents';
import CreateEditEvent from './pages/CreateEditEvent';
import MyRegistrations from './pages/MyRegistrations';
import Settings from './pages/Settings';
import { api } from './services/api';

const App = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Verificar se há usuário logado ao carregar
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('campus_events_token');
      if (token) {
        try {
          const userData = await api.me();
          setUser(userData);
        } catch (error) {
          console.error('Token inválido:', error);
          localStorage.removeItem('campus_events_token');
          setUser(null);
        } finally {
          setLoading(false);
        }
      } else {
        setLoading(false);
      }
    };
    checkAuth();
  }, []);

  const handleLogout = () => {
    setUser(null);
    api.logout();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-gray-400 font-medium">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <Layout user={user} onLogout={handleLogout}>
      <Routes>
        <Route path="/" element={<Explore />} />
        <Route path="/evento/:id" element={<EventDetails user={user} />} />
        <Route path="/login" element={<Login onLogin={setUser} />} />
        <Route path="/cadastro" element={<Register />} />
        
        {/* Protected Routes */}
        <Route 
          path="/dashboard" 
          element={user?.role === 'organizer' ? <Dashboard user={user} /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/meus-eventos" 
          element={user?.role === 'organizer' ? <MyEvents user={user} /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/configuracoes" 
          element={user ? <Settings user={user} onLogout={handleLogout} /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/criar-evento" 
          element={user?.role === 'organizer' ? <CreateEditEvent user={user} /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/editar-evento/:id" 
          element={user?.role === 'organizer' ? <CreateEditEvent user={user} /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/inscricoes" 
          element={user ? <MyRegistrations user={user} /> : <Navigate to="/login" />} 
        />
        
        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Layout>
  );
};

export default App;
