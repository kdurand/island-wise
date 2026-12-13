import { View, Text, StyleSheet } from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { COLORS, SPACING, RADIUS } from '../constants/theme';

export default function AchievementFeedback({
  achievements = [],
}) {
  if (achievements.length === 0) {
    return null;
  }

  const multipleAchievements =
    achievements.length > 1;

  return (
    <View
      style={styles.container}
      accessibilityLiveRegion="polite"
    >
      <View style={styles.header}>
        <Ionicons
          name="trophy-outline"
          size={26}
          color={COLORS.warning}
        />

        <Text
          style={styles.heading}
          accessibilityRole="header"
        >
          {multipleAchievements
            ? 'Achievements unlocked!'
            : 'Achievement unlocked!'}
        </Text>
      </View>

      <Text style={styles.subtitle}>
        {multipleAchievements
          ? `You have unlocked ${achievements.length} achievements.`
          : 'You have reached a new milestone.'}
      </Text>

      {achievements.map((achievement, index) => (
        <View
          key={achievement.id}
          style={[
            styles.achievementRow,
            index > 0 && styles.rowDivider,
          ]}
        >
          <View style={styles.iconContainer}>
            <Ionicons
              name={
                achievement.icon ||
                'trophy-outline'
              }
              size={28}
              color={COLORS.warning}
            />
          </View>

          <View style={styles.achievementContent}>
            <Text style={styles.achievementTitle}>
              {achievement.title}
            </Text>

            <Text style={styles.achievementDescription}>
              {achievement.description}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.accent,
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  heading: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 21,
    color: COLORS.textSecondary,
  },
  achievementRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  rowDivider: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: SPACING.md,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FFF4DF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  achievementContent: {
    flex: 1,
    gap: SPACING.xs,
  },
  achievementTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  achievementDescription: {
    fontSize: 14,
    lineHeight: 21,
    color: COLORS.textSecondary,
  },
});