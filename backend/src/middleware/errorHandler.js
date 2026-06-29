function notFound(req, res, next) {
  res.status(404).json({ message: `Route ${req.originalUrl} not found` });
}

function errorHandler(err, req, res, next) {
  console.error(err);

  if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
    return res.status(409).json({ message: 'That username or email is already taken.' });
  }

  const status = err.status || 500;
  res.status(status).json({
    message: err.message || 'Something went wrong on the server.'
  });
}

module.exports = { notFound, errorHandler };
