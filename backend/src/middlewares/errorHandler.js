const errorHandler = (err, req, res, next) => {
  console.error('❌ Erro:', err);

  // Erro de validação
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      error: 'Erro de validação',
      details: err.message
    });
  }

  // Erro de JWT
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      error: 'Token inválido'
    });
  }

  // Erro de token expirado
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      error: 'Token expirado'
    });
  }

  // Erro do PostgreSQL - chave duplicada
  if (err.code === '23505') {
    return res.status(409).json({
      error: 'Registro duplicado. Este email já está cadastrado.'
    });
  }

  // Erro do PostgreSQL - violação de chave estrangeira
  if (err.code === '23503') {
    return res.status(400).json({
      error: 'Referência inválida no banco de dados.'
    });
  }

  // Erro genérico
  res.status(500).json({
    error: 'Erro interno do servidor',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Algo deu errado'
  });
};

export default errorHandler;
