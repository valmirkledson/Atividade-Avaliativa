
import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Link } from 'react-router-dom';
import { getImageUrl } from '../utils/helpers';

const Explore = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('Todos');

  useEffect(() => {
    const loadEvents = async () => {
      try {
        const data = await api.getEventos();
        setEvents(data);
      } catch (err) {
        console.error('Erro ao carregar eventos:', err);
        setError('Não foi possível carregar os eventos. Tente novamente.');
        setEvents([]);
      } finally {
        setLoading(false);
      }
    };
    loadEvents();
  }, []);

  const categories = ['Todos', 'Palestra', 'Workshop', 'Grupo de Estudo', 'Outro'];
  const filteredEvents = filter === 'Todos' ? events : events.filter(e => e.type === filter);

  if (loading) return <div className="text-center py-20 font-bold text-gray-400">Carregando eventos...</div>;

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-black tracking-tight">Explorar Eventos Acadêmicos</h1>
        <p className="text-gray-500 text-lg">Encontre conhecimento e oportunidades na sua universidade.</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-6 py-4 rounded-xl text-sm font-medium">
          {error}
        </div>
      )}

      <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-6 py-2 rounded-full text-sm font-bold transition-all border ${
              filter === cat ? 'bg-primary text-white border-primary shadow-md' : 'bg-white text-gray-600 border-gray-200 hover:border-primary'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filteredEvents.length === 0 ? (
        <div className="text-center py-32 space-y-4">
          <div className="w-20 h-20 mx-auto bg-gray-50 rounded-full flex items-center justify-center">
            <span className="material-symbols-outlined text-5xl text-gray-300">event_busy</span>
          </div>
          <div className="space-y-2">
            <p className="text-lg font-bold text-gray-400">Nenhum evento encontrado</p>
            <p className="text-sm text-gray-400">
              {filter === 'Todos' 
                ? 'Ainda não há eventos cadastrados.' 
                : `Não há eventos na categoria "${filter}".`}
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredEvents.map(event => (
          <Link to={`/evento/${event.id}`} key={event.id} className="group bg-white rounded-xl overflow-hidden border border-gray-200 hover:shadow-xl transition-all hover:scale-[1.02]">
            <div className="aspect-video relative overflow-hidden bg-gradient-to-br from-blue-50 to-indigo-100">
              {event.image ? (
                <img src={getImageUrl(event.image)} alt={event.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <div className="w-16 h-16 rounded-2xl bg-white/80 backdrop-blur-sm shadow-sm flex items-center justify-center">
                    <span className="material-symbols-outlined text-3xl text-primary">event</span>
                  </div>
                </div>
              )}
              <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-[10px] font-black uppercase text-primary">
                {event.type}
              </div>
            </div>
            <div className="p-5 space-y-4">
              <h3 className="font-bold text-lg line-clamp-2 min-h-[56px]">{event.title}</h3>
              <div className="space-y-2 text-sm text-gray-500">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-lg">calendar_month</span>
                  {new Date(event.date).toLocaleDateString('pt-BR')} • {event.time}
                </div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-lg">location_on</span>
                  {event.location}
                </div>
              </div>
              <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                   <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                     <span className="material-symbols-outlined text-sm">school</span>
                   </div>
                   <span className="text-xs font-bold text-gray-700">{event.organizerName}</span>
                </div>
                <span className="text-primary text-sm font-bold group-hover:underline">Detalhes</span>
              </div>
            </div>
          </Link>
        ))}
        </div>
      )}
    </div>
  );
};

export default Explore;
