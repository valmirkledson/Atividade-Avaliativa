
import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

const Layout = ({ children, user, onLogout }: { children?: React.ReactNode; user: any; onLogout: any }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleUnderDevelopment = (feature: string) => {
    alert(`${feature} está EM DESENVOLVIMENTO.`);
  };

  const isOrganizer = user?.role === 'organizer';
  const organizerRoutes = ['/dashboard', '/meus-eventos', '/criar-evento', '/editar-evento', '/configuracoes'];
  const isOrganizerArea = isOrganizer && organizerRoutes.some(route => location.pathname.startsWith(route));

  if (isOrganizerArea) {
    return (
      <div className="flex min-h-screen bg-[#f8fafc]">
        {/* Sidebar Persistente do Organizador */}
        <aside className="w-64 bg-white border-r border-gray-100 p-6 flex flex-col justify-between fixed h-full z-50">
          <div className="space-y-8">
            <div className="flex items-center gap-2 mb-10">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white">
                <span className="material-symbols-outlined text-sm">school</span>
              </div>
              <div>
                <h2 className="text-sm font-black text-[#111318]">CampusEvents</h2>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">ÁREA DO ORGANIZADOR</p>
              </div>
            </div>

            <nav className="space-y-2">
              <Link to="/dashboard" className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all ${location.pathname === '/dashboard' ? 'bg-blue-50 text-primary' : 'text-gray-500 hover:bg-gray-50'}`}>
                <span className="material-symbols-outlined text-[20px]">dashboard</span> Dashboard
              </Link>
              <Link to="/meus-eventos" className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all ${location.pathname === '/meus-eventos' ? 'bg-blue-50 text-primary' : 'text-gray-500 hover:bg-gray-50'}`}>
                <span className="material-symbols-outlined text-[20px]">calendar_today</span> Meus Eventos
              </Link>
              <Link to="/configuracoes" className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all ${location.pathname === '/configuracoes' ? 'bg-blue-50 text-primary' : 'text-gray-500 hover:bg-gray-50'}`}>
                <span className="material-symbols-outlined text-[20px]">settings</span> Configurações
              </Link>
            </nav>
          </div>

          <div className="space-y-4">
            <Link to="/criar-evento" className="w-full flex items-center justify-center gap-2 py-3 bg-primary text-white rounded-xl font-bold text-sm shadow-lg shadow-blue-100 active:scale-95 transition-all">
              Criar Novo Evento
            </Link>
            <button onClick={() => handleUnderDevelopment('Suporte')} className="flex items-center gap-3 px-4 py-2 text-gray-500 font-bold text-sm hover:text-primary transition-colors w-full text-left">
              <span className="material-symbols-outlined text-[18px]">help</span> Suporte
            </button>
            <button onClick={onLogout} className="flex items-center gap-3 px-4 py-2 text-red-500 font-bold text-sm hover:bg-red-50 rounded-xl transition-all w-full text-left">
              <span className="material-symbols-outlined text-[18px]">logout</span> Sair
            </button>
          </div>
        </aside>

        {/* Content Area */}
        <main className="flex-1 ml-64 p-10 min-h-screen">
          {children}
        </main>
      </div>
    );
  }

  // Layout do Aluno / Visitante
  return (
    <div className="flex flex-col min-h-screen bg-[#f8fafc]">
      <header className="sticky top-0 z-50 bg-white border-b border-gray-100 px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center">
              <span className="material-symbols-outlined text-white text-xl font-bold">layers</span>
            </div>
            <h2 className="text-xl font-extrabold text-[#111318] tracking-tight">CampusEvents</h2>
          </Link>
        </div>

        <nav className="flex items-center gap-8">
          {user ? (
            <>
              <Link to="/" className={`text-[15px] font-bold ${location.pathname === '/' ? 'text-primary' : 'text-gray-600 hover:text-primary'}`}>Explorar</Link>
              
              {!isOrganizer && (
                <>
                  <Link to="/inscricoes" className={`text-[15px] font-bold relative pb-1 ${location.pathname === '/inscricoes' ? 'text-primary border-b-2 border-primary' : 'text-gray-600 hover:text-primary'}`}>Minhas Inscrições</Link>
                  <Link to="/configuracoes" className={`text-[15px] font-bold relative pb-1 ${location.pathname === '/configuracoes' ? 'text-primary border-b-2 border-primary' : 'text-gray-600 hover:text-primary'}`}>Perfil</Link>
                </>
              )}
              
              <div className="flex items-center gap-5 ml-2">
                <div className="relative group cursor-pointer">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center bg-primary text-white font-bold text-sm border border-gray-100 shadow-sm">
                    {user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                  </div>
                  <div className="absolute right-0 top-12 hidden group-hover:block bg-white shadow-2xl border border-gray-100 rounded-2xl p-2 min-w-[180px] z-50">
                    <div className="px-4 py-3 border-b border-gray-50 mb-1">
                      <p className="text-sm font-bold text-[#111318] truncate">{user.name}</p>
                      <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">{user.role === 'organizer' ? 'Instituição' : 'Aluno'}</p>
                    </div>
                    {isOrganizer && (
                      <Link to="/dashboard" className="w-full text-left px-4 py-2.5 text-sm text-primary font-bold hover:bg-blue-50 rounded-xl transition-colors flex items-center gap-2">
                        <span className="material-symbols-outlined text-lg">dashboard</span> Área do Professor
                      </Link>
                    )}
                    <button 
                      onClick={onLogout}
                      className="w-full text-left px-4 py-2.5 text-sm text-red-600 font-bold hover:bg-red-50 rounded-xl transition-colors flex items-center gap-2"
                    >
                      <span className="material-symbols-outlined text-lg">logout</span> Sair
                    </button>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <Link 
              to="/login" 
              className="px-8 py-3 bg-primary text-white text-[15px] font-bold rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-50"
            >
              Entrar
            </Link>
          )}
        </nav>
      </header>

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-8 py-10">
        {children}
      </main>
    </div>
  );
};

export default Layout;
