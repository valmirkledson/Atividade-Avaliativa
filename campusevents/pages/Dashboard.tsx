
import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Link } from 'react-router-dom';

const Dashboard = ({ user }) => {
  const [metrics, setMetrics] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.getMetricasOrganizador(),
      api.getMeusEventos()
    ]).then(([m, e]) => {
      setMetrics(m);
      setEvents(e);
      setLoading(false);
    }).catch(error => {
      console.error('Erro ao carregar dashboard:', error);
      setLoading(false);
    });
  }, []);

  const handleDev = () => alert('Recurso EM DESENVOLVIMENTO.');

  if (loading) return <div className="p-20 text-center font-bold text-gray-400 animate-pulse">Carregando métricas...</div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-start">
        <div className="space-y-1">
          <h1 className="text-3xl font-black text-[#111318]">Dashboard de Métricas</h1>
          <p className="text-gray-400 text-sm font-medium">Bem-vindo de volta! Aqui está o resumo das atividades da sua instituição.</p>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={handleDev} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-100 rounded-xl font-bold text-sm hover:bg-gray-50 transition-all shadow-sm">
            <span className="material-symbols-outlined text-lg">download</span> Exportar Relatórios
          </button>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-black text-[#111318]">{user?.name}</p>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Professor / Organizador</p>
            </div>
            <div className="w-10 h-10 rounded-full flex items-center justify-center bg-primary text-white font-bold text-sm border-2 border-primary">
              {user?.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
            </div>
          </div>
        </div>
      </div>

      {/* Métricas Topo */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-8 rounded-[24px] border border-gray-50 shadow-sm space-y-4">
          <div className="flex justify-between items-start">
            <div className="p-2 bg-blue-50 text-primary rounded-lg"><span className="material-symbols-outlined">calendar_today</span></div>
          </div>
          <div>
            <p className="text-gray-400 text-sm font-bold">Total de Eventos Criados</p>
            <h2 className="text-4xl font-black text-[#111318]">{metrics.totalEvents}</h2>
          </div>
        </div>
        <div className="bg-white p-8 rounded-[24px] border border-gray-50 shadow-sm space-y-4">
          <div className="flex justify-between items-start">
            <div className="p-2 bg-blue-50 text-primary rounded-lg"><span className="material-symbols-outlined">group</span></div>
          </div>
          <div>
            <p className="text-gray-400 text-sm font-bold">Total de Inscritos</p>
            <h2 className="text-4xl font-black text-[#111318]">{metrics.totalRegistrations.toLocaleString()}</h2>
          </div>
        </div>
        <div className="bg-white p-8 rounded-[24px] border border-gray-50 shadow-sm space-y-4">
          <div className="flex justify-between items-start">
            <div className="p-2 bg-blue-50 text-primary rounded-lg"><span className="material-symbols-outlined">star</span></div>
          </div>
          <div>
            <p className="text-gray-400 text-sm font-bold">Evento Mais Popular</p>
            <h2 className="text-2xl font-black text-[#111318] truncate">{metrics.popularEvent}</h2>
          </div>
        </div>
      </div>

      {/* Tabela de Eventos Recentes */}
      <div className="bg-white rounded-[24px] border border-gray-50 shadow-sm overflow-hidden">
        <div className="p-6 px-8 border-b border-gray-50 flex justify-between items-center">
          <h3 className="text-lg font-black text-[#111318]">Meus Eventos Criados</h3>
          <Link to="/meus-eventos" className="text-primary text-sm font-bold hover:underline">Ver todos</Link>
        </div>
        
        {events.length === 0 ? (
          <div className="p-12 text-center space-y-4">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto">
              <span className="material-symbols-outlined text-3xl text-gray-400">event_busy</span>
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-bold text-gray-600">Nenhum evento criado ainda</h3>
              <p className="text-sm text-gray-400">Comece criando seu primeiro evento acadêmico!</p>
            </div>
            <Link 
              to="/criar-evento" 
              className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-xl font-bold text-sm shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all"
            >
              <span className="material-symbols-outlined">add</span>
              Criar Primeiro Evento
            </Link>
          </div>
        ) : (
          <table className="w-full text-left">
            <thead className="bg-[#fcfcfc] text-[10px] text-gray-400 font-black uppercase tracking-widest border-b border-gray-50">
              <tr>
                <th className="px-8 py-4">Evento</th>
                <th className="px-6 py-4">Data</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Adesão</th>
                <th className="px-8 py-4 text-right">Inscritos</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {events.slice(0, 5).map((e) => (
                <tr key={e.id} className="hover:bg-gray-50/50 transition-colors cursor-pointer">
                  <td className="px-8 py-5 font-bold text-sm text-[#111318]">{e.title}</td>
                  <td className="px-6 py-5 text-sm text-gray-500 font-medium">
                    {new Date(e.date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}
                  </td>
                  <td className="px-6 py-5">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold ${
                      e.status === 'Ativo' ? 'bg-green-50 text-green-600' : 'bg-gray-50 text-gray-500'
                    }`}>
                      {e.status}
                    </span>
                  </td>
                  <td className="px-6 py-5">
                    <div className="w-24 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-primary transition-all duration-1000" style={{ width: `${(e.filled_slots/e.total_slots)*100}%` }}></div>
                    </div>
                  </td>
                  <td className="px-8 py-5 text-right font-black text-[#111318] text-sm">{e.filled_slots}/{e.total_slots}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
