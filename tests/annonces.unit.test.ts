import { createAnnonce, updateAnnonce, deleteAnnonce } from '../src/controllers/annoncesController';
import { Response } from 'express';
import prisma from '../src/client';
import { AuthRequest } from '../src/middleware/auth';


// === 1. MOCK DE PRISMA ===
// On empêche Jest de toucher à la vraie base de données
jest.mock('../src/client', () => ({
    __esModule: true,
    default: {
        annonce: {
            create: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
            findUnique: jest.fn(),
        },
    },
}));


// === 2. OUTILS POUR LES TESTS ===
// Fonction pour créer des faux objets Request/Response rapidement
const mockResponse = () => {
    const res = {} as Response;
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    res.send = jest.fn().mockReturnValue(res);
    return res;
};

const mockRequest = (body: any, user?: any, params?: any) => {
    return {
        body,
        user, // Simule le token décodé (userId, role)
        params
    } as unknown as AuthRequest;
};