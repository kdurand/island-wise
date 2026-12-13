import { useState, useCallback, useRef } from 'react';
import { View, Text, ScrollView, Alert, StyleSheet } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import ScreenState from '../../components/ScreenState';
import ProgressBar from '../../components/ProgressBar';
import MissionTaskCard from '../../components/MissionTaskCard';
import RewardFeedback from '../../components/RewardFeedback';
import AchievementFeedback from '../../components/AchievementFeedback';

import { getMissionById, getMissionTasks } from '../../repositories/missionRepository';

import { updateMissionTask } from '../../services/missionService';

import {
  COLORS,
  SPACING,
  RADIUS,
} from '../../constants/theme';

export default function MissionDetailsScreen({
  route,
}) {
  const { missionId } = route.params;

  const db = useSQLiteContext();
  const insets = useSafeAreaInsets();

  const updateLock = useRef(false);
  const scrollRef = useRef(null);

  const [mission, setMission] = useState(null);
  const [tasks, setTasks] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  const [reward, setReward] = useState(null);
  const [newlyUnlockedAchievements, setNewlyUnlockedAchievements] = useState([]);

  const [updatingTaskId, setUpdatingTaskId] =
    useState(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function loadMission() {
        setLoading(true);
        setError(null);
        setReward(null);
        setNewlyUnlockedAchievements([]);

        try {
          const missionData = await getMissionById(
            db,
            missionId
          );

          if (!missionData) {
            throw new Error('Mission not found');
          }

          const taskData = await getMissionTasks(
            db,
            missionId
          );

          if (active) {
            setMission(missionData);
            setTasks(taskData);
          }
        } catch (err) {
          console.error(
            'Failed to load mission:',
            err
          );

          if (active) {
            setError(
              'Unable to load preparedness mission.'
            );
          }
        } finally {
          if (active) {
            setLoading(false);
          }
        }
      }

      loadMission();

      return () => {
        active = false;
      };
    }, [db, missionId, retryCount])
  );

  async function handleToggleTask(task) {
    if (updateLock.current) {
      return;
    }

    updateLock.current = true;
    setUpdatingTaskId(task.id);

    try {
      const completed = task.completed !== 1;

      const result = await updateMissionTask(
        db,
        missionId,
        task.id,
        completed
      );

      setMission(result.mission);
      setTasks(result.tasks);

      setReward(result.reward);

      setNewlyUnlockedAchievements(
        result.newlyUnlockedAchievements
      );

      if (result.newlyCompleted || result.reward?.awarded || result.newlyUnlockedAchievements.length > 0) {
        scrollRef.current?.scrollTo({
          y: 0,
          animated: true
        });
      }
    } catch (err) {
      console.error(
        'Failed to update mission task:',
        err
      );

      Alert.alert(
        'Unable to save progress',
        'Your task could not be updated. Please try again.'
      );
    } finally {
      updateLock.current = false;
      setUpdatingTaskId(null);
    }
  }

  if (loading) {
    return <ScreenState loading />;
  }

  if (error || !mission) {
    return (
      <ScreenState
        message={
          error || 'Mission unavailable.'
        }
        onRetry={() =>
          setRetryCount(previous => previous + 1)
        }
      />
    );
  }

  const completed = mission.completed === 1;
  const rewarded = mission.rewarded === 1;

  const progress = mission.total_tasks > 0
    ? mission.completed_tasks / mission.total_tasks
    : 0;

  const progressPercentage = Math.round(
    progress * 100
  );

  const updating = updatingTaskId !== null;

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollRef}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.summaryCard}>
          <Ionicons
            name="clipboard-outline"
            size={40}
            color={COLORS.primary}
          />

          <Text style={styles.missionTitle}>
            {mission.title}
          </Text>

          <Text style={styles.hazardName}>
            {mission.hazard_name}
          </Text>

          <Text style={styles.description}>
            {mission.description}
          </Text>

          <View style={styles.rewardRow}>
            <Ionicons
              name={
                rewarded
                  ? 'checkmark-circle'
                  : 'flash'
              }
              size={22}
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
              <Text style={styles.progressLabel}>
                {mission.completed_tasks} of{' '}
                {mission.total_tasks} tasks
              </Text>

              <Text style={styles.progressValue}>
                {progressPercentage}%
              </Text>
            </View>

            <ProgressBar
              progress={progress}
              accessibilityLabel="Mission task completion"
            />
          </View>
        </View>

        {completed && (
          <>
            <View
              style={styles.completionCard}
              accessibilityLiveRegion="polite"
            >
              <Ionicons
                name="checkmark-circle"
                size={40}
                color={COLORS.success}
              />

              <Text style={styles.completionTitle}>
                Mission completed!
              </Text>

              <Text style={styles.completionDescription}>
                You have completed all the tasks in
                this preparedness mission.
              </Text>
            </View>

            <RewardFeedback reward={reward} />
            
            <AchievementFeedback achievements={newlyUnlockedAchievements}/>
          </>
        )}

        <View style={styles.instructions}>
          <Text
            style={styles.sectionTitle}
            accessibilityRole="header"
          >
            Preparedness checklist
          </Text>

          <Text style={styles.instructionsText}>
            Mark each task after completing it in
            real life. You can return to this
            checklist at any time to update your
            progress.
          </Text>
        </View>

        {tasks.length === 0 ? (
          <Text style={styles.emptyText}>
            No tasks are currently available for
            this mission.
          </Text>
        ) : (
          tasks.map(task => (
            <MissionTaskCard
              key={task.id}
              task={task}
              disabled={updating}
              loading={updatingTaskId === task.id}
              onPress={() => handleToggleTask(task)}
            />
          ))
        )}

        <View style={styles.noticeCard}>
          <Ionicons
            name="information-circle-outline"
            size={24}
            color={COLORS.primary}
          />

          <Text style={styles.noticeText}>
            Completing this checklist helps you
            track preparedness activities but does
            not guarantee that your household is
            fully prepared for a disaster.
          </Text>
        </View>
      </ScrollView>

      <View
        style={[
          styles.footer,
          {
            paddingBottom: Math.max(
              insets.bottom,
              SPACING.md
            ),
          },
        ]}
        accessibilityLiveRegion="polite"
      >
        <Ionicons
          name={
            updating
              ? 'sync-outline'
              : 'checkmark-circle-outline'
          }
          size={20}
          color={COLORS.primary}
        />

        <Text style={styles.footerText}>
          {updating
            ? 'Saving progress...'
            : 'Progress is saved automatically'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.md,
    gap: SPACING.md,
  },
  summaryCard: {
    backgroundColor: COLORS.secondary,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    gap: SPACING.sm,
  },
  missionTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  hazardName: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.primary,
  },
  description: {
    fontSize: 15,
    lineHeight: 23,
    color: COLORS.text,
  },
  rewardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginTop: SPACING.sm,
  },
  rewardText: {
    fontSize: 15,
    fontWeight: '600',
  },
  progressSection: {
    gap: SPACING.sm,
    marginTop: SPACING.md,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  progressLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.primary,
  },
  progressValue: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.primary,
  },
  completionCard: {
    backgroundColor: COLORS.secondary,
    borderWidth: 1,
    borderColor: COLORS.success,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    gap: SPACING.sm,
  },
  completionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.success,
    textAlign: 'center',
  },
  completionDescription: {
    fontSize: 15,
    lineHeight: 23,
    color: COLORS.text,
    textAlign: 'center',
  },
  instructions: {
    gap: SPACING.sm,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.text,
  },
  instructionsText: {
    fontSize: 15,
    lineHeight: 23,
    color: COLORS.textSecondary,
  },
  emptyText: {
    fontSize: 15,
    color: COLORS.textSecondary,
    textAlign: 'center',
    padding: SPACING.md,
  },
  noticeCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  noticeText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 20,
    color: COLORS.textSecondary,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  footerText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    flexShrink: 1,
  },
});