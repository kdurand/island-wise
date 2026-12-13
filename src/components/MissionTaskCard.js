import { View, Text, Pressable, ActivityIndicator, StyleSheet } from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { COLORS, SPACING, RADIUS } from '../constants/theme';

export default function MissionTaskCard({
  task,
  onPress,
  disabled = false,
  loading = false,
}) {
  const completed = task.completed === 1;
  const unavailable = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={unavailable}
      accessibilityRole="checkbox"
      accessibilityLabel={
        task.description
          ? `${task.title}. ${task.description}`
          : task.title
      }
      accessibilityState={{
        checked: completed,
        disabled: unavailable,
        busy: loading,
      }}
      style={({ pressed }) => [
        styles.container,
        completed && styles.completedContainer,
        pressed && styles.pressed,
        unavailable && styles.disabled,
      ]}
    >
      <View style={styles.checkboxContainer}>
        {loading ? (
          <ActivityIndicator
            size="small"
            color={COLORS.primary}
          />
        ) : (
          <Ionicons
            name={
              completed
                ? 'checkbox'
                : 'square-outline'
            }
            size={28}
            color={
              completed
                ? COLORS.primary
                : COLORS.textSecondary
            }
          />
        )}
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>
          {task.title}
        </Text>

        {!!task.description && (
          <Text style={styles.description}>
            {task.description}
          </Text>
        )}

        {completed && (
          <Text style={styles.completedLabel}>
            Completed
          </Text>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    gap: SPACING.md,
    minHeight: 64,
  },
  completedContainer: {
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.primary,
  },
  checkboxContainer: {
    width: 32,
    minHeight: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    gap: SPACING.xs,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  description: {
    fontSize: 14,
    lineHeight: 21,
    color: COLORS.textSecondary,
  },
  completedLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.success,
  },
  pressed: {
    opacity: 0.75,
  },
  disabled: {
    opacity: 0.7,
  },
});