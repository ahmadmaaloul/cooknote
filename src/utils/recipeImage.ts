import type { ImageSourcePropType } from 'react-native';

/**
 * Images du catalogue embarquées dans le bundle.
 * Le JSON référence un nom de fichier ; les recettes personnelles utilisent une URI `file://`.
 */
const CATALOG_IMAGES: Record<string, ImageSourcePropType> = {
  'pates-thon.jpg': require('../../assets/images/pates-thon.jpg'),
  'pancakes.jpg': require('../../assets/images/pancakes.jpg'),
  'porridge.jpg': require('../../assets/images/porridge.jpg'),
  'oeufs-brouilles.jpg': require('../../assets/images/oeufs-brouilles.jpg'),
  'smoothie-bowl.jpg': require('../../assets/images/smoothie-bowl.jpg'),
  'salade-lentilles.jpg': require('../../assets/images/salade-lentilles.jpg'),
  'veloute-potiron.jpg': require('../../assets/images/veloute-potiron.jpg'),
  'taboule.jpg': require('../../assets/images/taboule.jpg'),
  'oeufs-mimosa.jpg': require('../../assets/images/oeufs-mimosa.jpg'),
  'bruschetta.jpg': require('../../assets/images/bruschetta.jpg'),
  'riz-cantonais.jpg': require('../../assets/images/riz-cantonais.jpg'),
  'chili.jpg': require('../../assets/images/chili.jpg'),
  'omelette-pdt.jpg': require('../../assets/images/omelette-pdt.jpg'),
  'curry-pois-chiches.jpg': require('../../assets/images/curry-pois-chiches.jpg'),
  'gratin-pates.jpg': require('../../assets/images/gratin-pates.jpg'),
  'poulet-basquaise.jpg': require('../../assets/images/poulet-basquaise.jpg'),
  'mousse-chocolat.jpg': require('../../assets/images/mousse-chocolat.jpg'),
  'crumble.jpg': require('../../assets/images/crumble.jpg'),
  'gateau-yaourt.jpg': require('../../assets/images/gateau-yaourt.jpg'),
  'riz-au-lait.jpg': require('../../assets/images/riz-au-lait.jpg'),
  'salade-fruits.jpg': require('../../assets/images/salade-fruits.jpg'),
  'croque-monsieur.jpg': require('../../assets/images/croque-monsieur.jpg'),
  'wrap-poulet.jpg': require('../../assets/images/wrap-poulet.jpg'),
  'houmous.jpg': require('../../assets/images/houmous.jpg'),
  'cookies.jpg': require('../../assets/images/cookies.jpg'),
};

/** Renvoie la source d'image à afficher, ou `null` s'il n'y en a pas. */
export function getRecipeImageSource(
  image: string,
): ImageSourcePropType | null {
  if (image.startsWith('file://') || image.startsWith('content://')) {
    return { uri: image };
  }
  return CATALOG_IMAGES[image] ?? null;
}
