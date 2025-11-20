/*import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yamljs';
import path from 'path';
import jwt from 'jsonwebtoken';
import { createYoga } from 'graphql-yoga';
import { schema } from './graphql/schema';
import annoncesRoutes from './routes/annonces';
import authRoutes from './routes/auth';



const app = express();
const PORT = 3001; // On utilise 3001 pour ne pas entrer en conflit avec Next.js (3000)
const JWT_SECRET = process.env.JWT_SECRET || 'secret_temporaire_dev';


// Configuration de Yoga
const yoga = createYoga({
  schema,
  // Configuration du contexte (pour l'authentification)
  context: async ({ request }) => {
    // Récupérer le token dans le header 'Authorization: Bearer <token>'
    const token = request.headers.get('authorization')?.split(' ')[1];
    
    if (token) {
      try {
        // Si le token est valide, on ajoute le user au contexte
        const user = jwt.verify(token, JWT_SECRET);
        return { user };
      } catch (e) {
        // Token invalide, on ne fait rien (l'accès restera public ou sera bloqué par les résolveurs)
      }
    }
    return {};
  },
  // Endpoint où Yoga sera accessible
  graphqlEndpoint: '/graphql',
});



// Middleware de base
app.use(cors());
app.use(express.json()); // Pour lire le JSON dans les requêtes POST

// Chargement du fichier Swagger
const swaggerDocument = YAML.load(path.join(__dirname, '../swagger.yaml'));
// Route pour la documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Route graphQL
app.use('/graphql', yoga);

// Route de test simple
app.get('/', (req, res) => {
  res.send('Bienvenue sur l\'API ImmoManager ! Allez sur /api-docs pour voir la doc.');
});

app.use('/annonces', annoncesRoutes); // On branche le routeur sur l'URL /annonces
app.use('/auth', authRoutes);


// Démarrage du serveur
app.listen(PORT, () => {
  console.log(`Serveur REST démarré sur http://localhost:${PORT}`);
  console.log(`Serveur GraphQL démarré sur http://localhost:${PORT}/graphql`);
  console.log(`Documentation Swagger disponible sur http://localhost:${PORT}/api-docs`);
});*/