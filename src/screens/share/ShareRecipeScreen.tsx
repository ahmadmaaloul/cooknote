import React, { useCallback } from 'react';
import { Share, StyleSheet, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { AppText, Button } from '@/components/atoms';
import { StateView } from '@/components/molecules';
import { AppLayout } from '@/components/templates';
import type { RootScreenProps } from '@/navigation/types';
import { selectRecipeDetail, useRecipesStore } from '@/store/useRecipesStore';
import { useTheme } from '@/theme';
import { buildRecipeQrValue } from '@/utils/qrCode';

type Props = RootScreenProps<'ShareRecipe'>;

/** Bonus : QR code `cooknote://recipe/{id}` pour partager une recette (scannable depuis le Carnet). */
export function ShareRecipeScreen({ route }: Props) {
  const { theme } = useTheme();
  const { recipeId } = route.params;
  const detail = useRecipesStore(selectRecipeDetail(recipeId));
  const qrValue = buildRecipeQrValue(recipeId);
  const title = detail?.recipe?.title ?? recipeId;

  const shareLink = useCallback(() => {
    Share.share({ message: `Ma recette CookNote « ${title} » : ${qrValue}` });
  }, [qrValue, title]);

  if (!detail?.recipe) {
    return (
      <AppLayout>
        <StateView type="empty" title="Recette introuvable" />
      </AppLayout>
    );
  }

  return (
    <AppLayout scroll>
      <View style={styles.center}>
        <AppText variant="heading" center>
          {title}
        </AppText>
        <AppText tone="muted" center style={styles.hint}>
          Scannez ce code depuis l'onglet Carnet → « Scanner un QR ».
        </AppText>
        <View
          style={[
            styles.qr,
            { backgroundColor: '#FFFFFF', borderRadius: theme.radius.lg },
          ]}
        >
          <QRCode
            value={qrValue}
            size={230}
            color="#2B211C"
            backgroundColor="#FFFFFF"
          />
        </View>
        <AppText variant="caption" tone="muted" selectable>
          {qrValue}
        </AppText>
        <Button
          title="Partager le lien"
          icon="📤"
          variant="secondary"
          onPress={shareLink}
          style={styles.button}
        />
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center' },
  hint: { marginTop: 6, marginBottom: 20 },
  qr: { padding: 18, marginBottom: 12 },
  button: { marginTop: 20, alignSelf: 'stretch' },
});
