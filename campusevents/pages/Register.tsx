
import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';

const Register = () => {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    role: 'student' // 'student' ou 'organizer'
  });

  // Verificar se já está logado
  useEffect(() => {
    const checkIfLoggedIn = async () => {
      const token = localStorage.getItem('campus_events_token');
      if (token) {
        try {
          const userData = await api.me();
          if (userData) {
            // Já está logado, redirecionar
            if (userData.role === 'organizer') {
              navigate('/dashboard');
            } else {
              navigate('/');
            }
          }
        } catch (error) {
          // Token inválido, continuar no registro
          localStorage.removeItem('campus_events_token');
        }
      }
    };
    checkIfLoggedIn();
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.createUsuario({
        name: formData.fullName,
        email: formData.email,
        password: formData.password,
        role: formData.role
      });
      alert('Conta criada com sucesso! Agora você pode entrar.');
      navigate('/login');
    } catch (err) {
      setError(err.message || 'Erro ao criar conta.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[90vh] py-12">
      <div className="w-full max-w-[540px] bg-white rounded-[32px] shadow-2xl p-10 space-y-8 border border-gray-50">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-black text-[#111318] tracking-tight">Criar sua conta</h1>
          <p className="text-gray-400 font-medium">Junte-se à nossa comunidade de eventos acadêmicos</p>
        </div>

        {/* Seleção de Perfil fiel ao que foi pedido */}
        <div className="flex bg-gray-100 p-1.5 rounded-2xl">
          <button 
            type="button"
            onClick={() => setFormData({...formData, role: 'student'})}
            className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${formData.role === 'student' ? 'bg-white text-primary shadow-sm' : 'text-gray-500'}`}
          >
            Sou Aluno
          </button>
          <button 
            type="button"
            onClick={() => setFormData({...formData, role: 'organizer'})}
            className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${formData.role === 'organizer' ? 'bg-white text-primary shadow-sm' : 'text-gray-500'}`}
          >
            Sou Professor / Instituição
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && <div className="p-4 bg-red-50 text-red-600 rounded-xl text-xs font-bold text-center border border-red-100">{error}</div>}

          <div className="space-y-2">
            <label className="block text-[13px] font-bold text-[#111318]">Nome Completo</label>
            <input 
              type="text" 
              placeholder="Digite seu nome completo"
              className="w-full h-14 px-5 bg-white border border-gray-200 text-gray-900 rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-gray-400 font-medium"
              required
              value={formData.fullName}
              onChange={(e) => setFormData({...formData, fullName: e.target.value})}
            />
          </div>

          <div className="space-y-2">
            <label className="block text-[13px] font-bold text-[#111318]">E-mail</label>
            <input 
              type="email" 
              placeholder="seu@email.com"
              className="w-full h-14 px-5 bg-white border border-gray-200 text-gray-900 rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-gray-400 font-medium"
              required
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
            />
          </div>

          <div className="space-y-2">
            <label className="block text-[13px] font-bold text-[#111318]">Senha</label>
            <div className="relative">
              <input 
                type="password" 
                placeholder="********"
                className="w-full h-14 px-5 bg-white border border-gray-200 text-gray-900 rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-gray-400 font-medium"
                required
                minLength={8}
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
              />
              <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg">visibility</span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-gray-400">
            <span className="material-symbols-outlined text-[18px]">info</span>
            <p className="text-[12px] font-medium">A senha deve conter pelo menos 8 caracteres.</p>
          </div>

          <button 
            type="submit"
            disabled={loading}
            className="w-full h-14 bg-primary text-white font-bold text-lg rounded-xl hover:bg-blue-700 active:scale-[0.98] transition-all shadow-lg shadow-blue-200"
          >
            {loading ? 'Processando...' : 'Cadastrar'}
          </button>
        </form>

        <div className="text-center">
          <p className="text-sm font-medium text-gray-500">
            Já possui uma conta? <Link to="/login" className="text-primary font-bold hover:underline">Entrar aqui</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
