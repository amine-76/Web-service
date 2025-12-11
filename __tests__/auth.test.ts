import * as AuthService from '../src/services/authService';
import prisma from '../src/client';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

// Mock des dépendances
jest.mock('../src/client', () => ({
  __esModule: true,
  default: { user: { findUnique: jest.fn(), create: jest.fn() } },
}));
jest.mock('bcrypt', () => ({ hash: jest.fn(), compare: jest.fn() }));
jest.mock('jsonwebtoken', () => ({ sign: jest.fn() }));

describe(' Service : Auth', () => {

  afterEach(() => {
    jest.clearAllMocks();
  });

  // 1. Tests Inscription
  describe('signupUser', () => {
    it('signupUser : Rejet email doublon', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({ id: 1 });
      await expect(AuthService.signupUser({ email: 'taken@a.com', password: '123' }))
        .rejects.toThrow("EMAIL_EXIST");
    });
  });

  // 2. Tests Connexion
  describe('loginUser', () => {
    it('loginUser : Retourne le token', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({ id: 1, password: 'hash', role: 'CLIENT' });
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      (jwt.sign as jest.Mock).mockReturnValue('TOKEN_XYZ');

      const token = await AuthService.loginUser({ email: 'a@a.com', password: '123' });
      expect(token).toBe('TOKEN_XYZ');
    });
  });

  // 3. Tests Profil (NOUVEAU)
  describe('getUserProfile', () => {
    it('✅ Doit récupérer le profil AVEC les annonces et photos (Jointure)', async () => {
      const userId = 1;

      // On simule une réponse de Prisma contenant la structure imbriquée
      const mockDbResponse = {
        id: 1,
        email: 'test@test.com',
        name: 'Test',
        role: 'CLIENT',
        annonces: [
          { id: 10, titre: 'Maison', photos: [{ url: 'img.jpg' }] }
        ]
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockDbResponse);

      const result = await AuthService.getUserProfile(userId);

      // Vérification 1 : On reçoit bien les données
      expect(result).toEqual(mockDbResponse);

      // Vérification 2 (CRITIQUE) : On vérifie que le service a bien demandé la JOINTURE à Prisma
      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { id: userId },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          annonces: {           // Vérifie qu'on demande les annonces
            include: {
              photos: true      // Vérifie qu'on demande les photos (fix N+1)
            }
          }
        }
      });
    });

    it('❌ Doit retourner null si l\'utilisateur n\'existe pas', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await AuthService.getUserProfile(999);

      expect(result).toBeNull();
    });
  });
});