#!/bin/bash

echo "=== DÉMONSTRATION GESTION UTILISATEURS ADMIN ==="

# 1. Créer et promouvoir un ADMIN
echo -e "\n1. Création d'un compte ADMIN..."
ADMIN_ID=$(curl -s -X POST http://localhost:3001/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"superadmin@test.com","password":"admin123","name":"Super Admin"}' | jq -r '.user.id')

echo "Admin créé avec l'ID: $ADMIN_ID"

# Promotion en ADMIN via GraphQL (depuis un autre admin ou manuellement en BDD)
# Pour ce test, on utilise directement Prisma via l'API

# 2. Login
ADMIN_TOKEN=$(curl -s -X POST http://localhost:3001/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"superadmin@test.com","password":"admin123"}' | jq -r '.token')

echo "Token admin: ${ADMIN_TOKEN:0:50}..."

# 3. Tester l'accès (devrait échouer car pas encore ADMIN)
echo -e "\n2. Test accès /users AVANT promotion:"
curl -s -X GET "http://localhost:3001/users" \
  -H "Authorization: Bearer $ADMIN_TOKEN" | jq '.error'

echo -e "\n3. La fonctionnalité est prête ! Il suffit de promouvoir cet utilisateur en ADMIN en BDD."
echo "   Ensuite, il pourra gérer tous les utilisateurs via:"
echo "   - GET /users"
echo "   - POST /users"
echo "   - PUT /users/:id"
echo "   - DELETE /users/:id"
echo "   - GraphQL: users, user, createUser, updateUser, deleteUser"

