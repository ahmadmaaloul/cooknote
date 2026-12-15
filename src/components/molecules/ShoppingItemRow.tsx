import React, { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/atoms';
import { useTheme } from '@/theme';
import { formatQuantity } from '@/utils/scaleQuantity';

export interface ShoppingItemRowProps {
  name: string;
  quantity: number;
  unit: string;
  checked: boolean;
  detail?: string;
  onToggle: () => void;
}

/** Molécule ligne de liste de courses cochable. */
function ShoppingItemRowComponent({
  name,
  quantity,
  unit,
  checked,
  detail,
  onToggle,
}: ShoppingItemRowProps) {
  const { theme } = useTheme();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={`${name}, ${formatQuantity(quantity)} ${unit}`}
      onPress={onToggle}
      style={({ pressed }) => [
        styles.row,
        { borderBottomColor: theme.colors.border, opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <View
        style={[
          styles.box,
          {
            borderColor: checked ? theme.colors.success : theme.colors.border,
            backgroundColor: checked ? theme.colors.success : 'transparent',
          },
        ]}
      >
        {checked ? <AppText style={styles.tick}>✓</AppText> : null}
      </View>
      <View style={styles.texts}>
        <AppText
          style={
            checked
              ? [styles.done, { color: theme.colors.textMuted }]
              : undefined
          }
        >
          {name}
        </AppText>
        {detail ? (
          <AppText variant="caption" tone="muted" numberOfLines={1}>
            {detail}
          </AppText>
        ) : null}
      </View>
      <AppText variant="label" tone={checked ? 'muted' : 'primary'}>
        {formatQuantity(quantity)} {unit}
      </AppText>
    </Pressable>
  );
}

export const ShoppingItemRow = memo(ShoppingItemRowComponent);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
  box: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tick: { color: '#FFFFFF', fontWeight: '800', fontSize: 14, lineHeight: 18 },
  texts: { flex: 1 },
  done: { textDecorationLine: 'line-through' },
});
