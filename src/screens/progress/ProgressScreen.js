import { useState, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';

import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';

import ScreenState from '../../components/ScreenState';
import ProgressBar from '../../components/ProgressBar';
import XPCard from '../../components/XPCard';
import StatCard from '../../components/StatCard';
import AchievementCard from '../../components/AchievementCard';

import { getProgressSummary } from '../../repositories/progressRepository';
import { getAchievementCollection } from '../../services/achievementService';
import { COLORS, SPACING, RADIUS } from '../../constants/theme';

import { evaluateAchievement } from '../../services/achievementService';

export default function ProgressScreen() {
  const db = useSQLiteContext();

  const [summary, setSummary] = useState(null);

  const [achievements, setAchievements] =
    useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function loadProgress() {
        setLoading(true);
        setError(null);

        try {
          const progressData =
            await getProgressSummary(db);

          const achievementData =
            await getAchievementCollection(
              db,
              progressData
            );

          if (active) {
            setSummary(progressData);
            setAchievements(achievementData);
          }
        } catch (err) {
          console.error(
            'Failed to load progress:',
            err
          );

          if (active) {
            setError(
              'Unable to load your progress.'
            );
          }
        } finally {
          if (active) {
            setLoading(false);
          }
        }
      }

      loadProgress();

      return () => {
        active = false;
      };
    }, [db, retryCount])
  );

  if (loading) {
    return <ScreenState loading />;
  }

  if (error || !summary) {
    return (
      <ScreenState
        message={
          error || 'Progress unavailable.'
        }
        onRetry={() =>
          setRetryCount(previous => previous + 1)
        }
      />
    );
  }

  const unlockedCount = achievements.filter(
    achievement => achievement.unlocked === 1
  ).length;

  const totalAchievements = achievements.length;

  const achievementProgress =
    totalAchievements > 0
      ? unlockedCount / totalAchievements
      : 0;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <View style={styles.headingSection}>
        <Text
          style={styles.heading}
          accessibilityRole="header"
        >
          Your progress
        </Text>

        <Text style={styles.subtitle}>
          Track your learning and preparedness
          journey.
        </Text>
      </View>

      <XPCard totalXP={summary.total_xp} />

      <View style={styles.statisticsSection}>
        <Text
          style={styles.sectionTitle}
          accessibilityRole="header"
        >
          Activity summary
        </Text>

        <View style={styles.statRow}>
          <StatCard
            icon="book-outline"
            value={
              `${summary.modules_completed} / ${summary.total_modules}`
            }
            label="Modules completed"
          />

          <StatCard
            icon="school-outline"
            value={
              `${Math.round(summary.best_quiz_score)}%`
            }
            label="Best quiz score"
          />
        </View>

        <View style={styles.statRow}>
          <StatCard
            icon="shield-checkmark-outline"
            value={
              `${summary.missions_completed} / ${summary.total_missions}`
            }
            label="Missions completed"
          />

          <StatCard
            icon="trophy-outline"
            value={
              `${unlockedCount} / ${totalAchievements}`
            }
            label="Achievements unlocked"
            color={COLORS.warning}
          />
        </View>
      </View>

      <View style={styles.achievementSection}>
        <Text
          style={styles.sectionTitle}
          accessibilityRole="header"
        >
          Achievements
        </Text>

        <View style={styles.achievementSummary}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressLabel}>
              {unlockedCount} of{' '}
              {totalAchievements} unlocked
            </Text>

            <Text style={styles.progressValue}>
              {Math.round(
                achievementProgress * 100
              )}%
            </Text>
          </View>

          <ProgressBar
            progress={achievementProgress}
            accessibilityLabel="Achievement collection completion"
          />
        </View>

        {achievements.length === 0 ? (
          <Text style={styles.emptyText}>
            No achievements are currently
            available.
          </Text>
        ) : (
          achievements.map(achievement => (
            <AchievementCard
              key={achievement.id}
              achievement={achievement}
            />
          ))
        )}
      </View>

      <Text style={styles.notice}>
        Your progress reflects activities
        recorded within IslandWise and does not
        represent a complete assessment of
        disaster readiness.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SPACING.md,
    paddingBottom: SPACING.lg,
    gap: SPACING.lg,
  },
  headingSection: {
    gap: SPACING.sm,
  },
  heading: {
    fontSize: 26,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 23,
    color: COLORS.textSecondary,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.text,
  },
  statisticsSection: {
    gap: SPACING.md,
  },
  statRow: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  achievementSection: {
    gap: SPACING.md,
  },
  achievementSummary: {
    backgroundColor: COLORS.secondary,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  progressLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.primary,
  },
  progressValue: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  emptyText: {
    fontSize: 15,
    color: COLORS.textSecondary,
    textAlign: 'center',
    padding: SPACING.md,
  },
  notice: {
    fontSize: 13,
    lineHeight: 20,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
});