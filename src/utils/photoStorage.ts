import * as RNFS from '@dr.pogodin/react-native-fs';
import { createId } from './text';

/**
 * Les URI renvoyées par la caméra ou la galerie pointent vers des fichiers
 * temporaires (cache) qui peuvent être supprimés par le système.
 * On copie donc chaque photo dans le dossier de documents de l'app : elle
 * s'affiche toujours après un redémarrage.
 */
const PHOTOS_DIR = `${RNFS.DocumentDirectoryPath}/photos`;

const toFilePath = (uri: string): string =>
  uri.startsWith('file://') ? decodeURI(uri.replace('file://', '')) : uri;

const extensionOf = (uri: string): string => {
  const match = /\.(jpe?g|png|heic|webp)$/i.exec(uri.split('?')[0] ?? '');
  return match?.[1]?.toLowerCase() ?? 'jpg';
};

/** Copie la photo dans Documents/photos et renvoie son URI `file://` définitive. */
export async function persistPhoto(sourceUri: string): Promise<string> {
  if (!(await RNFS.exists(PHOTOS_DIR))) {
    await RNFS.mkdir(PHOTOS_DIR);
  }
  const destination = `${PHOTOS_DIR}/${createId('photo')}.${extensionOf(
    sourceUri,
  )}`;
  await RNFS.copyFile(toFilePath(sourceUri), destination);
  return `file://${destination}`;
}

/** Supprime une photo copiée par l'app (ignore les images du catalogue). */
export async function deletePhoto(uri: string): Promise<void> {
  if (!uri.startsWith('file://')) {
    return;
  }
  const path = toFilePath(uri);
  if (path.startsWith(PHOTOS_DIR) && (await RNFS.exists(path))) {
    await RNFS.unlink(path);
  }
}

/** Indique si l'URI désigne une photo déjà enregistrée dans le dossier de l'app. */
export const isPersistedPhoto = (uri: string): boolean =>
  toFilePath(uri).startsWith(PHOTOS_DIR);
