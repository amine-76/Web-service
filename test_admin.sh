#!/bin/bash

# 1. Login
TOKEN=$(curl -s -X POST http://localhost:3001/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@test.com","password":"admin123"}' | jq -r '.token')

echo "Token obtenu: ${TOKEN:0:50}..."

# 2. Tenter d'accéder à /users (devrait échouer - 403)
echo -e "\n=== Test 1: Accès /users en tant que CLIENT ==="
curl -s -X GET "http://localhost:3001/users" \
  -H "Authorization: Bearer $TOKEN" | jq '.'

