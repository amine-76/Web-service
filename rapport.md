# 🏠 ImmoManager API

> **TP Web Services - Master 2**  
> API de gestion d'annonces immobilières avec double interface REST et GraphQL

---

## 📋 Sommaire

1. [Présentation du projet](#-présentation-du-projet)
2. [Technologies utilisées](#-technologies-utilisées)
3. [Architecture du projet](#-architecture-du-projet)
4. [Installation et lancement](#-installation-et-lancement)
5. [Documentation API](#-documentation-api)
6. [Tests](#-tests)
7. [Sécurité et authentification](#-sécurité-et-authentification)

---

## 🎯 Présentation du projet

ImmoManager est une **API RESTful et GraphQL** permettant la gestion d'annonces immobilières. Elle offre :

- **Double interface** : REST classique + GraphQL pour une flexibilité maximale
- **Authentification JWT** : Sécurisation des routes sensibles
- **Gestion des rôles** : CLIENT, AGENT, ADMIN avec permissions différenciées
- **Documentation Swagger** : Interface interactive pour tester l'API
- **Tests automatisés** : Unitaires et End-to-End (E2E)

### Fonctionnalités principales

| Fonctionnalité | Description |
|----------------|-------------|
| **Inscription/Connexion** | Création de compte et authentification via JWT |
| **Gestion des annonces** | CRUD complet (Créer, Lire, Modifier, Supprimer) |
| **Pagination** | Liste des annonces avec pagination |
| **Contrôle d'accès** | Seuls les AGENTS et ADMINS peuvent créer/modifier |
| **Double API** | REST sur `/annonces` et GraphQL sur `/graphql` |

---

## 🛠 Technologies utilisées

| Catégorie | Technologie | Rôle |
|-----------|-------------|------|
| **Runtime** | Node.js + TypeScript | Exécution et typage statique |
| **Framework** | Express.js | Serveur HTTP et routing REST |
| **GraphQL** | GraphQL Yoga | Serveur GraphQL moderne |
| **ORM** | Prisma | Mapping objet-relationnel et migrations |
| **Base de données** | PostgreSQL | Stockage persistant |
| **Authentification** | JWT (jsonwebtoken) | Tokens d'authentification |
| **Sécurité** | bcrypt | Hachage des mots de passe |
| **Documentation** | Swagger (OpenAPI 3.0) | Documentation interactive |
| **Tests** | Jest + Supertest | Tests unitaires et E2E |

---

## 📁 Architecture du projet

```
projet-web-service/
├── src/
│   ├── app.ts                 # Configuration Express + GraphQL Yoga
│   ├── server.ts              # Point d'entrée (démarrage serveur)
│   ├── client.ts              # Instance unique Prisma
│   │
│   ├── routes/                # Définition des routes REST
│   │   ├── auth.ts            # Routes /auth (signup, login, me)
│   │   └── annonces.ts        # Routes /annonces (CRUD)
│   │
│   ├── controllers/           # Logique HTTP (req/res)
│   │   ├── authController.ts  # Gestion authentification
│   │   └── annoncesController.ts
│   │
│   ├── services/              # Logique métier (réutilisable)
│   │   ├── authService.ts     # Inscription, connexion, profil
│   │   ├── annonces.service.ts# CRUD annonces
│   │   └── users.service.ts   # Gestion utilisateurs (admin)
│   │
│   ├── middleware/
│   │   └── auth.ts            # Middleware JWT + autorisation rôles
│   │
│   ├── graphql/
│   │   ├── schema.ts          # Définition types GraphQL
│   │   └── resolvers.ts       # Résolveurs (Query/Mutation)
│   │
│   └── lib/
│       └── permissions.ts     # Helper pour vérifier les droits
│
├── tests/                     # Tests automatisés
│   ├── auth.test.ts           # Tests unitaires authentification
│   ├── users.test.ts          # Tests unitaires utilisateurs
│   ├── annonces.test.ts       # Tests unitaires annonces
│   ├── rest.test.ts           # Tests E2E API REST
│   └── graphql.test.ts        # Tests E2E API GraphQL
│
├── prisma/
│   └── schema.prisma          # Schéma de base de données
│
├── swagger.yaml               # Documentation OpenAPI
├── package.json
└── tsconfig.json
```

### Pattern architectural : **Service Layer**

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────┐     ┌──────────┐
│   Client HTTP   │────▶│   Controller     │────▶│   Service   │────▶│  Prisma  │
│  (REST/GraphQL) │     │ (Validation HTTP)│     │ (Métier)    │     │  (ORM)   │
└─────────────────┘     └──────────────────┘     └─────────────┘     └──────────┘
```

**Avantages de cette architecture :**
- **Séparation des responsabilités** : Chaque couche a un rôle précis
- **Réutilisabilité** : Les services sont utilisés par REST ET GraphQL
- **Testabilité** : On peut mocker les services pour les tests unitaires

---

## 🚀 Installation et lancement

### Prérequis

- Node.js v18+
- PostgreSQL (ou Docker)
- npm ou yarn

### Installation

```bash
# 1. Cloner le projet
git clone <url-du-repo>
cd projet-web-service

# 2. Installer les dépendances
npm install

# 3. Configurer l'environnement
cp .env.example .env
# Éditer .env avec vos paramètres (DATABASE_URL, JWT_SECRET)

# 4. Initialiser la base de données
npx prisma migrate dev

# 5. Lancer le serveur
npm run dev
```

### Variables d'environnement (.env)

```env
DATABASE_URL="postgresql://user:password@localhost:5432/immomanager"
JWT_SECRET="votre_secret_jwt_super_securise"
```

### URLs disponibles

| URL | Description |
|-----|-------------|
| `http://localhost:3001` | API REST |
| `http://localhost:3001/graphql` | Interface GraphQL |
| `http://localhost:3001/api-docs` | Documentation Swagger |

---

## 📚 Documentation API

### API REST

#### Authentification

| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| POST | `/auth/signup` | Inscription | ❌ |
| POST | `/auth/login` | Connexion (retourne JWT) | ❌ |
| GET | `/auth/me` | Profil utilisateur | ✅ |

#### Annonces

| Méthode | Endpoint | Description | Auth | Rôle |
|---------|----------|-------------|------|------|
| GET | `/annonces` | Liste paginée | ❌ | - |
| GET | `/annonces/:id` | Détails | ❌ | - |
| POST | `/annonces` | Créer | ✅ | AGENT, ADMIN |
| PUT | `/annonces/:id` | Modifier | ✅ | Propriétaire, ADMIN |
| DELETE | `/annonces/:id` | Supprimer | ✅ | Propriétaire, ADMIN |

#### Exemple de requête authentifiée

```bash
# 1. Se connecter
curl -X POST http://localhost:3001/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "agent@test.com", "password": "password123"}'

# Réponse : { "token": "eyJhbGc..." }

# 2. Créer une annonce avec le token
curl -X POST http://localhost:3001/annonces \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer eyJhbGc..." \
  -d '{
    "titre": "Appartement T3",
    "description": "Bel appartement lumineux",
    "prix": 250000,
    "type": "VENTE",
    "dateDispo": "2025-01-01T00:00:00.000Z"
  }'
```

### API GraphQL

#### Queries

```graphql
# Liste des annonces
query {
  annonces(page: 1, limit: 10) {
    id
    titre
    prix
    author {
      name
    }
  }
}

# Détails d'une annonce
query {
  annonce(id: 1) {
    titre
    description
    prix
    type
  }
}

# Profil utilisateur connecté
query {
  me {
    id
    email
    role
  }
}
```

#### Mutations

```graphql
# Créer une annonce (nécessite token)
mutation {
  createAnnonce(
    titre: "Maison avec jardin"
    description: "Superbe maison familiale"
    prix: 450000
    type: VENTE
  ) {
    id
    titre
  }
}

# Modifier une annonce
mutation {
  updateAnnonce(id: 1, prix: 480000) {
    id
    prix
  }
}

# Supprimer une annonce
mutation {
  deleteAnnonce(id: 1)
}
```

---

## 🧪 Tests

### Types de tests

| Type | Fichiers | Description |
|------|----------|-------------|
| **Unitaires** | `auth.test.ts`, `users.test.ts`, `annonces.test.ts` | Testent les services isolément (avec mocks) |
| **E2E** | `rest.test.ts`, `graphql.test.ts` | Testent le parcours complet utilisateur |

### Lancer les tests

```bash
# Tous les tests
npm run test

# Tests unitaires uniquement
npm run test -- tests/auth.test.ts tests/users.test.ts tests/annonces.test.ts

# Tests E2E (nécessite DATABASE_URL)
npm run test -- tests/rest.test.ts tests/graphql.test.ts
```

### Configuration pour les tests E2E

Les tests E2E nécessitent une base de données de test. Créer un fichier `.env.test` :

```env
DATABASE_URL="postgresql://user:password@localhost:5432/immomanager_test"
JWT_SECRET="test_secret"
```

Et configurer Jest pour le charger (voir `jest.config.js`).

### Couverture des tests

| Service | Cas testés |
|---------|------------|
| **Auth** | Inscription (email unique, hachage), Connexion (credentials), Profil |
| **Users** | Validation email/password, CRUD, Hachage conditionnel |
| **Annonces** | Pagination, Permissions (FORBIDDEN, NOT_FOUND), CRUD |

---

## 🔒 Sécurité et authentification

### Système JWT

```
┌──────────┐    POST /login     ┌──────────┐
│  Client  │ ─────────────────▶ │  Server  │
│          │ email + password   │          │
└──────────┘                    └──────────┘
                                     │
                                     ▼ Vérification bcrypt
                                     │
┌──────────┐    { token: JWT }  ┌──────────┐
│  Client  │ ◀───────────────── │  Server  │
│          │                    │          │
└──────────┘                    └──────────┘
     │
     │ Stocke le token
     ▼
┌──────────┐  Authorization:    ┌──────────┐
│  Client  │  Bearer <token>    │  Server  │
│          │ ─────────────────▶ │          │
└──────────┘                    └──────────┘
                                     │
                                     ▼ jwt.verify()
                                     │
                                     ▼ req.user = { userId, role }
```

### Middleware d'authentification

```typescript
// Vérifie le token JWT
authenticateToken(req, res, next)

// Vérifie le rôle de l'utilisateur
authorize(['AGENT', 'ADMIN'])(req, res, next)
```

### Règles de permissions

| Rôle | Lire | Créer | Modifier | Supprimer |
|------|------|-------|----------|-----------|
| **CLIENT** | ✅ | ❌ | ❌ | ❌ |
| **AGENT** | ✅ | ✅ | Ses annonces | Ses annonces |
| **ADMIN** | ✅ | ✅ | Toutes | Toutes |

### Sécurité des mots de passe

- Hachage avec **bcrypt** (salt rounds: 10)
- Mots de passe jamais stockés en clair
- Mots de passe jamais renvoyés dans les réponses API

---

## 👥 Auteurs

- **Amine Cheikh**
- **Mohamed Ilias RIZK**

---

## 📄 Licence

Projet académique - Master 2 Web Services