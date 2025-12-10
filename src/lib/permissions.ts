export interface UserContext { userId: number; role: string; }

export function checkRights(user: UserContext | undefined | null, resourceAuthorId: number): void {
  // 1. DÉCISION AUTHENTIFICATION
  if (!user || !user.userId) throw new Error("UNAUTHORIZED");

  // 2. DÉCISION RÔLES
  const isAdmin = user.role === 'ADMIN';
  const isOwner = user.userId === resourceAuthorId;

  if (!isAdmin && !isOwner) throw new Error("FORBIDDEN");
}
