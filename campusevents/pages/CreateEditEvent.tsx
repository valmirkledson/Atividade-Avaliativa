
import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useNavigate, useParams } from 'react-router-dom';

const CreateEditEvent = ({ user }) => {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    time: '',
    location: '',
    type: 'Palestra',
    totalSlots: 100,
    filledSlots: 0,
    status: 'Ativo'
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isEdit) {
      api.getEventoById(id).then(data => {
        if (data) {
          setFormData({
            title: data.title || '',
            description: data.description || '',
            date: data.date ? String(data.date).slice(0, 10) : '',
            time: data.time || '',
            location: data.location || '',
            type: data.type || 'Palestra',
            totalSlots: data.total_slots ?? data.totalSlots ?? 100,
            filledSlots: data.filled_slots ?? data.filledSlots ?? 0,
            status: data.status || 'Ativo'
          });
          if (data.image) {
            setImagePreview(data.image.startsWith('/uploads') ? `http://localhost:3001${data.image}` : data.image);
          }
        }
      });
    }
  }, [id, isEdit]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      // Criar preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);

    try {
      if (isEdit) {
        await api.updateEvento(id, {
          title: formData.title,
          description: formData.description,
          date: formData.date,
          time: formData.time,
          location: formData.location,
          type: formData.type,
          total_slots: formData.totalSlots,
          status: formData.status
        });
      } else {
        // Criar FormData para enviar arquivo
        const data = new FormData();
        data.append('title', formData.title);
        data.append('description', formData.description);
        data.append('date', formData.date);
        data.append('time', formData.time);
        data.append('location', formData.location);
        data.append('type', formData.type);
        data.append('total_slots', String(formData.totalSlots));
        data.append('status', formData.status);

        if (imageFile) {
          data.append('image', imageFile);
        }

        await api.createEventoComImagem(data);
      }
      navigate('/meus-eventos');
    } catch (error) {
      const message = error?.message || 'Erro ao publicar o evento.';
      alert(message);
      console.error('Erro ao publicar evento:', error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="p-2.5 bg-white border border-gray-100 rounded-xl text-gray-400 hover:text-primary hover:border-primary transition-all shadow-sm">
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <div className="space-y-1">
          <h1 className="text-3xl font-black text-[#111318] tracking-tight">{isEdit ? 'Editar Evento' : 'Criar Novo Evento'}</h1>
          <p className="text-gray-500 font-medium">Preencha as informações para publicar sua atividade acadêmica.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white border border-gray-100 rounded-3xl shadow-sm p-10 space-y-8">
        {/* Seção Principal */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 border-b border-gray-50 pb-8">
          <div className="lg:col-span-1">
            <h3 className="font-bold text-[#111318]">Informações Gerais</h3>
            <p className="text-sm text-gray-400 mt-1 font-medium">Dê um título atrativo e uma descrição clara para seu público.</p>
          </div>
          <div className="lg:col-span-2 space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700">Título do Evento</label>
              <input 
                type="text" 
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                className="w-full h-14 px-5 border border-gray-200 rounded-2xl focus:border-primary focus:ring-4 focus:ring-primary/5 outline-none transition-all placeholder:text-gray-300 font-medium"
                placeholder="Ex: Simpósio de Tecnologia Aplicada"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700">Descrição</label>
              <textarea 
                rows={5}
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                className="w-full p-5 border border-gray-200 rounded-2xl focus:border-primary focus:ring-4 focus:ring-primary/5 outline-none transition-all resize-none font-medium"
                placeholder="Detalhe o cronograma, palestrantes e objetivos..."
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700">Imagem do Evento (opcional)</label>
              <div className="border-2 border-dashed border-gray-200 rounded-2xl p-6 hover:border-primary transition-all">
                <input 
                  type="file" 
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                  id="imageUpload"
                />
                <label htmlFor="imageUpload" className="cursor-pointer">
                  {imagePreview ? (
                    <div className="space-y-3">
                      <img src={imagePreview} alt="Preview" className="w-full h-48 object-cover rounded-xl" />
                      <p className="text-sm text-center text-gray-500 font-medium">Clique para trocar a imagem</p>
                    </div>
                  ) : (
                    <div className="text-center space-y-2">
                      <span className="material-symbols-outlined text-5xl text-gray-300">add_photo_alternate</span>
                      <p className="text-sm text-gray-500 font-medium">Clique para adicionar uma imagem (opcional)</p>
                      <p className="text-xs text-gray-400">PNG, JPG, GIF até 5MB</p>
                    </div>
                  )}
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Planejamento */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 border-b border-gray-50 pb-8">
          <div className="lg:col-span-1">
            <h3 className="font-bold text-[#111318]">Data e Logística</h3>
            <p className="text-sm text-gray-400 mt-1 font-medium">Defina quando e onde o evento acontecerá.</p>
          </div>
          <div className="lg:col-span-2 space-y-6">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700">Data de Realização</label>
                  <input type="date" value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} className="w-full h-14 px-5 border border-gray-200 rounded-2xl outline-none focus:border-primary font-medium" required />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700">Horário de Início</label>
                  <input type="time" value={formData.time} onChange={(e) => setFormData({...formData, time: e.target.value})} className="w-full h-14 px-5 border border-gray-200 rounded-2xl outline-none focus:border-primary font-medium" required />
                </div>
             </div>
             <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700">Local ou Link</label>
                <input type="text" value={formData.location} onChange={(e) => setFormData({...formData, location: e.target.value})} className="w-full h-14 px-5 border border-gray-200 rounded-2xl outline-none focus:border-primary font-medium" placeholder="Ex: Auditório Central ou Link do Zoom" required />
             </div>
          </div>
        </div>

        {/* Configurações de Vagas */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <h3 className="font-bold text-[#111318]">Configurações</h3>
            <p className="text-sm text-gray-400 mt-1 font-medium">Controle o tipo de evento e o limite de participantes.</p>
          </div>
          <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700">Categoria</label>
              <select value={formData.type} onChange={(e) => setFormData({...formData, type: e.target.value})} className="w-full h-14 px-5 border border-gray-200 rounded-2xl outline-none focus:border-primary bg-white font-medium">
                <option>Palestra</option>
                <option>Workshop</option>
                <option>Grupo de Estudo</option>
                <option>Outro</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700">Limite de Participantes</label>
              <input type="number" value={formData.totalSlots} onChange={(e) => setFormData({...formData, totalSlots: parseInt(e.target.value)})} className="w-full h-14 px-5 border border-gray-200 rounded-2xl outline-none focus:border-primary font-medium" required />
            </div>
          </div>
        </div>

        <div className="pt-6 flex gap-4">
          <button type="button" onClick={() => navigate(-1)} className="flex-1 h-14 border border-gray-100 font-bold rounded-2xl hover:bg-gray-50 transition-all">Cancelar</button>
          <button
            type="submit"
            disabled={submitting}
            className="flex-1 h-14 bg-primary text-white font-bold rounded-2xl shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <span className={`material-symbols-outlined ${submitting ? 'animate-spin' : ''}`}>{submitting ? 'progress_activity' : 'publish'}</span>
            {submitting ? 'Publicando...' : isEdit ? 'Atualizar Evento' : 'Publicar Evento'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateEditEvent;
