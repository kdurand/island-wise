import {
  View,
  Text,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import PrimaryButton from './PrimaryButton';
import ProgressBar from './ProgressBar';

import {
  COLORS,
  SPACING,
  RADIUS,
} from '../constants/theme';

export default function MissionCard({
  mission,
  onPress,
}) {
  const completed = mission.completed === 1;
  const rewarded = mission.rewarded === 1;
  const available = mission.total_tasks > 0;

  const started = mission.completed_tasks > 0;

  const progress = available
    ? mission.completed_tasks / mission.total_tasks
    : 0;

  const status = !available
    ? 'Coming soon'
    : completed
      ? 'Completed'
      : started
        ? 'In progress'
        : 'Not started';

  const buttonTitle = !available
    ? 'Unavailable'
    : completed
      ? 'Review mission'
      : started
        ? 'Continue mission'
        : 'Start mission';

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          <Ionicons
            name="clipboard-outline"
            size={28}
            color={COLORS.primary}
          />
        </View>

        <View style={styles.headerContent}>
          <Text style={styles.title}>
            {mission.title}
          </Text>

          <Text style={styles.hazard}>
            {mission.hazard_name}
          </Text>
        </View>

        {completed && (
          <Ionicons
            name="checkmark-circle"
            size={26}
            color={COLORS.success}
          />
        )}
      </View>

      <Text style={styles.description}>
        {mission.description}
      </Text>

      <View style={styles.rewardRow}>
        <Ionicons
          name={rewarded ? 'checkmark-circle' : 'flash'}
          size={20}
          color={
            rewarded
              ? COLORS.success
              : COLORS.warning
          }
        />

        <Text
          style={[
            styles.rewardText,
            {
              color: rewarded
                ? COLORS.success
                : COLORS.warning,
            },
          ]}
        >
          {mission.xp_reward} XP{' '}
          {rewarded ? 'earned' : 'reward'}
        </Text>
      </View>

      <View style={styles.progressSection}>
        <View style={styles.progressHeader}>
          <Text
            style={[
              styles.status,
              completed && styles.completedStatus,
              started &&
                !completed &&
                styles.startedStatus,
            ]}
          >
            {status}
          </Text>

          <Text style={styles.taskCount}>
            {mission.completed_tasks} /{' '}
            {mission.total_tasks} tasks
          </Text>
        </View>

        <ProgressBar
          progress={progress}
          accessibilityLabel={
            `${mission.title} task completion`
          }
        />
      </View>

      <PrimaryButton
        title={buttonTitle}
        icon="arrow-forward-outline"
        disabled={!available}
        onPress={onPress}
      />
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
  headerContent: {
    flex: 1,
    gap: SPACING.xs,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
  },
  hazard: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  description: {
    fontSize: 15,
    lineHeight: 23,
    color: COLORS.textSecondary,
  },
  rewardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  rewardText: {
    fontSize: 14,
    fontWeight: '600',
  },
  progressSection: {
    gap: SPACING.sm,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  status: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  completedStatus: {
    color: COLORS.success,
  },
  startedStatus: {
    color: COLORS.primary,
  },
  taskCount: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
});