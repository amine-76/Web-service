// Ce fichier importe l'application configurée et lui dit d'écouter sur un port spécifique (3001)

import app from './app';
const PORT = 3001;


// Démarrage du serveur
app.listen(PORT, () => {
  console.log(`Serveur REST démarré sur http://localhost:${PORT}`);
  console.log(`Serveur GraphQL démarré sur http://localhost:${PORT}/graphql`);
  console.log(`Documentation Swagger disponible sur http://localhost:${PORT}/api-docs`);
});
