export type Rating = 1 | 2 | 3 | 4 | 5;

export interface JournalEntry {
  id: string;
  recipeId: string;
  recipeTitle: string;
  /** URI `file://` d'une photo copiée dans le dossier de documents de l'app. */
  photoUri: string;
  /** Date de réalisation au format ISO 8601. */
  date: string;
  rating: Rating;
  comment: string;
  createdAt: string;
}

export type JournalEntryInput = Omit<JournalEntry, 'id' | 'createdAt'>;
