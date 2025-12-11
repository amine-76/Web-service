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

describe(' Service : Auth', () => {
  afterEach(() => jest.clearAllMocks());

  it('signupUser : Rejet email doublon', async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue({ id: 1 });
    await expect(AuthService.signupUser({ email: 'taken@a.com', password: '123' }))
      .rejects.toThrow("EMAIL_EXIST");
  });

  it('loginUser : Retourne le token', async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue({ id: 1, password: 'hash', role: 'CLIENT' });
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);
    (jwt.sign as jest.Mock).mockReturnValue('TOKEN_XYZ');

    const token = await AuthService.loginUser({ email: 'a@a.com', password: '123' });
    expect(token).toBe('TOKEN_XYZ');
  });
});