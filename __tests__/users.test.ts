import UserService from '../src/services/users.service';
import prisma from '../src/client';
import bcrypt from 'bcrypt';

jest.mock('../src/client', () => ({
    __esModule: true,
    default: { user: { findMany: jest.fn(), count: jest.fn(), findUnique: jest.fn(), create: jest.fn(), update: jest.fn(), delete: jest.fn() } }
}));
jest.mock('bcrypt', () => ({ hash: jest.fn() }));

describe('👤 Service : Users', () => {
    afterEach(() => jest.clearAllMocks());

    it('createUser : rejeter email invalide', async () => {
        await expect(UserService.createUser({ email: "bad", name: "Bob", password: "123" }))
            .rejects.toThrow("INVALID_EMAIL");
    });

    it('updateUser : hacher password si fourni', async () => {
        (prisma.user.findUnique as jest.Mock).mockResolvedValue({ id: 1 });
        (prisma.user.update as jest.Mock).mockResolvedValue({});

        await UserService.updateUser(1, { password: "newpassword" });
        expect(bcrypt.hash).toHaveBeenCalled();
    });
});