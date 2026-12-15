import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, IconButton } from '@/components/atoms';
import { useTheme } from '@/theme';

export interface HeaderAction {
  icon: string;
  accessibilityLabel: string;
  onPress: () => void;
}

export interface HeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  actions?: readonly HeaderAction[];
}

/** Organisme en-tête : titre, sous-titre, bouton retour et actions. */
export function Header({ title, subtitle, onBack, actions = [] }: HeaderProps) {
  const { theme } = useTheme();
  return (
    <View
      style={[
        styles.header,
        {
          borderBottomColor: theme.colors.border,
          backgroundColor: theme.colors.background,
        },
      ]}
    >
      {onBack ? (
        <IconButton icon="←" accessibilityLabel="Retour" onPress={onBack} />
      ) : null}
      <View style={styles.titles}>
        <AppText variant="heading" numberOfLines={1}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="caption" tone="muted" numberOfLines={1}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {actions.map(action => (
        <IconButton
          key={action.accessibilityLabel}
          icon={action.icon}
          accessibilityLabel={action.accessibilityLabel}
          onPress={action.onPress}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  titles: { flex: 1, marginHorizontal: 4 },
});
