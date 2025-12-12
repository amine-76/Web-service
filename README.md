#  ImmoManager — API Web Service Immobilier

Bienvenue sur ImmoManager, une API backend pour la gestion d'annonces immobilières, réalisée dans le cadre du Master 2 IWOCS. L'API combine REST et GraphQL, utilise JWT pour la sécurité et Prisma pour l'accès à PostgreSQL.

## 🛠️ Stack technique
- Serveur : Node.js, Express  
- Langage : TypeScript  
- Base de données : PostgreSQL (Prisma)  
- API REST : Express + Swagger UI  
- API GraphQL : GraphQL Yoga  
- Tests : Jest & Supertest  
- Sécurité : JWT & bcrypt

##  Installation et lancement

1. Prérequis
   - Node.js (v18+)
   - PostgreSQL

2. Installer les dépendances
```bash
npm install
```

3. Configuration
- Créez un fichier `.env` à la racine 

4. Scripts npm recommandés (à ajouter dans votre package.json)
- Collez ou adaptez ce bloc dans la section "scripts" de votre package.json :

```json
{
  "scripts": {
    "dev": "nodemon --watch 'src' --ext ts,js --exec ts-node -r tsconfig-paths/register src/index.ts",
    "build": "tsc",
    "start": "node dist/src/index.js",
    "test": "jest --runInBand",
    "test:e2e": "cross-env NODE_ENV=test jest --config=./tests/jest.e2e.config.js --runInBand"
  }
}
```

5. Initialiser la base de données (Prisma)
```bash
npx prisma migrate dev --name init
```

6. Lancer le serveur

- En développement (rechargement automatique) :
```bash
npm run dev
```

- Pour builder et démarrer en production (après build) :
```bash
npm run build
npm run start
```

Le serveur écoute par défaut sur : http://localhost:3001

## 🧪 Comment tester l’API

- Tests unitaires et d'intégration :
```bash
npm run test
```

- Tests End-to-End (E2E) :
```bash
npm run test:e2e
```

Remarques :
- Les tests E2E utilisent la BD configurée dans `.env`. Assurez-vous d'une DB dédiée ou de variables d'environnement adaptées (ex : DATABASE_URL_TEST).
- Le flag --runInBand dans les commandes Jest évite des problèmes de concurrence sur une même base de données lors des E2E.

##  Où trouver la documentation

- Documentation REST (Swagger) : http://localhost:3001/api-docs  
- Playground GraphQL (Yoga) : http://localhost:3001/graphql

Exemple de requête GraphQL :
```graphql
query {
  annonces {
    id
    titre
    prix
    author {
      email
    }
  }
}
```

##  Structure du projet (aperçu)
- src/controllers/ : gestion des requêtes HTTP
- src/services/ : logique métier
- src/graphql/ : schéma et résolveurs GraphQL
- src/middleware/ : auth (JWT), rôles
- src/routes/ : routes REST
- tests/ : tests unitaires et E2E

##  Auteurs
- Amine Cheikh  
- Mohamed Ilias Rizk

<!-- Fin du README -->