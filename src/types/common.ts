/** Statut d'une opération asynchrone exposé par les stores. */
export type AsyncStatus = 'idle' | 'loading' | 'success' | 'error';

/** Données rangées par identifiant d'utilisateur : deux comptes ne partagent rien. */
export type ByUser<T> = Record<string, T>;
