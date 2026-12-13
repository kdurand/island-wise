import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import ProgressBar from './ProgressBar';
import { COLORS, SPACING, RADIUS } from '../constants/theme';

export default function ActivityShortcutCard({
  icon,
  title,
  description,
  actionLabel,
  progress = null,
  onPress,
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={
        `${title}. ${description}. ${actionLabel}`
      }
      style={({ pressed }) => [
        styles.container,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          <Ionicons
            name={icon}
            size={26}
            color={COLORS.primary}
          />
        </View>

        <View style={styles.content}>
          <Text style={styles.title}>
            {title}
          </Text>

          <Text style={styles.description}>
            {description}
          </Text>
        </View>

        <Ionicons
          name="chevron-forward-outline"
          size={22}
          color={COLORS.primary}
        />
      </View>

      {progress !== null && (
        <ProgressBar
          progress={progress}
          height={6}
          accessibilityLabel={`${title} progress`}
        />
      )}

      <Text style={styles.actionLabel}>
        {actionLabel}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    gap: SPACING.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.secondary,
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
  actionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  pressed: {
    opacity: 0.75,
  },
});