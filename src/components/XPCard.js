import { View, Text, StyleSheet } from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { COLORS, SPACING, RADIUS } from '../constants/theme';

export default function XPCard({
  totalXP = 0,
}) {
  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <Ionicons
          name="flash"
          size={32}
          color={COLORS.accent}
        />
      </View>

      <Text style={styles.value}>
        {totalXP} XP
      </Text>

      <Text style={styles.label}>
        Total experience earned
      </Text>

      <Text style={styles.description}>
        Earn experience points by completing
        learning modules and preparedness missions.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    gap: SPACING.sm,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: {
    fontSize: 40,
    fontWeight: 'bold',
    color: COLORS.surface,
    textAlign: 'center',
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.surface,
    textAlign: 'center',
  },
  description: {
    fontSize: 14,
    lineHeight: 21,
    color: COLORS.surface,
    opacity: 0.9,
    textAlign: 'center',
  },
});