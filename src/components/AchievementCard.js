import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import ProgressBar from './ProgressBar';

import { ACHIEVEMENT_CRITERIA } from '../constants/gamification';
import { COLORS, SPACING, RADIUS } from '../constants/theme';

function formatCriteriaProgress(achievement) {
  const {
    criteria_type,
    currentValue,
    requiredValue,
  } = achievement;

  switch (criteria_type) {
    case ACHIEVEMENT_CRITERIA.MODULES_COMPLETED:
      return `${currentValue} / ${requiredValue} modules`;

    case ACHIEVEMENT_CRITERIA.BEST_QUIZ_SCORE:
      return `${Math.round(currentValue)}% / ${requiredValue}%`;

    case ACHIEVEMENT_CRITERIA.MISSIONS_COMPLETED:
      return `${currentValue} / ${requiredValue} missions`;

    case ACHIEVEMENT_CRITERIA.TOTAL_XP:
      return `${currentValue} / ${requiredValue} XP`;

    default:
      return `${currentValue} / ${requiredValue}`;
  }
}

export default function AchievementCard({
  achievement,
}) {
  const unlocked = achievement.unlocked === 1;

  const progress =
    achievement.progressPercentage / 100;

  return (
    <View
      style={[
        styles.container,
        unlocked && styles.unlockedContainer,
      ]}
    >
      <View style={styles.header}>
        <View
          style={[
            styles.iconContainer,
            unlocked && styles.unlockedIconContainer,
          ]}
        >
          <Ionicons
            name={
              achievement.icon ||
              'trophy-outline'
            }
            size={28}
            color={
              unlocked
                ? COLORS.warning
                : COLORS.textSecondary
            }
          />
        </View>

        <View style={styles.headerContent}>
          <Text style={styles.title}>
            {achievement.title}
          </Text>

          <Text style={styles.description}>
            {achievement.description}
          </Text>
        </View>

        <Ionicons
          name={
            unlocked
              ? 'checkmark-circle'
              : 'lock-closed-outline'
          }
          size={22}
          color={
            unlocked
              ? COLORS.success
              : COLORS.textSecondary
          }
        />
      </View>

      {unlocked ? (
        <View style={styles.statusRow}>
          <Ionicons
            name="checkmark-circle-outline"
            size={18}
            color={COLORS.success}
          />

          <Text style={styles.unlockedLabel}>
            Unlocked
          </Text>
        </View>
      ) : (
        <View style={styles.progressSection}>
          <View style={styles.progressHeader}>
            <Text style={styles.lockedLabel}>
              Locked
            </Text>

            <Text style={styles.progressLabel}>
              {formatCriteriaProgress(achievement)}
            </Text>
          </View>

          <ProgressBar
            progress={progress}
            height={6}
            accessibilityLabel={
              `${achievement.title} achievement progress`
            }
          />
        </View>
      )}
    </View>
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
  unlockedContainer: {
    borderColor: COLORS.accent,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unlockedIconContainer: {
    backgroundColor: '#FFF4DF',
  },
  headerContent: {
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
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  unlockedLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.success,
  },
  progressSection: {
    gap: SPACING.sm,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  lockedLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  progressLabel: {
    fontSize: 13,
    color: COLORS.textSecondary,
    flexShrink: 1,
  },
});