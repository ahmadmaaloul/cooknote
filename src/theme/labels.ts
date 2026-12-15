import type { Category, Difficulty } from '@/types';

export interface CategoryMeta {
  label: string;
  emoji: string;
  color: string;
}

/** `Record<Category, …>` : ajouter une catégorie au type oblige à la décrire ici. */
export const CATEGORY_META: Record<Category, CategoryMeta> = {
  'petit-dejeuner': { label: 'Petit-déjeuner', emoji: '🥞', color: '#F6A93B' },
  entree: { label: 'Entrées', emoji: '🥗', color: '#5FA55A' },
  plat: { label: 'Plats', emoji: '🍝', color: '#E2572B' },
  dessert: { label: 'Desserts', emoji: '🍰', color: '#C2558F' },
  snack: { label: 'Snacks', emoji: '🥪', color: '#4C7BC2' },
};

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  facile: 'Facile',
  moyen: 'Moyen',
  difficile: 'Difficile',
};
