// C'est le fichier qui permet au code de parler à la base de données. Il crée une instance unique de Prisma.

import 'dotenv/config';

import { PrismaClient } from '@prisma/client';

// On crée une seule instance pour toute l'application
const prisma = new PrismaClient();

export default prisma;