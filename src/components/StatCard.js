import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { COLORS, SPACING, RADIUS } from '../constants/theme';

export default function StatCard({
  icon,
  value,
  label,
  color = COLORS.primary,
}) {
  return (
    <View
      style={styles.container}
      accessible
      accessibilityLabel={`${label}: ${value}`}
    >
      <Ionicons
        name={icon}
        size={26}
        color={color}
      />

      <Text style={styles.value}>
        {value}
      </Text>

      <Text style={styles.label}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    gap: SPACING.sm,
    minHeight: 116,
  },
  value: {
    fontSize: 26,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  label: {
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.textSecondary,
  },
});