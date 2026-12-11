export function errorHandler({ nodeEnv = 'development', logger = console } = {}) {
  return function handleError(error, req, res, next) {
    if (res.headersSent) {
      return next(error);
    }

    const status = Number.isInteger(error.status) ? error.status : 500;

    if (status >= 500 && nodeEnv !== 'test') {
      logger.error(`[api] Erreur non gérée : ${error.message}`);
    }

    if (error.type === 'entity.parse.failed') {
      return res.status(400).json({
        error: {
          code: 'INVALID_JSON',
          message: 'Le corps de la requête doit être un JSON valide.',
        },
      });
    }

    const isClientError = status >= 400 && status < 500;

    return res.status(status).json({
      error: {
        code: isClientError ? 'BAD_REQUEST' : 'INTERNAL_ERROR',
        message: isClientError
          ? 'La requête est invalide.'
          : 'Erreur interne du serveur.',
      },
    });
  };
}
