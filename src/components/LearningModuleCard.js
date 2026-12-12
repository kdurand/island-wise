import { View, Text, Pressable, StyleSheet } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS } from '../constants/theme';

export default function LearningModuleCard({
  module,
  onPress,
}) {
  const completed = module.completed === 1;
  const started = module.started_at !== null;

  const status = completed
    ? 'Completed'
    : started
      ? 'In progress'
      : 'Not started';

  const actionLabel = completed
    ? 'Review module'
    : started
      ? 'Continue learning'
      : 'Start learning';

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>{module.title}</Text>

        {completed && (
          <Ionicons
            name="checkmark-circle"
            size={24}
            color={COLORS.success}
          />
        )}
      </View>

      <Text style={styles.description}>
        {module.description}
      </Text>

      <View style={styles.metadata}>
        <View style={styles.xpContainer}>
          <Ionicons
            name="flash"
            size={18}
            color={COLORS.warning}
          />

          <Text style={styles.xpText}>
            {module.xp_reward} XP
          </Text>
        </View>

        <Text
          style={[
            styles.status,
            completed && styles.completedStatus,
          ]}
        >
          {status}
        </Text>
      </View>

      {module.attempt_count > 0 && (
        <Text style={styles.score}>
          Best quiz score: {Math.round(module.best_score)}%
        </Text>
      )}

      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.button,
          pressed && styles.pressed,
        ]}
      >
        <Text style={styles.buttonText}>
          {actionLabel}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: SPACING.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  title: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
  },
  description: {
    fontSize: 14,
    lineHeight: 21,
    color: COLORS.textSecondary,
  },
  metadata: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  xpContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  xpText: {
    fontWeight: '600',
    color: COLORS.warning,
  },
  status: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  completedStatus: {
    color: COLORS.success,
    fontWeight: '600',
  },
  score: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  button: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
  },
  buttonText: {
    color: COLORS.surface,
    fontSize: 15,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.75,
  },
});