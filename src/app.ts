// Ce fichier configure le serveur (il ne le lance pas)

import express from 'express';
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
const JWT_SECRET = process.env.JWT_SECRET || 'secret_dev_insecure';


// Configuration de Yoga
const yoga = createYoga({
  schema,
  // Configuration du contexte (pour l'authentification)
  context: async ({ request }) => {
    // Récupérer le token dans le header 'Authorization: Bearer <token>'
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.split(' ')[1];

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
  maskedErrors: false // Permet de voir les vrais messages d'erreur (comme "Non authentifié")
});



// Middleware de base
app.use(cors());
app.use(express.json()); // Pour lire le JSON dans les requêtes POST

// Chargement du fichier Swagger
// En dev: __dirname = src/, en prod: __dirname = dist/src/
const swaggerDocument = YAML.load(path.join(__dirname, '../../swagger.yaml'));
// Route pour la documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Route graphQL
app.use('/graphql', yoga);

// Route de test simple
app.get('/', (req, res) => {
  res.send('Bienvenue sur l\'API ImmoManager ! Allez sur /api-docs pour voir la doc.');
});

// Routes annonces et auth 
app.use('/annonces', annoncesRoutes); // On branche le routeur sur l'URL /annonces
app.use('/auth', authRoutes);


export default app;