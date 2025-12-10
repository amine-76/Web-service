import * as AuthService from '../src/services/authService';
import prisma from '../src/client';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

jest.mock('../src/client', () => ({
  __esModule: true,
  default: { user: { findUnique: jest.fn(), create: jest.fn() } },
}));
jest.mock('bcrypt', () => ({ hash: jest.fn(), compare: jest.fn() }));
jest.mock('jsonwebtoken', () => ({ sign: jest.fn() }));

describe('🔐 Service : Auth', () => {
  afterEach(() => jest.clearAllMocks());

  describe('signupUser', () => {
    it('Doit créer un user si email libre', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed');
      (prisma.user.create as jest.Mock).mockResolvedValue({ id: 1, email: 'a@a.com', role: 'CLIENT' });

      await AuthService.signupUser({ email: 'a@a.com', password: '123', name: 'Bob' });

      expect(prisma.user.create).toHaveBeenCalled();
    });

    it('Doit lancer EMAIL_EXIST si pris', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({ id: 1 });
      await expect(AuthService.signupUser({ email: 'taken@a.com', password: '123', name: 'Bob' }))
        .rejects.toThrow("EMAIL_EXIST");
    });
  });

  describe('loginUser', () => {
    it('Doit retourner un token', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({ id: 1, password: 'hashed', role: 'CLIENT' });
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      (jwt.sign as jest.Mock).mockReturnValue('TOKEN_JWT');

      const token = await AuthService.loginUser({ email: 'a@a.com', password: '123' });
      expect(token).toBe('TOKEN_JWT');
    });
  });
});