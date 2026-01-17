// API Real do CampusEvents Backend
// Usa proxy do nginx em produção (Docker) ou localhost em desenvolvimento
const API_URL = process.env.NODE_ENV === 'production' 
  ? '/api' 
  : 'http://localhost:3001/api';

// Helper para obter token do localStorage
const getToken = () => {
  return localStorage.getItem('campus_events_token');
};

// Helper para configurar headers com autenticação
const getHeaders = (includeAuth = false) => {
  const headers = {
    'Content-Type': 'application/json',
  };
  
  if (includeAuth) {
    const token = getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }
  
  return headers;
};

// Helper para tratar erros da API
const handleResponse = async (response) => {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Erro desconhecido' }));
    throw new Error(error.error || error.message || 'Erro na requisição');
  }
  return response.json();
};

export const api = {
  // ========== AUTENTICAÇÃO ==========
  login: async (email, password) => {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ email, password })
    });
    
    const data = await handleResponse(response);
    
    // Salvar token no localStorage
    if (data.token) {
      localStorage.setItem('campus_events_token', data.token);
    }
    
    return data.user;
  },

  createUsuario: async (userData) => {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(userData)
    });
    
    const data = await handleResponse(response);
    
    // Salvar token no localStorage
    if (data.token) {
      localStorage.setItem('campus_events_token', data.token);
    }
    
    return data.user;
  },

  me: async () => {
    const response = await fetch(`${API_URL}/auth/me`, {
      headers: getHeaders(true)
    });
    
    return handleResponse(response);
  },

  logout: () => {
    localStorage.removeItem('campus_events_token');
  },

  // ========== EVENTOS ==========
  getEventos: async (filters = {}) => {
    const queryParams = new URLSearchParams(filters).toString();
    const url = `${API_URL}/events${queryParams ? `?${queryParams}` : ''}`;
    
    const response = await fetch(url, {
      headers: getHeaders()
    });
    
    return handleResponse(response);
  },

  getEventoById: async (id) => {
    const response = await fetch(`${API_URL}/events/${id}`, {
      headers: getHeaders()
    });
    
    return handleResponse(response);
  },

  createEvento: async (eventData) => {
    const response = await fetch(`${API_URL}/events`, {
      method: 'POST',
      headers: getHeaders(true),
      body: JSON.stringify(eventData)
    });
    
    const data = await handleResponse(response);
    return data.event;
  },

  createEventoComImagem: async (formData) => {
    const token = getToken();
    const headers = {};
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    // Não adicionar Content-Type aqui, o browser vai adicionar automaticamente com boundary
    
    const response = await fetch(`${API_URL}/events`, {
      method: 'POST',
      headers: headers,
      body: formData // FormData já vem do componente
    });
    
    const data = await handleResponse(response);
    return data.event;
  },

  updateEvento: async (id, eventData) => {
    const response = await fetch(`${API_URL}/events/${id}`, {
      method: 'PUT',
      headers: getHeaders(true),
      body: JSON.stringify(eventData)
    });
    
    const data = await handleResponse(response);
    return data.event;
  },

  deleteEvento: async (id) => {
    const response = await fetch(`${API_URL}/events/${id}`, {
      method: 'DELETE',
      headers: getHeaders(true)
    });
    
    await handleResponse(response);
    return true;
  },

  getMeusEventos: async () => {
    const response = await fetch(`${API_URL}/events/my-events`, {
      headers: getHeaders(true)
    });
    
    return handleResponse(response);
  },

  // ========== INSCRIÇÕES ==========
  inscreverEvento: async (eventId) => {
    const response = await fetch(`${API_URL}/registrations`, {
      method: 'POST',
      headers: getHeaders(true),
      body: JSON.stringify({ event_id: eventId })
    });
    
    const data = await handleResponse(response);
    return data.registration;
  },

  cancelarInscricao: async (registrationId) => {
    const response = await fetch(`${API_URL}/registrations/${registrationId}`, {
      method: 'DELETE',
      headers: getHeaders(true)
    });
    
    await handleResponse(response);
    return true;
  },

  getMinhasInscricoes: async () => {
    const response = await fetch(`${API_URL}/registrations/my`, {
      headers: getHeaders(true)
    });
    
    return handleResponse(response);
  },

  getParticipantesEvento: async (eventId) => {
    const response = await fetch(`${API_URL}/registrations/event/${eventId}`, {
      headers: getHeaders(true)
    });
    
    return handleResponse(response);
  },

  // ========== MÉTRICAS ==========
  getMetricasOrganizador: async () => {
    const response = await fetch(`${API_URL}/metrics/organizer`, {
      headers: getHeaders(true)
    });
    
    return handleResponse(response);
  },

  // ========== PERFIL ==========
  updatePerfil: async (userData) => {
    const response = await fetch(`${API_URL}/auth/profile`, {
      method: 'PUT',
      headers: getHeaders(true),
      body: JSON.stringify(userData)
    });
    
    return handleResponse(response);
  },

  updateSenha: async (passwordData) => {
    const response = await fetch(`${API_URL}/auth/change-password`, {
      method: 'PUT',
      headers: getHeaders(true),
      body: JSON.stringify(passwordData)
    });
    
    return handleResponse(response);
  }
};
