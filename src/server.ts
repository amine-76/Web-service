
import app from "./app";

// Démarrage du serveur
const PORT = 3001;
app.listen(PORT, () => {
    console.log(`Serveur REST démarré sur http://localhost:${PORT}`);
    console.log(`Serveur GraphQL démarré sur http://localhost:${PORT}/graphql`);
    console.log(`Documentation Swagger disponible sur http://localhost:${PORT}/api-docs`);
});

