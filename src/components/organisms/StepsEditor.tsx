import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Button, IconButton, Input } from '@/components/atoms';
import type { StepDraft } from '@/utils/validators';

export interface StepsEditorProps {
  steps: StepDraft[];
  onChangeStep: (key: string, text: string) => void;
  onAdd: () => void;
  onRemove: (key: string) => void;
  error?: string;
}

/** Organisme : liste dynamique d'étapes (ajouter / supprimer une ligne). */
export function StepsEditor({
  steps,
  onChangeStep,
  onAdd,
  onRemove,
  error,
}: StepsEditorProps) {
  return (
    <View style={styles.container}>
      <AppText variant="subheading">Étapes</AppText>
      {error ? (
        <AppText variant="caption" tone="danger">
          {error}
        </AppText>
      ) : null}
      {steps.map((step, index) => (
        <View key={step.key} style={styles.row}>
          <AppText variant="label" tone="primary" style={styles.number}>
            {index + 1}.
          </AppText>
          <Input
            value={step.text}
            onChangeText={text => onChangeStep(step.key, text)}
            placeholder="Décrivez l'étape…"
            accessibilityLabel={`Étape ${index + 1}`}
            multiline
            style={styles.input}
          />
          <IconButton
            icon="🗑️"
            size={18}
            accessibilityLabel={`Supprimer l'étape ${index + 1}`}
            onPress={() => onRemove(step.key)}
          />
        </View>
      ))}
      <Button
        title="Ajouter une étape"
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
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 6 },
  number: { marginTop: 14, width: 22 },
  input: { flex: 1, minHeight: 64 },
});
