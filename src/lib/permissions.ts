// src/lib/permissions.ts

// Pour éviter d'écrire if (admin || auteur) partout, on crée une petite fonction helper.

/**
 * Vérifie si l'utilisateur a le droit de modifier/supprimer une ressource.
 * Règles :
 * 1. ADMIN : Peut tout faire.
 * 2. AGENT : Peut toucher seulement ce qui lui appartient (authorId).
 */
export function canEditOrDelete(user: { userId: number, role: string }, resourceAuthorId: number): boolean {
  if (user.role === 'ADMIN') return true;
  if (user.role === 'AGENT' && user.userId === resourceAuthorId) return true;
  return false;
}