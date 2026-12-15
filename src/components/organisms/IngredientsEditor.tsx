import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Button, IconButton, Input } from '@/components/atoms';
import { useTheme } from '@/theme';
import type { IngredientDraft } from '@/utils/validators';

export interface IngredientsEditorProps {
  rows: IngredientDraft[];
  onChangeRow: (
    key: string,
    patch: Partial<Omit<IngredientDraft, 'key'>>,
  ) => void;
  onAdd: () => void;
  onRemove: (key: string) => void;
  error?: string;
  rowErrors?: Record<string, string>;
}

/** Organisme : liste dynamique d'ingrédients (ajouter / supprimer une ligne). */
export function IngredientsEditor({
  rows,
  onChangeRow,
  onAdd,
  onRemove,
  error,
  rowErrors = {},
}: IngredientsEditorProps) {
  const { theme } = useTheme();
  return (
    <View style={styles.container}>
      <AppText variant="subheading">Ingrédients</AppText>
      {error ? (
        <AppText variant="caption" tone="danger">
          {error}
        </AppText>
      ) : null}
      {rows.map((row, index) => (
        <View
          key={row.key}
          style={[styles.row, { borderColor: theme.colors.border }]}
        >
          <View style={styles.inputs}>
            <Input
              value={row.name}
              onChangeText={name => onChangeRow(row.key, { name })}
              placeholder={`Ingrédient ${index + 1}`}
              accessibilityLabel={`Nom de l'ingrédient ${index + 1}`}
              hasError={Boolean(rowErrors[row.key])}
              style={styles.name}
            />
            <View style={styles.qtyRow}>
              <Input
                value={row.quantity}
                onChangeText={quantity => onChangeRow(row.key, { quantity })}
                placeholder="Qté"
                keyboardType="decimal-pad"
                accessibilityLabel={`Quantité de l'ingrédient ${index + 1}`}
                hasError={Boolean(rowErrors[row.key])}
                style={styles.qty}
              />
              <Input
                value={row.unit}
                onChangeText={unit => onChangeRow(row.key, { unit })}
                placeholder="Unité (g, ml…)"
                autoCapitalize="none"
                accessibilityLabel={`Unité de l'ingrédient ${index + 1}`}
                style={styles.unit}
              />
            </View>
            {rowErrors[row.key] ? (
              <AppText variant="caption" tone="danger">
                {rowErrors[row.key]}
              </AppText>
            ) : null}
          </View>
          <IconButton
            icon="🗑️"
            size={18}
            accessibilityLabel={`Supprimer l'ingrédient ${index + 1}`}
            onPress={() => onRemove(row.key)}
          />
        </View>
      ))}
      <Button
        title="Ajouter un ingrédient"
        icon="➕"
        variant="ghost"
        compact
        onPress={onAdd}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 16, gap: 8 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 12,
    padding: 8,
  },
  inputs: { flex: 1, gap: 6 },
  name: {},
  qtyRow: { flexDirection: 'row', gap: 6 },
  qty: { flex: 1 },
  unit: { flex: 1.4 },
});
