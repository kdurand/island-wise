import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { REWARD_STATUS } from '../constants/gamification';
import { COLORS, SPACING, RADIUS } from '../constants/theme';

export default function RewardFeedback({
  reward,
}) {
  if (!reward) {
    return null;
  }

  const newlyAwarded =
    reward.status === REWARD_STATUS.AWARDED;

  const alreadyRewarded =
    reward.status === REWARD_STATUS.ALREADY_REWARDED;

  if (!newlyAwarded && !alreadyRewarded) {
    return null;
  }

  return (
    <View
      accessibilityLiveRegion="polite"
      style={[
        styles.container,
        newlyAwarded && styles.awardedContainer,
      ]}
    >
      <Ionicons
        name={
          newlyAwarded
            ? 'flash'
            : 'checkmark-circle-outline'
        }
        size={36}
        color={
          newlyAwarded
            ? COLORS.warning
            : COLORS.primary
        }
      />

      {newlyAwarded ? (
        <>
          <Text style={styles.xpValue}>
            +{reward.xpAwarded} XP
          </Text>

          <Text style={styles.title}>
            Reward earned!
          </Text>

          <Text style={styles.description}>
            Your experience points have been added
            to your progress.
          </Text>
        </>
      ) : (
        <>
          <Text style={styles.title}>
            Reward already earned
          </Text>

          <Text style={styles.description}>
            You have previously received the XP
            reward for this activity.
          </Text>
        </>
      )}

      <View style={styles.totalContainer}>
        <Text style={styles.totalLabel}>
          Total experience
        </Text>

        <Text style={styles.totalValue}>
          {reward.totalXP} XP
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    alignItems: 'center',
    gap: SPACING.sm,
  },
  awardedContainer: {
    backgroundColor: '#FFF4DF',
    borderColor: COLORS.accent,
  },
  xpValue: {
    fontSize: 36,
    fontWeight: 'bold',
    color: COLORS.warning,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    textAlign: 'center',
  },
  description: {
    fontSize: 14,
    lineHeight: 21,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  totalContainer: {
    width: '100%',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: SPACING.md,
    marginTop: SPACING.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  totalLabel: {
    flex: 1,
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  totalValue: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
});