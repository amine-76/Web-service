import { checkRights, checkCanCreate, UserContext } from '../src/lib/permissions';

describe('Permissions (Règles Métier)', () => {

    // --- TEST DE CRÉATION ---
    describe('checkCanCreate', () => {
        it('CLIENT : Ne doit PAS pouvoir créer', () => {
            const user: UserContext = { userId: 1, role: 'CLIENT' };
            expect(() => checkCanCreate(user)).toThrow("FORBIDDEN");
        });

        it('AGENT : Doit pouvoir créer', () => {
            const user: UserContext = { userId: 2, role: 'AGENT' };
            expect(() => checkCanCreate(user)).not.toThrow();
        });

        it('ADMIN : Doit pouvoir créer', () => {
            const user: UserContext = { userId: 3, role: 'ADMIN' };
            expect(() => checkCanCreate(user)).not.toThrow();
        });
    });

    // --- TEST DE MODIFICATION / SUPPRESSION ---
    describe('checkRights (Edit/Delete)', () => {
        it('STRANGER : Ne peut pas toucher l\'annonce d\'un autre', () => {
            const user: UserContext = { userId: 10, role: 'AGENT' };
            const authorId = 99; // Une autre personne
            expect(() => checkRights(user, authorId)).toThrow("FORBIDDEN");
        });

        it('OWNER : Peut toucher son annonce', () => {
            const user: UserContext = { userId: 10, role: 'AGENT' };
            const authorId = 10; // Lui-même
            expect(() => checkRights(user, authorId)).not.toThrow();
        });

        it('ADMIN : Peut tout toucher', () => {
            const user: UserContext = { userId: 999, role: 'ADMIN' };
            const authorId = 10;
            expect(() => checkRights(user, authorId)).not.toThrow();
        });
    });
});