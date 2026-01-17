
import React, { useState, useEffect } from 'react';
import { api } from '../services/api';

const Settings = ({ user, onLogout }) => {
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('perfil');
  
  // Dados do perfil
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  
  // Dados de senha
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
    }
  }, [user]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    
    if (!name.trim()) {
      alert('O nome não pode estar vazio');
      return;
    }

    setLoading(true);
    try {
      await api.updatePerfil({ name, email });
      alert('Perfil atualizado com sucesso!');
    } catch (error) {
      alert(error.message || 'Erro ao atualizar perfil');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    
    if (!currentPassword || !newPassword || !confirmPassword) {
      alert('Preencha todos os campos de senha');
      return;
    }
    
    if (newPassword !== confirmPassword) {
      alert('A nova senha e a confirmação não coincidem');
      return;
    }
    
    if (newPassword.length < 6) {
      alert('A nova senha deve ter pelo menos 6 caracteres');
      return;
    }

    setLoading(true);
    try {
      await api.updateSenha({ currentPassword, newPassword });
      alert('Senha alterada com sucesso!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error) {
      alert(error.message || 'Erro ao alterar senha');
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'perfil', label: 'Perfil', icon: 'person' },
    { id: 'seguranca', label: 'Segurança', icon: 'lock' }
  ];

  return (
    <div className="max-w-[900px] mx-auto space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="space-y-3">
        <h1 className="text-[40px] font-black text-[#111318] tracking-tight">Configurações</h1>
        <p className="text-gray-500 text-lg font-medium">
          Gerencie suas informações pessoais e preferências de segurança.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-4 border-b border-gray-200">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`pb-4 px-2 text-[15px] font-bold transition-all relative flex items-center gap-2 ${
              activeTab === tab.id 
                ? 'text-primary' 
                : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            <span className="material-symbols-outlined text-lg">{tab.icon}</span>
            {tab.label}
            {activeTab === tab.id && (
              <div className="absolute bottom-0 left-0 w-full h-0.5 bg-primary rounded-full"></div>
            )}
          </button>
        ))}
      </div>

      {/* Perfil Tab */}
      {activeTab === 'perfil' && (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-8 space-y-8">
          <div className="flex items-center gap-6 pb-6 border-b border-gray-100">
            <div className="w-20 h-20 bg-gradient-to-br from-primary to-blue-600 rounded-2xl flex items-center justify-center text-white text-2xl font-black shadow-lg">
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="space-y-1">
              <h3 className="text-xl font-black text-[#111318]">{user?.name}</h3>
              <p className="text-sm text-gray-500 font-medium">{user?.email}</p>
              <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold mt-2 ${
                user?.role === 'organizer' 
                  ? 'bg-purple-100 text-purple-700' 
                  : 'bg-blue-100 text-blue-700'
              }`}>
                {user?.role === 'organizer' ? 'Organizador' : 'Estudante'}
              </span>
            </div>
          </div>

          <form onSubmit={handleUpdateProfile} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                <span className="material-symbols-outlined text-sm">badge</span>
                Nome Completo
              </label>
              <input 
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Digite seu nome completo"
                className="w-full h-12 px-4 border border-gray-200 rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 font-medium transition-all"
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                <span className="material-symbols-outlined text-sm">mail</span>
                E-mail
              </label>
              <input 
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu@email.com"
                className="w-full h-12 px-4 border border-gray-200 rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 font-medium transition-all bg-gray-50"
                disabled
              />
              <p className="text-xs text-gray-400 font-medium">O e-mail não pode ser alterado</p>
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-primary text-white font-bold rounded-xl shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <span className="material-symbols-outlined animate-spin">progress_activity</span>
                  Salvando...
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined">save</span>
                  Salvar Alterações
                </>
              )}
            </button>
          </form>

          <div className="pt-2">
            <button
              type="button"
              onClick={onLogout}
              className="w-full h-12 bg-red-50 text-red-600 font-bold rounded-xl border border-red-100 hover:bg-red-600 hover:text-white transition-all flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined">logout</span>
              Sair da conta
            </button>
          </div>
        </div>
      )}

      {/* Segurança Tab */}
      {activeTab === 'seguranca' && (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-8 space-y-8">
          <div className="space-y-2">
            <h3 className="text-lg font-black text-[#111318] flex items-center gap-2">
              <span className="material-symbols-outlined">shield</span>
              Alterar Senha
            </h3>
            <p className="text-sm text-gray-500 font-medium">
              Mantenha sua conta segura com uma senha forte
            </p>
          </div>

          <form onSubmit={handleUpdatePassword} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                <span className="material-symbols-outlined text-sm">key</span>
                Senha Atual
              </label>
              <input 
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Digite sua senha atual"
                className="w-full h-12 px-4 border border-gray-200 rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 font-medium transition-all"
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                <span className="material-symbols-outlined text-sm">lock_reset</span>
                Nova Senha
              </label>
              <input 
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Digite sua nova senha (mínimo 6 caracteres)"
                className="w-full h-12 px-4 border border-gray-200 rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 font-medium transition-all"
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                <span className="material-symbols-outlined text-sm">lock_clock</span>
                Confirmar Nova Senha
              </label>
              <input 
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Digite novamente sua nova senha"
                className="w-full h-12 px-4 border border-gray-200 rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 font-medium transition-all"
                disabled={loading}
              />
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
              <span className="material-symbols-outlined text-amber-600">info</span>
              <div className="space-y-1 text-sm">
                <p className="font-bold text-amber-900">Dicas para uma senha forte:</p>
                <ul className="text-amber-800 space-y-1 list-disc list-inside font-medium">
                  <li>Use pelo menos 6 caracteres</li>
                  <li>Combine letras maiúsculas e minúsculas</li>
                  <li>Inclua números e caracteres especiais</li>
                </ul>
              </div>
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-primary text-white font-bold rounded-xl shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <span className="material-symbols-outlined animate-spin">progress_activity</span>
                  Alterando...
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined">check_circle</span>
                  Alterar Senha
                </>
              )}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default Settings;
