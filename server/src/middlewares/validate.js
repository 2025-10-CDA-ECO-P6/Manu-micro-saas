/**
 * Valide req.body avec un schéma Zod et remplace le body par la version nettoyée
 * (champs inconnus retirés, email normalisé…). Une erreur Zod part dans errorHandler → 400.
 */
function validateBody(schema) {
  return (req, res, next) => {
    req.body = schema.parse(req.body ?? {});
    next();
  };
}

module.exports = { validateBody };
