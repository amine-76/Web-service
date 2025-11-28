import * as AuthService from '../src/services/authService';
import prisma from '../src/client';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

// === 1. MOCKER LES DÉPENDANCES ===
// On empêche le test de toucher à la vraie BDD
jest.mock('../src/client', () => ({
  __esModule: true,
  default: {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
  },
}));

// On empêche le test de faire du vrai hachage (lent)
jest.mock('bcrypt', () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));

// On empêche le test de créer de vrais tokens cryptés
jest.mock('jsonwebtoken', () => ({
  sign: jest.fn(),
}));

describe('🔐 Service : Authentification', () => {

  afterEach(() => {
    jest.clearAllMocks(); // Nettoyage après chaque test
  });

  // ---------------------------------------------------------
  // 1. TEST INSCRIPTION (Signup)
  // ---------------------------------------------------------
  describe('signupUser', () => {
    const newUserInput = {
      email: 'nouveau@test.com',
      password: 'password123',
      name: 'Nouveau User'
    };

    it('✅ Doit créer un utilisateur si l\'email est libre', async () => {
      // GIVEN
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null); // Email n'existe pas
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed_secret_pwd'); // Simulation hash
      
      (prisma.user.create as jest.Mock).mockResolvedValue({
        id: 1,
        email: newUserInput.email,
        name: newUserInput.name,
        password: 'hashed_secret_pwd',
        role: 'CLIENT'
      });

      // WHEN
      const result = await AuthService.signupUser(newUserInput);

      // THEN
      // 1. Vérifier qu'on a bien haché le mot de passe
      expect(bcrypt.hash).toHaveBeenCalledWith('password123', 10);
      
      // 2. Vérifier qu'on appelle Prisma avec le mot de passe HACHÉ
      expect(prisma.user.create).toHaveBeenCalledWith(expect.objectContaining({
        data: expect.objectContaining({
          password: 'hashed_secret_pwd',
          role: 'CLIENT'
        })
      }));

      // 3. Vérifier qu'on ne renvoie PAS le mot de passe dans le résultat
      expect(result).not.toHaveProperty('password');
      expect(result.email).toBe(newUserInput.email);
    });

    it('❌ Doit lancer une erreur EMAIL_EXIST si l\'email est pris', async () => {
      // GIVEN
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({ id: 1, email: 'nouveau@test.com' });

      // WHEN / THEN
      await expect(AuthService.signupUser(newUserInput))
        .rejects
        .toThrow("EMAIL_EXIST"); // On vérifie le message d'erreur exact du service

      // On vérifie que create n'a JAMAIS été appelé
      expect(prisma.user.create).not.toHaveBeenCalled();
    });
  });

  // ---------------------------------------------------------
  // 2. TEST CONNEXION (Login)
  // ---------------------------------------------------------
  describe('loginUser', () => {
    const loginInput = {
      email: 'user@test.com',
      password: 'password123'
    };

    it('✅ Doit retourner un token si email et mot de passe sont bons', async () => {
      // GIVEN
      // 1. On trouve l'utilisateur
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
        email: 'user@test.com',
        password: 'hashed_real_password',
        role: 'CLIENT'
      });
      // 2. Le mot de passe correspond
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      // 3. Le token est généré
      (jwt.sign as jest.Mock).mockReturnValue('fake_jwt_token');

      // WHEN
      const token = await AuthService.loginUser(loginInput);

      // THEN
      expect(token).toBe('fake_jwt_token');
      // Vérifier que le token contient bien l'ID et le Rôle
      expect(jwt.sign).toHaveBeenCalledWith(
        expect.objectContaining({ userId: 1, role: 'CLIENT' }),
        expect.any(String),
        expect.any(Object)
      );
    });

    it('❌ Doit lancer INVALID_CREDENTIALS si l\'utilisateur n\'existe pas', async () => {
      // GIVEN
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      // WHEN / THEN
      await expect(AuthService.loginUser(loginInput))
        .rejects
        .toThrow("INVALID_CREDENTIALS");
    });

    it('❌ Doit lancer INVALID_CREDENTIALS si le mot de passe est faux', async () => {
      // GIVEN
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
        password: 'hashed_real_password'
      });
      // Le mot de passe ne correspond pas
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      // WHEN / THEN
      await expect(AuthService.loginUser(loginInput))
        .rejects
        .toThrow("INVALID_CREDENTIALS");
    });
  });

  // ---------------------------------------------------------
  // 3. TEST PROFIL (GetProfile)
  // ---------------------------------------------------------
  describe('getUserProfile', () => {
    it('✅ Doit retourner les infos de l\'utilisateur', async () => {
      // GIVEN
      const mockUser = { id: 1, email: 'test@test.com', name: 'Test', role: 'CLIENT' };
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

      // WHEN
      const result = await AuthService.getUserProfile(1);

      // THEN
      expect(result).toEqual(mockUser);
      // Vérifier qu'on utilise bien "select" pour ne pas tout récupérer (comme le password)
      expect(prisma.user.findUnique).toHaveBeenCalledWith(expect.objectContaining({
        select: expect.any(Object)
      }));
    });
  });

});