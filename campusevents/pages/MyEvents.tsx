
import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Link } from 'react-router-dom';

const MyEvents = ({ user }) => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Todos');

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    try {
      const data = await api.getMeusEventos();
      setEvents(data);
    } catch (error) {
      console.error('Erro ao carregar eventos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (eventId) => {
    if (!confirm('Tem certeza que deseja excluir este evento?')) return;
    try {
      await api.deleteEvento(eventId);
      loadEvents();
    } catch (error) {
      alert('Erro ao excluir evento');
    }
  };

  // Calcular métricas reais
  const totalEvents = events.length;
  const activeEvents = events.filter(e => e.status === 'Ativo').length;
  const draftEvents = events.filter(e => e.status === 'Rascunho').length;
  const closedEvents = events.filter(e => e.status === 'Encerrado').length;
  const totalRegistrations = events.reduce((sum, e) => sum + (e.filled_slots || 0), 0);
  
  // Filtrar eventos por aba
  const filteredEvents = activeTab === 'Todos' 
    ? events 
    : activeTab === 'Ativos' 
    ? events.filter(e => e.status === 'Ativo')
    : activeTab === 'Rascunhos'
    ? events.filter(e => e.status === 'Rascunho')
    : events.filter(e => e.status === 'Encerrado');

  const tabs = [
    { label: 'Todos', count: totalEvents },
    { label: 'Ativos', count: activeEvents },
    { label: 'Rascunhos', count: draftEvents },
    { label: 'Encerrados', count: closedEvents },
  ];

  if (loading) return <div className="text-center py-20 font-bold text-gray-400">Carregando seus eventos...</div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-start">
        <div className="space-y-2">
          <h1 className="text-4xl font-black text-[#111318] tracking-tight">Meus Eventos Criados</h1>
          <p className="text-gray-500 font-medium max-w-lg">
            Painel centralizado para gerenciar a programação, inscritos e status de seus eventos acadêmicos.
          </p>
        </div>
        <Link to="/criar-evento" className="bg-primary text-white px-6 py-3.5 rounded-xl font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all flex items-center gap-2">
          <span className="material-symbols-outlined text-xl">add_circle</span>
          Criar Novo Evento
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between min-h-[140px]">
          <div className="flex justify-between items-start">
            <p className="text-gray-500 text-sm font-bold">Total de Eventos</p>
            <div className="bg-blue-50 p-1.5 rounded-lg">
              <span className="material-symbols-outlined text-primary text-lg">calendar_month</span>
            </div>
          </div>
          <div className="flex items-end gap-3 mt-4">
            <span className="text-4xl font-black text-[#111318]">{totalEvents}</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between min-h-[140px]">
          <div className="flex justify-between items-start">
            <p className="text-gray-500 text-sm font-bold">Total de Inscrições</p>
            <div className="bg-blue-50 p-1.5 rounded-lg">
              <span className="material-symbols-outlined text-primary text-lg">group</span>
            </div>
          </div>
          <div className="flex items-end gap-3 mt-4">
            <span className="text-4xl font-black text-[#111318]">{totalRegistrations}</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between min-h-[140px]">
          <div className="flex justify-between items-start">
            <p className="text-gray-500 text-sm font-bold">Eventos Ativos</p>
            <div className="bg-blue-50 p-1.5 rounded-lg">
              <span className="material-symbols-outlined text-primary text-lg">verified</span>
            </div>
          </div>
          <div className="flex items-end gap-3 mt-4">
            <span className="text-4xl font-black text-[#111318]">{activeEvents}</span>
          </div>
        </div>
      </div>

      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
        <div className="flex items-center gap-8 px-8 border-b border-gray-50">
          {tabs.map(tab => (
            <button
              key={tab.label}
              onClick={() => setActiveTab(tab.label)}
              className={`py-5 text-sm font-bold flex items-center gap-2 transition-all border-b-2 ${
                activeTab === tab.label ? 'border-primary text-primary' : 'border-transparent text-gray-400 hover:text-gray-600'
              }`}
            >
              {tab.label}
              <span className={`px-2 py-0.5 rounded-lg text-[10px] ${activeTab === tab.label ? 'bg-primary/10' : 'bg-gray-100'}`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-[11px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-50">
                <th className="px-8 py-5">Evento</th>
                <th className="px-6 py-5">Data & Horário</th>
                <th className="px-6 py-5">Inscritos</th>
                <th className="px-6 py-5">Status</th>
                <th className="px-8 py-5 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredEvents.length > 0 ? (
                filteredEvents.map((event, idx) => (
                  <tr key={event.id} className="hover:bg-gray-50/30 transition-colors">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                          event.type === 'Palestra' ? 'bg-blue-50 text-blue-600' : 
                          event.type === 'Workshop' ? 'bg-amber-50 text-amber-600' : 
                          event.type === 'Congresso' ? 'bg-indigo-50 text-indigo-600' : 
                          'bg-purple-50 text-purple-600'
                        }`}>
                          <span className="material-symbols-outlined">
                            {event.type === 'Palestra' ? 'mic' : 
                             event.type === 'Workshop' ? 'edit_note' : 
                             event.type === 'Congresso' ? 'groups' : 'chat'}
                          </span>
                        </div>
                        <div>
                          <p className="font-bold text-[#111318] text-sm">{event.title}</p>
                          <p className="text-xs text-gray-400 font-medium">{event.location}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-6">
                      <p className="text-sm font-bold text-[#111318]">
                        {new Date(event.date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </p>
                      <p className="text-xs text-gray-400 font-medium">{event.time}</p>
                    </td>
                    <td className="px-6 py-6">
                      <div className="space-y-1.5 w-32">
                        <div className="flex justify-between text-[11px] font-black">
                          <span className="text-[#111318]">{event.filled_slots || 0}/{event.total_slots}</span>
                        </div>
                        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full bg-primary`} 
                            style={{ width: `${((event.filled_slots || 0) / event.total_slots) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-6">
                      <span className={`px-4 py-1 rounded-full text-[11px] font-bold ${
                        event.status === 'Ativo' ? 'bg-green-50 text-green-600' : 
                        event.status === 'Rascunho' ? 'bg-gray-100 text-gray-500' :
                        'bg-red-50 text-red-600'
                      }`}>
                        ● {event.status}
                      </span>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex justify-end gap-2">
                        <Link to={`/editar-evento/${event.id}`} className="px-4 py-2 border border-gray-100 rounded-lg text-sm font-bold hover:bg-gray-50 transition-all flex items-center gap-2">
                          <span className="material-symbols-outlined text-lg">edit</span>
                          Editar
                        </Link>
                        <button onClick={() => handleDelete(event.id)} className="p-2 border border-red-50 text-red-500 rounded-lg hover:bg-red-50 transition-all">
                          <span className="material-symbols-outlined text-lg">delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-8 py-20">
                    <div className="text-center space-y-4">
                      <div className="w-20 h-20 mx-auto bg-gray-50 rounded-full flex items-center justify-center">
                        <span className="material-symbols-outlined text-5xl text-gray-300">event_busy</span>
                      </div>
                      <div className="space-y-2">
                        <p className="text-lg font-bold text-gray-400">Nenhum evento encontrado</p>
                        <p className="text-sm text-gray-400">
                          {activeTab === 'Todos' 
                            ? 'Comece criando seu primeiro evento acadêmico' 
                            : `Não há eventos com status "${activeTab}"`}
                        </p>
                      </div>
                      {activeTab === 'Todos' && (
                        <Link to="/criar-evento" className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-xl font-bold hover:bg-blue-700 transition-all">
                          <span className="material-symbols-outlined">add_circle</span>
                          Criar Primeiro Evento
                        </Link>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {filteredEvents.length > 0 && (
          <div className="px-8 py-6 border-t border-gray-50 flex items-center justify-between">
            <p className="text-sm text-gray-400 font-medium">
              Mostrando <span className="text-[#111318] font-bold">{filteredEvents.length}</span> evento{filteredEvents.length !== 1 ? 's' : ''}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyEvents;
