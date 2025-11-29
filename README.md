<<<<<<< HEAD
=======
# Rapport Technique Final : Web Service ImmoManager

Auteurs : Amine Cheikh & Mohamed Ilias Rizk  
Projet : API de gestion d'annonces immobilières (REST, GraphQL, JWT)  
Date de rendu : 29 Novembre 2025

Présentation générale
---------------------
ImmoManager est une API back-end développée en TypeScript visant à centraliser la gestion d'annonces immobilières pour des clients web et mobiles. Le service expose à la fois une API REST et une API GraphQL afin de répondre à des besoins variés : simplicité d'intégration via REST pour des clients traditionnels et granularité via GraphQL pour des clients nécessitant des sélections de champs optimisées. Le projet met l'accent sur la séparation des responsabilités, la sécurité (authentification par JWT et contrôle d'accès basé sur les rôles) et la testabilité (unitaires + E2E).

Architecture et motivations
---------------------------
L'architecture retenue est en couches : les contrôleurs restent minces et transforment les requêtes HTTP/GraphQL en appels vers la couche service, qui contient la logique métier, la validation et les règles RBAC. Prisma est utilisé comme couche d'accès aux données vers PostgreSQL afin d'avoir des requêtes typées et un ORM moderne facilitant les migrations. Ce choix permet de tester la logique métier indépendamment de la BDD, d'appliquer les règles de sécurité au même endroit et d'optimiser les accès via include/select pour éviter les problèmes de performance.

Modèle de données (extrait)
---------------------------
Le modèle comporte trois entités principales : User, Annonce et Photo. User contient les informations d'identité et le rôle qui permettra d'appliquer la RBAC. Annonce contient le titre, la description, le prix et la relation vers son auteur, ainsi que la liste de photos. Photo stocke simplement les URLs associées à une annonce. Ci‑dessous un extrait du schema Prisma utilisé pour structurer ces entités.

```prisma
// schema.prisma (extrait)
model User {
  id       String    @id @default(uuid())
  email    String    @unique
  password String
  role     String    @default("USER")
  annonces Annonce[]
}

model Annonce {
  id          String   @id @default(uuid())
  titre       String
  description String
  prix        Float
  auteurId    String
  auteur      User     @relation(fields: [auteurId], references: [id])
  photos      Photo[]
  published   Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model Photo {
  id        String   @id @default(uuid())
  url       String
  annonceId String
  annonce   Annonce  @relation(fields: [annonceId], references: [id])
}
```

Conception de l'API REST
------------------------
Les endpoints REST offrent les opérations CRUD classiques pour les annonces et les endpoints d'authentification. Chaque route est pensée pour renvoyer des réponses normalisées et documentées afin de simplifier l'exploitation et les tests. Les mutations (création, mise à jour, suppression) sont protégées par middleware JWT ; la validation des DTO est effectuée côté service afin de centraliser la logique et éviter les divergences entre interfaces. Un exemple d'utilisation (création d'annonce) via curl est fourni pour illustrer le flux attendu côté client.

```bash
curl -X POST https://api.example.com/annonces \
 -H "Authorization: Bearer <TOKEN>" \
 -H "Content-Type: application/json" \
 -d '{"titre":"T3 centre","description":"Luminosité","prix":250000,"photos":["https://.../1.jpg"]}'
```

GraphQL : approche et bonnes pratiques
-------------------------------------
L'API GraphQL reprend les mêmes cas d'usage que REST mais propose plus de flexibilité sur la forme de la réponse. Le contexte GraphQL contient l'instance Prisma, l'utilisateur extrait du token et les services applicatifs afin que les résolveurs restent minces. Pour prévenir les problèmes classiques (N+1), les résolveurs chargent les relations nécessaires via include/select et, lorsque la complexité l'exige, on peut ajouter un dataloader pour agrégation côté résolveur.

Sécurité : JWT et RBAC
----------------------
L'authentification repose sur des JSON Web Tokens signés par une clé secrète stockée en variable d'environnement. Après vérification des identifiants via bcrypt, l'API émet un token contenant l'identifiant de l'utilisateur et son rôle. Le middleware qui vérifie le token attache ensuite ces informations au contexte de la requête. La stratégie RBAC est mise en oeuvre au niveau des services : les opérations sensibles vérifient systématiquement si l'utilisateur est l'auteur de la ressource ou détient un rôle ADMIN, et renvoient des erreurs métier normalisées (ex. code 'FORBIDDEN') que les contrôleurs traduisent en HTTP 403.

