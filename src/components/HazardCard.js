import { View, Text, Pressable, StyleSheet } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS } from '../constants/theme';

export default function HazardCard({ hazard, onPress }) {
  const available = hazard.module_count > 0;

  return (
    <Pressable
      disabled={!available}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ disabled: !available }}
      style={({ pressed }) => [
        styles.card,
        pressed && styles.pressed,
      ]}
    >
      <View
        style={[
          styles.iconContainer,
          !available && styles.unavailableIcon,
        ]}
      >
        <Ionicons
          name={hazard.icon || 'warning-outline'}
          size={28}
          color={
            available
              ? COLORS.primary
              : COLORS.textSecondary
          }
        />
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>{hazard.name}</Text>

        <Text style={styles.description}>
          {hazard.description}
        </Text>

        <Text
          style={[
            styles.status,
            !available && styles.unavailableStatus,
          ]}
        >
          {available
            ? `${hazard.module_count} learning ${
                hazard.module_count === 1
                  ? 'module'
                  : 'modules'
              }`
            : 'Coming soon'}
        </Text>
      </View>

      {available && (
        <Ionicons
          name="chevron-forward"
          size={20}
          color={COLORS.primary}
        />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: SPACING.md,
  },
  pressed: {
    opacity: 0.75,
  },
  iconContainer: {
    width: 52,
    height: 52,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  unavailableIcon: {
    backgroundColor: COLORS.background,
  },
  content: {
    flex: 1,
    gap: SPACING.xs,
  },
  title: {
    fontSize: 17,
    fontWeight: '600',
    color: COLORS.text,
  },
  description: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 19,
  },
  status: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
  },
  unavailableStatus: {
    color: COLORS.textSecondary,
  },
});