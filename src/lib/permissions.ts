export interface UserContext { userId: number; role: string; }


/**
 * 1. POUR LA MODIFICATION / SUPPRESSION
 * Règle : Seul l'ADMIN ou le PROPRIÉTAIRE (Agent qui a créé) peut toucher.
 */
export function checkRights(user: UserContext | undefined | null, resourceAuthorId: number): void {
  // 1. DÉCISION AUTHENTIFICATION
  if (!user || !user.userId) throw new Error("UNAUTHORIZED");

  // 2. DÉCISION RÔLES
  const isAdmin = user.role === 'ADMIN';
  const isAgentOwner = user.role === 'AGENT' && user.userId === resourceAuthorId;

  if (!isAdmin && !isAgentOwner) throw new Error("FORBIDDEN");
}


/**
 * 2. POUR LA CRÉATION
 * Règle : Seul un ADMIN ou un AGENT peut créer une annonce.
 * (Un client simple n'a pas le droit).
 */
export function checkCanCreate(user: UserContext | undefined | null): void {
  // A. Authentification
  if (!user || !user.userId) {
    throw new Error("UNAUTHORIZED");
  }

  // B. Autorisation (On vérifie juste le rôle ici)
  const isAdmin = user.role === 'ADMIN';
  const isAgent = user.role === 'AGENT';

  if (!isAdmin && !isAgent) {
    throw new Error("FORBIDDEN"); // "Seuls les agents peuvent créer"
  }
}


/**
 * 3. POUR LA GESTION DES UTILISATEURS
 * Règle : Seul un ADMIN peut gérer les utilisateurs (liste, modification, suppression).
 */
export function checkAdmin(user: UserContext | undefined | null): void {
  // A. Authentification
  if (!user || !user.userId) {
    throw new Error("UNAUTHORIZED");
  }

  // B. Autorisation - Seul un ADMIN
  if (user.role !== 'ADMIN') {
    throw new Error("FORBIDDEN");
  }
}
