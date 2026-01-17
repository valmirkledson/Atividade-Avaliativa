
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { getImageUrl } from '../utils/helpers';

const EventDetails = ({ user }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [registered, setRegistered] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [registerError, setRegisterError] = useState('');

  useEffect(() => {
    api.getEventoById(id).then(data => {
      if (data) {
        setEvent({
          ...data,
          totalSlots: data.totalSlots ?? data.total_slots ?? 0,
          filledSlots: data.filledSlots ?? data.filled_slots ?? 0
        });
      } else {
        setEvent(null);
      }
      setLoading(false);
    });
  }, [id]);

  const handleRegister = async () => {
    if (!user) {
      alert('Faça login para se inscrever!');
      navigate('/login');
      return;
    }
    if (event?.organizer_id === user.id) {
      alert('Você não pode se inscrever no seu próprio evento.');
      return;
    }
    try {
      if (registering) return;
      setRegisterError('');
      setRegistering(true);
      await api.inscreverEvento(event.id);
      setRegistered(true);
      alert('Inscrição realizada com sucesso!');
    } catch (error) {
      const message = error?.message || 'Erro ao realizar inscrição';
      setRegisterError(message);
      alert(message);
      console.error('Erro ao inscrever:', error);
    } finally {
      setRegistering(false);
    }
  };

  if (loading) return <div className="text-center py-20">Carregando detalhes...</div>;
  if (!event) return <div className="text-center py-20 text-red-500 font-bold">Evento não encontrado</div>;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
      <div className="lg:col-span-2 space-y-8">
        <div className="rounded-2xl overflow-hidden aspect-video shadow-2xl bg-gradient-to-br from-blue-50 to-indigo-100">
          {event.image ? (
            <img src={getImageUrl(event.image)} className="w-full h-full object-cover" alt={event.title} />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <div className="w-24 h-24 rounded-3xl bg-white/80 backdrop-blur-sm shadow-sm flex items-center justify-center">
                <span className="material-symbols-outlined text-5xl text-primary">event</span>
              </div>
            </div>
          )}
        </div>
        <div className="space-y-6">
          <div className="flex gap-2">
            <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold uppercase">{event.type}</span>
            <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold">Inscrições Abertas</span>
          </div>
          <h1 className="text-4xl font-black text-[#111318]">{event.title}</h1>
          <p className="text-lg text-gray-600 leading-relaxed">{event.description}</p>
        </div>
      </div>

      <aside>
        <div className="sticky top-24 bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-6">
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
                <span className="material-symbols-outlined">calendar_today</span>
              </div>
              <div>
                <p className="text-xs text-gray-400 font-bold uppercase">Data</p>
                <p className="font-bold">{new Date(event.date).toLocaleDateString('pt-BR')}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
                <span className="material-symbols-outlined">schedule</span>
              </div>
              <div>
                <p className="text-xs text-gray-400 font-bold uppercase">Horário</p>
                <p className="font-bold">{event.time}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
                <span className="material-symbols-outlined">location_on</span>
              </div>
              <div>
                <p className="text-xs text-gray-400 font-bold uppercase">Local</p>
                <p className="font-bold">{event.location}</p>
              </div>
            </div>
          </div>

          <hr className="border-gray-100" />
          
          <div className="space-y-4">
             <div className="flex justify-between items-center text-sm">
                <span className="text-gray-500 font-medium">Vagas Restantes</span>
                <span className="font-bold text-primary">{event.totalSlots - event.filledSlots} / {event.totalSlots}</span>
             </div>
             <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                <div className="bg-primary h-full transition-all" style={{ width: `${(event.filledSlots / event.totalSlots) * 100}%` }}></div>
             </div>
          </div>

          {registered ? (
            <div className="bg-green-50 text-green-700 p-4 rounded-xl text-center font-bold flex items-center justify-center gap-2">
              <span className="material-symbols-outlined">check_circle</span>
              Inscrição Realizada!
            </div>
          ) : user && event?.organizer_id === user.id ? (
            <div className="bg-yellow-50 text-yellow-800 p-4 rounded-xl text-center font-bold flex items-center justify-center gap-2">
              <span className="material-symbols-outlined">info</span>
              Você não pode se inscrever no seu próprio evento
            </div>
          ) : (
            <div className="space-y-3">
              {registerError && (
                <div className="bg-red-50 text-red-700 px-4 py-3 rounded-xl text-sm font-semibold">
                  {registerError}
                </div>
              )}
              <button 
                onClick={handleRegister}
                disabled={registering}
                className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-4 rounded-xl shadow-lg shadow-primary/20 transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <span className={`material-symbols-outlined ${registering ? 'animate-spin' : ''}`}>{registering ? 'progress_activity' : 'assignment_ind'}</span>
                {registering ? 'Inscrevendo...' : 'Inscrever-se agora'}
              </button>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};

export default EventDetails;
