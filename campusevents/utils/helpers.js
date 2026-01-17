// Helper para processar URLs de imagens
// Em produção (Docker), o Nginx faz proxy do backend
// Em desenvolvimento, precisa apontar para localhost:3001
const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? '' // Em produção, o Nginx serve tudo na mesma origem
  : 'http://localhost:3001'; // Em dev, precisa da porta do backend

export const getImageUrl = (imagePath) => {
  if (!imagePath) {
    return '/placeholder-event.jpg'; // fallback local
  }
  
  // Se já é uma URL completa (http/https), retornar como está
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }
  
  // Se é um caminho relativo, adicionar base URL do backend
  // No Docker, o Nginx faz proxy, então /uploads vai para o backend automaticamente
  return `${API_BASE_URL}${imagePath}`;
};

export const getUserInitials = (name) => {
  if (!name) return '??';
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();
};
