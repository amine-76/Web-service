/*import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yamljs';
import path from 'path';
import annoncesRoutes from './routes/annonces';
import authRoutes from './routes/auth';



const app = express();
const PORT = 3001; // On utilise 3001 pour ne pas entrer en conflit avec Next.js (3000)

// Middleware de base
app.use(cors());
app.use(express.json()); // Pour lire le JSON dans les requêtes POST

// Chargement du fichier Swagger
// On remonte d'un cran (..) car on est dans src/
const swaggerDocument = YAML.load(path.join(__dirname, '../swagger.yaml'));

// Route pour la documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Route de test simple
app.get('/', (req, res) => {
  res.send('Bienvenue sur l\'API ImmoManager ! Allez sur /api-docs pour voir la doc.');
});

app.use('/annonces', annoncesRoutes); // On branche le routeur sur l'URL /annonces
app.use('/auth', authRoutes);










// Démarrage du serveur
app.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
  console.log(`Documentation disponible sur http://localhost:${PORT}/api-docs`);
});*/