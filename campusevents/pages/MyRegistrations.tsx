
import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Link } from 'react-router-dom';
import { getImageUrl } from '../utils/helpers';

const MyRegistrations = ({ user }) => {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Todas');
  const [showCertificate, setShowCertificate] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => {
    if (user) {
      loadRegistrations();
    }
  }, [user]);

  const loadRegistrations = async () => {
    setLoading(true);
    try {
      const data = await api.getMinhasInscricoes();
      setRegistrations(data);
    } catch (error) {
      console.error('Erro ao carregar inscrições:', error);
      alert('Erro ao carregar suas inscrições');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelRegistration = async (regId) => {
    if (!regId) {
      alert('Não foi possível identificar a inscrição. Atualize a página e tente novamente.');
      return;
    }
    setCancellingId(regId);
    try {
      setRegistrations(prev => prev.filter(r => r.id !== regId));
      await api.cancelarInscricao(regId);
      alert('Inscrição cancelada com sucesso.');
    } catch (error) {
      await loadRegistrations();
      alert(error.message || 'Erro ao cancelar inscrição.');
    } finally {
      setCancellingId(null);
    }
  };

  const tabs = [
    { label: 'Todas', count: registrations.length },
    { label: 'Confirmadas', count: registrations.filter(r => r.status === 'Confirmada').length },
    { label: 'Pendentes', count: 0 },
  ];

  if (loading) {
    return (
      <div className="text-center py-20">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="font-medium text-gray-500">Carregando suas inscrições...</p>
      </div>
    );
  }

  return (
    <div className="max-w-[1200px] mx-auto space-y-10 animate-in fade-in duration-700 pb-20">
      {/* Header da Página */}
      <div className="flex justify-between items-end">
        <div className="space-y-3">
          <h1 className="text-[40px] font-black text-[#111318] tracking-tight">Minhas Inscrições</h1>
          <p className="text-gray-500 text-lg font-medium">
            Gerencie suas participações em eventos acadêmicos e acompanhe seu status.
          </p>
        </div>
        <Link 
          to="/" 
          className="bg-primary text-white px-7 py-3.5 rounded-xl font-bold shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all flex items-center gap-2"
        >
          <span className="material-symbols-outlined">add</span>
          Explorar Novos Eventos
        </Link>
      </div>

      {/* Navegação por Abas */}
      <div className="flex items-center gap-8 border-b border-gray-100">
        {tabs.map(tab => (
          <button
            key={tab.label}
            onClick={() => setActiveTab(tab.label)}
            className={`pb-4 text-[15px] font-bold transition-all relative ${
              activeTab === tab.label 
                ? 'text-primary' 
                : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            {tab.label} ({tab.count})
            {activeTab === tab.label && (
              <div className="absolute bottom-0 left-0 w-full h-0.5 bg-primary rounded-full"></div>
            )}
          </button>
        ))}
      </div>

      {/* Lista de Inscrições */}
      <div className="space-y-6">
        {registrations.length > 0 ? (
          registrations.map((reg, idx) => (
            <div 
              key={reg.id} 
              className="bg-white border border-gray-100 rounded-[24px] p-6 flex flex-col lg:flex-row gap-8 shadow-sm hover:shadow-md transition-all animate-in slide-in-from-top-4 duration-500"
            >
              {/* Conteúdo à Esquerda */}
              <div className="flex-1 space-y-6">
                <div className="flex items-center gap-3">
                  {reg.status === 'Pendente' ? (
                    <span className="bg-[#fff7ed] text-[#c2410c] px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-xs fill-1">hourglass_empty</span>
                      Aguardando Aprovação
                    </span>
                  ) : reg.event?.status === 'Finalizado' ? (
                    <span className="bg-gray-100 text-gray-500 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-xs fill-1">history</span>
                      Evento Encerrado
                    </span>
                  ) : (
                    <span className="bg-[#f0fdf4] text-[#15803d] px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-xs fill-1">check_circle</span>
                      Inscrição Confirmada
                    </span>
                  )}
                  <span className="text-gray-300">•</span>
                  <p className="text-gray-400 text-[11px] font-bold uppercase tracking-widest">
                    {reg.event?.organizerName || 'Departamento de Física'}
                  </p>
                </div>

                <h3 className="text-[26px] font-black text-[#111318] tracking-tight leading-tight">
                  {reg.event?.title}
                </h3>

                <div className="flex flex-wrap gap-6 text-[14px] text-gray-500 font-medium">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-gray-400">calendar_today</span>
                    {new Date(reg.event?.date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-gray-400">
                      {reg.event?.location?.includes('Zoom') ? 'videocam' : 'location_on'}
                    </span>
                    {reg.event?.location}
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  {reg.status === 'Pendente' ? (
                    <button className="px-6 py-3 bg-primary text-white font-bold rounded-xl shadow-lg shadow-blue-50 hover:bg-blue-700 transition-all text-sm">
                      Enviar Documentos
                    </button>
                  ) : reg.event?.status === 'Finalizado' ? (
                    <button 
                      onClick={() => setShowCertificate(reg)}
                      className="px-6 py-3 bg-[#f0f7ff] text-primary font-bold rounded-xl hover:bg-primary hover:text-white transition-all text-sm"
                    >
                      Baixar Certificado
                    </button>
                  ) : (
                    <button 
                      onClick={() => setShowCertificate(reg)}
                      className="px-6 py-3 bg-[#f0f7ff] text-primary font-bold rounded-xl hover:bg-primary hover:text-white transition-all text-sm"
                    >
                      Ver Certificado
                    </button>
                  )}
                  
                  {reg.event?.status !== 'Finalizado' && (
                    <button 
                      onClick={() => handleCancelRegistration(reg.id)}
                      disabled={cancellingId === reg.id}
                      className="px-6 py-3 bg-[#f8f9fa] text-[#111318] font-bold rounded-xl hover:bg-red-50 hover:text-red-600 transition-all text-sm flex items-center gap-2 border border-transparent hover:border-red-100 disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      <span className={`material-symbols-outlined text-[18px] ${cancellingId === reg.id ? 'animate-spin' : ''}`}>{cancellingId === reg.id ? 'progress_activity' : 'cancel'}</span>
                      {cancellingId === reg.id ? 'Cancelando...' : 'Cancelar Inscrição'}
                    </button>
                  )}
                </div>
              </div>

              {/* Imagem à Direita */}
              <div className="w-full lg:w-[340px] h-[190px] rounded-[20px] overflow-hidden bg-gradient-to-br from-blue-50 to-indigo-100">
                {reg.event?.image ? (
                  <img 
                    src={getImageUrl(reg.event?.image)} 
                    className="w-full h-full object-cover" 
                    alt={reg.event?.title} 
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <div className="w-14 h-14 rounded-2xl bg-white/80 backdrop-blur-sm shadow-sm flex items-center justify-center">
                      <span className="material-symbols-outlined text-3xl text-primary">event</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="py-32 text-center border-2 border-dashed border-gray-100 rounded-[32px] space-y-4">
            <span className="material-symbols-outlined text-5xl text-gray-200">event_busy</span>
            <p className="text-gray-400 text-lg font-medium tracking-tight">Você ainda não se inscreveu em nenhum evento.</p>
            <Link to="/" className="text-primary font-bold hover:underline">Explorar eventos agora</Link>
          </div>
        )}
      </div>

      {/* Footer da Lista */}
      {registrations.length > 0 && (
        <div className="text-center pt-8 space-y-4">
          <p className="text-sm text-gray-400 font-medium">Mostrando <span className="text-[#111318] font-bold">{registrations.length} de {registrations.length}</span> inscrições</p>
          <button className="text-primary font-bold hover:underline text-sm">Ver todas as inscrições anteriores</button>
        </div>
      )}

      {/* Modal de Certificado Simulado */}
      {showCertificate && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-[#111318]/40 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-4xl rounded-[32px] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <h2 className="text-xl font-black text-[#111318]">Certificado de Participação</h2>
              <button onClick={() => setShowCertificate(null)} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-200 transition-colors">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="p-12 text-center space-y-8 bg-white border-8 border-double border-primary/10 m-4 rounded-2xl">
              <div className="flex justify-center mb-6">
                <div className="w-20 h-20 bg-primary/5 rounded-full flex items-center justify-center">
                  <span className="material-symbols-outlined text-primary text-4xl">workspace_premium</span>
                </div>
              </div>
              <h1 className="text-3xl font-serif text-gray-800 italic">Certificado Acadêmico</h1>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
                Certificamos para os devidos fins que <span className="font-bold text-[#111318]">{user.name}</span> participou do evento 
                <br /><span className="text-primary font-black text-xl">"{showCertificate.event?.title}"</span><br /> 
                realizado em {new Date(showCertificate.event?.date).toLocaleDateString('pt-BR')}, com carga horária de 4 horas.
              </p>
              <div className="pt-12 flex justify-center gap-20">
                <div className="border-t border-gray-300 pt-2 px-8">
                  <p className="text-xs font-bold text-gray-400 uppercase">Coordenador do Evento</p>
                </div>
                <div className="border-t border-gray-300 pt-2 px-8">
                  <p className="text-xs font-bold text-gray-400 uppercase">Instituição de Ensino</p>
                </div>
              </div>
              <div className="pt-8">
                 <p className="text-[10px] text-gray-300 font-mono">Código de Autenticidade: {Math.random().toString(36).substring(7).toUpperCase()}</p>
              </div>
            </div>
            <div className="p-8 bg-gray-50 flex justify-center gap-4">
               <button 
                 onClick={() => {
                   window.print();
                   setShowCertificate(null);
                 }}
                 className="px-8 py-3 bg-primary text-white font-bold rounded-xl flex items-center gap-2 shadow-lg shadow-blue-100"
               >
                 <span className="material-symbols-outlined">download</span> Download PDF
               </button>
               <button onClick={() => setShowCertificate(null)} className="px-8 py-3 bg-white border border-gray-200 text-gray-500 font-bold rounded-xl">
                 Fechar
               </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyRegistrations;
