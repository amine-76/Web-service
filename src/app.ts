import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yamljs';
import path from 'path';
import jwt from 'jsonwebtoken';
import { createYoga } from 'graphql-yoga';

// Imports des routes REST
import annoncesRoutes from './routes/annonces';
import authRoutes from './routes/auth';

// Import du schéma GraphQL
// Assure-toi que le chemin vers le fichier schema.ts est correct
// (si ton fichier est src/graphql/schema.ts, alors './graphql/schema' est bon)
import { schema } from './graphql/schema';

const app = express();
const JWT_SECRET = process.env.JWT_SECRET || 'secret_dev_insecure';

// ==================================================
// 1. MIDDLEWARES GLOBAUX
// ==================================================
app.use(cors());
app.use(express.json());

// ==================================================
// 2. CONFIGURATION GRAPHQL (YOGA)
// ==================================================
const yoga = createYoga({
    schema,
    // On construit le contexte pour chaque requête
    context: ({ req }: any) => {
        // On essaie de récupérer le token pour savoir QUI parle (sans bloquer si pas de token)
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1];

        let user = null;
        if (token) {
            try {
                user = jwt.verify(token, JWT_SECRET);
            } catch (e) {
                // Token invalide, on laisse user à null
            }
        }

        // On rend 'user' disponible dans les résolveurs (args, context)
        return { user };
    },
    graphqlEndpoint: '/graphql', // Optionnel mais explicite
});

// Montage de la route /graphql
app.use('/graphql', yoga);

// ==================================================
// 3. DOCUMENTATION SWAGGER (REST)
// ==================================================
try {
    const swaggerDocument = YAML.load(path.join(__dirname, '../swagger.yaml'));
    app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
} catch (err) {
    // Silence en test
}

// ==================================================
// 4. ROUTES REST
// ==================================================
app.get('/', (req, res) => {
    res.send("API ImmoManager en ligne !");
});

app.use('/annonces', annoncesRoutes);
app.use('/auth', authRoutes);

export default app;