import { useState, useCallback } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';

import ScreenState from '../../components/ScreenState';
import DashboardProgressRow from '../../components/DashboardProgressRow';
import ActivityShortcutCard from '../../components/ActivityShortcutCard';

import { getProgressSummary } from '../../repositories/progressRepository';
import { getContinueLearningModule } from '../../repositories/learningRepository';
import { getNextMission } from '../../repositories/missionRepository';
import { COLORS, SPACING, RADIUS } from '../../constants/theme';

export default function HomeScreen({
  navigation,
}) {
  const db = useSQLiteContext();

  const [summary, setSummary] = useState(null);

  const [
    continueModule,
    setContinueModule,
  ] = useState(null);

  const [nextMission, setNextMission] =
    useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function loadDashboard() {
        setLoading(true);
        setError(null);

        try {
          const progressData =
            await getProgressSummary(db);

          const moduleData =
            await getContinueLearningModule(db);

          const missionData =
            await getNextMission(db);

          if (active) {
            setSummary(progressData);
            setContinueModule(moduleData);
            setNextMission(missionData);
          }
        } catch (err) {
          console.error(
            'Failed to load dashboard:',
            err
          );

          if (active) {
            setError(
              'Unable to load your dashboard.'
            );
          }
        } finally {
          if (active) {
            setLoading(false);
          }
        }
      }

      loadDashboard();

      return () => {
        active = false;
      };
    }, [db, retryCount])
  );

  function handleLearningShortcut() {
    if (continueModule) {
      navigation.navigate('ModuleDetails', {
        moduleId: continueModule.id,
        moduleTitle: continueModule.title,
      });

      return;
    }

    navigation.navigate('Learn');
  }

  function handleMissionShortcut() {
    if (nextMission) {
      navigation.navigate('MissionDetails', {
        missionId: nextMission.id,
        missionTitle: nextMission.title,
      });

      return;
    }

    navigation.navigate('Prepare');
  }

  if (loading || error || !summary) {
    return (
      <View style={styles.container}>
        <View style={styles.unavailableContent}>
          <ScreenState
            loading={loading}
            message={
              error || 'Dashboard unavailable.'
            }
            onRetry={() =>
              setRetryCount(previous => previous + 1)
            }
          />
        </View>

        <View style={styles.fallbackShortcut}>
          <ActivityShortcutCard
            icon="information-circle-outline"
            title="Emergency resources"
            description="Access emergency information and safety guidance."
            actionLabel="View information"
            onPress={() =>
              navigation.navigate('Information')
            }
          />
        </View>
      </View>
    );
  }

  const missionStarted =
    nextMission &&
    nextMission.completed_tasks > 0;

  const missionProgress =
    nextMission && nextMission.total_tasks > 0
      ? nextMission.completed_tasks /
        nextMission.total_tasks
      : null;

  const allMissionsCompleted =
    summary.total_missions > 0 &&
    summary.missions_completed ===
      summary.total_missions;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <View style={styles.welcomeCard}>
        <Ionicons
          name="shield-checkmark-outline"
          size={40}
          color={COLORS.surface}
        />

        <Text style={styles.appTitle}>
          IslandWise
        </Text>

        <Text style={styles.tagline}>
          Learn. Prepare. Protect.
        </Text>

        <Text style={styles.welcomeDescription}>
          Build your knowledge and take practical
          steps towards disaster preparedness.
        </Text>

        <View style={styles.welcomeDivider} />

        <View style={styles.rewardSummary}>
          <View style={styles.rewardItem}>
            <Ionicons
              name="flash"
              size={26}
              color={COLORS.accent}
            />

            <View style={styles.rewardContent}>
              <Text style={styles.rewardValue}>
                {summary.total_xp} XP
              </Text>

              <Text style={styles.rewardLabel}>
                Experience earned
              </Text>
            </View>
          </View>

          <View style={styles.rewardItem}>
            <Ionicons
              name="trophy-outline"
              size={26}
              color={COLORS.accent}
            />

            <View style={styles.rewardContent}>
              <Text style={styles.rewardValue}>
                {summary.achievements_unlocked} /{' '}
                {summary.total_achievements}
              </Text>

              <Text style={styles.rewardLabel}>
                Achievements
              </Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text
            style={styles.sectionTitle}
            accessibilityRole="header"
          >
            Your progress
          </Text>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="View detailed progress"
            hitSlop={8}
            onPress={() =>
              navigation.navigate('Progress')
            }
          >
            <Text style={styles.sectionAction}>
              View progress
            </Text>
          </Pressable>
        </View>

        <View style={styles.progressCard}>
          <DashboardProgressRow
            icon="book-outline"
            label="Learning modules"
            completed={summary.modules_completed}
            total={summary.total_modules}
          />

          <View style={styles.divider} />

          <DashboardProgressRow
            icon="shield-checkmark-outline"
            label="Preparedness missions"
            completed={summary.missions_completed}
            total={summary.total_missions}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text
          style={styles.sectionTitle}
          accessibilityRole="header"
        >
          Your next steps
        </Text>

        <ActivityShortcutCard
          icon="book-outline"
          title={
            continueModule
              ? continueModule.title
              : 'Explore learning'
          }
          description={
            continueModule
              ? continueModule.description
              : 'Discover and review disaster preparedness topics.'
          }
          actionLabel={
            continueModule
              ? 'Continue learning'
              : 'View learning modules'
          }
          onPress={handleLearningShortcut}
        />

        <ActivityShortcutCard
          icon="clipboard-outline"
          title={
            nextMission
              ? nextMission.title
              : allMissionsCompleted
                ? 'Review your missions'
                : 'Explore preparedness'
          }
          description={
            nextMission
              ? `${nextMission.completed_tasks} of ${nextMission.total_tasks} tasks completed`
              : allMissionsCompleted
                ? 'Review and maintain your preparedness activities.'
                : 'Take practical steps to prepare your household.'
          }
          actionLabel={
            nextMission
              ? missionStarted
                ? 'Continue mission'
                : 'Start mission'
              : 'View preparedness missions'
          }
          progress={missionProgress}
          onPress={handleMissionShortcut}
        />
      </View>

      <View style={styles.section}>
        <Text
          style={styles.sectionTitle}
          accessibilityRole="header"
        >
          Emergency information
        </Text>

        <ActivityShortcutCard
          icon="information-circle-outline"
          title="Emergency resources"
          description="Access emergency contacts, safety guidance and alert information."
          actionLabel="View information"
          onPress={() =>
            navigation.navigate('Information')
          }
        />
      </View>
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
  unavailableContent: {
    flex: 1,
  },
  fallbackShortcut: {
    padding: SPACING.md,
  },
  welcomeCard: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    gap: SPACING.sm,
  },
  appTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.surface,
  },
  tagline: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.surface,
  },
  welcomeDescription: {
    fontSize: 14,
    lineHeight: 22,
    color: COLORS.surface,
    opacity: 0.9,
  },
  welcomeDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    marginVertical: SPACING.sm,
  },
  rewardSummary: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  rewardItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  rewardContent: {
    flex: 1,
    gap: SPACING.xs,
  },
  rewardValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.surface,
  },
  rewardLabel: {
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.surface,
    opacity: 0.9,
  },
  section: {
    gap: SPACING.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.text,
  },
  sectionAction: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  progressCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    gap: SPACING.md,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
  },
});