Exemple d'implémentation du middleware d'authentification :
```typescript
// middlewares/auth.ts (extrait)
import jwt from 'jsonwebtoken';
export function authMiddleware(req, res, next) {
  const header = req.headers.authorization;
  if (!header) return res.sendStatus(401);
  const token = header.split(' ')[1];
  try {
    const payload: any = jwt.verify(token, process.env.JWT_SECRET!);
    req.user = { id: payload.userId, role: payload.role };
    next();
  } catch {
    return res.sendStatus(401);
  }
}
```

Optimisations Prisma et considérations de performance
-----------------------------------------------------
Prisma facilite l'expression des requêtes mais il est important d'être explicite : inclure les relations nécessaires via include/select évite d'effectuer plusieurs allers-retours vers la base. Pour les listes volumineuses, la pagination avec skip/take et le tri côté base garantissent des temps de réponse contrôlés. Les opérations modifiant plusieurs tables doivent être exécutées dans des transactions (prisma.$transaction) pour garantir l'atomicité. En cas de montée en charge, un cache Redis ou un mécanisme type dataloader côté GraphQL est recommandé.

Extrait d'appel optimisé pour récupérer des annonces avec leur auteur et leurs photos :
```typescript
// services/annonces.service.ts (extrait)
return prisma.annonce.findMany({
  where: { published: true },
  include: {
    auteur: { select: { id: true, email: true, role: true } },
    photos: true,
  },
  orderBy: { createdAt: 'desc' },
  skip, take
});
```

Stratégie de tests : unité et intégration
-----------------------------------------
La stratégie de tests combine tests unitaires et tests end-to-end. Les tests unitaires ciblent la couche service avec des mocks Prisma pour isoler la logique métier, valider les règles RBAC et vérifier la gestion des erreurs métier. Les tests E2E, réalisés avec Supertest, couvrent des parcours complets (inscription, connexion, création/mise à jour/suppression). Le pipeline CI exécute lint, typecheck, tests unitaires puis tests E2E sur un environnement de staging avant le déploiement en production.

Exemple de test unitaire vérifiant la règle RBAC :
```typescript
// tests/annonces.service.spec.ts (extrait)
it('forbids update by non-author', async () => {
  prisma.annonce.findUnique = jest.fn().mockResolvedValue({ id: '1', auteurId: 'u1' });
  await expect(updateAnnonce('1', {}, { id: 'u2', role: 'USER' }))
    .rejects.toMatchObject({ code: 'FORBIDDEN' });
});
```

CI/CD, déploiement et variables d'environnement
-----------------------------------------------
Le déploiement doit s'appuyer sur des secrets (gestionnaire de secrets) pour stocker JWT_SECRET et DATABASE_URL. Le pipeline CI recommandé exécute lint, typecheck, tests unitaires, build, puis tests E2E en staging. Avant le lancement en production, exécuter `prisma migrate deploy` pour appliquer les migrations puis démarrer l'application. Les variables critiques sont DATABASE_URL, JWT_SECRET, NODE_ENV et PORT.

Sécurité opérationnelle et observabilité
----------------------------------------
D'un point de vue opérationnel, il est impératif d'activer HTTPS, de limiter la taille des payloads, d'appliquer un rate‑limit sur les endpoints sensibles et de valider/sanitiser toutes les entrées utilisateur. Le logging doit être structuré et dépourvu d'informations sensibles ; il est recommandé d'ajouter traçage de requête (request id) et métriques (latence, erreurs) pour permettre le monitoring et l'alerte (Prometheus/Grafana ou autre).

Annexes : Swagger et commandes utiles
------------------------------------
Un fichier swagger minimal permet de documenter l'API REST et de faciliter les tests manuels et automatiques. Les commandes habituelles pour développer et tester le projet sont : installation des dépendances (`npm install`), génération du client Prisma (`npx prisma generate`), migrations en développement (`npx prisma migrate dev`), exécution en dev (`npm run dev`) et exécution des tests (`npm run test`). Un extrait swagger est conservé en annexe pour démarrer la documentation.

Conclusion et prochaines étapes
------------------------------
Ce rapport est conçu pour être un guide complet mais synthétique du projet. Pour aller plus loin, il est possible d'ajouter un diagramme UML/PlantUML, de générer automatiquement un swagger.yaml complet, de fournir un Dockerfile + docker-compose pour la stack (app + Postgres) ou encore d'écrire un workflow GitHub Actions prêt à l'emploi pour CI/CD. Indiquez ce que vous préférez et je génère les snippets correspondants.
>>>>>>> a5015fc (Rédaction du rapport final du projet)
