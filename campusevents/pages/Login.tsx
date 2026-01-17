
import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useNavigate, Link } from 'react-router-dom';

const Login = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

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
          // Token inválido, continuar no login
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
      const user = await api.login(email, password);
      onLogin(user);
      
      // Redirecionamento baseado no papel do usuário
      if (user.role === 'organizer') {
        navigate('/dashboard');
      } else {
        navigate('/');
      }
    } catch (err) {
      setError(err.message || 'Erro ao fazer login. Verifique suas credenciais.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-[480px] mx-auto mt-12 space-y-8">
      <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100 space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full mb-2">
            <span className="material-symbols-outlined text-primary text-3xl">login</span>
          </div>
          <h1 className="text-2xl font-bold">Bem-vindo de volta</h1>
          <p className="text-sm text-gray-500">Entre na sua conta acadêmica para continuar.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm font-bold text-center border border-red-100">{error}</div>}
          
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700">E-mail</label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">mail</span>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="exemplo@ufsc.br" 
                className="w-full h-12 pl-12 pr-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none transition-all font-medium"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between">
              <label className="text-sm font-bold text-gray-700">Senha</label>
              <button type="button" className="text-xs text-primary font-bold hover:underline">Esqueceu a senha?</button>
            </div>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">lock</span>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Sua senha segura" 
                className="w-full h-12 pl-12 pr-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none transition-all font-medium"
                required
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full h-12 bg-primary text-white font-bold rounded-xl shadow-lg shadow-blue-100 hover:bg-blue-700 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Entrando...
              </>
            ) : 'Entrar'}
          </button>
        </form>

        <div className="pt-4 border-t border-gray-50 text-center">
          <p className="text-sm text-gray-500">Não tem uma conta? <Link to="/cadastro" className="text-primary font-bold hover:underline">Cadastre-se</Link></p>
        </div>
      </div>
    </div>
  );
};

export default Login;
