import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import ProgressBar from './ProgressBar';
import { COLORS, SPACING } from '../constants/theme';

export default function DashboardProgressRow({
  icon,
  label,
  completed,
  total,
}) {
  const progress = total > 0
    ? completed / total
    : 0;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Ionicons
          name={icon}
          size={22}
          color={COLORS.primary}
        />

        <Text style={styles.label}>
          {label}
        </Text>

        <Text style={styles.value}>
          {completed} / {total}
        </Text>
      </View>

      <ProgressBar
        progress={progress}
        accessibilityLabel={`${label} completion`}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: SPACING.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  label: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.text,
  },
  value: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
});