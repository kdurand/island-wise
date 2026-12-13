import { useState, useCallback } from 'react';

import { View, Text, ScrollView, StyleSheet } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import ScreenState from '../../components/ScreenState';
import PrimaryButton from '../../components/PrimaryButton';
import SecondaryButton from '../../components/SecondaryButton';
import RewardFeedback from '../../components/RewardFeedback';
import AchievementFeedback from '../../components/AchievementFeedback';

import {
  getQuizAttemptById,
} from '../../repositories/quizRepository';

import {
  getModuleById,
} from '../../repositories/learningRepository';

import { COLORS, SPACING, RADIUS } from '../../constants/theme';

export default function QuizResultsScreen({
  route,
  navigation,
}) {
  const { attemptId, reward = null, newlyUnlockedAchievements = [] } = route.params;

  const db = useSQLiteContext();
  const insets = useSafeAreaInsets();

  const [attempt, setAttempt] = useState(null);
  const [module, setModule] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function loadResults() {
        setLoading(true);
        setError(null);

        try {
          const attemptData = await getQuizAttemptById(
            db,
            attemptId
          );

          if (!attemptData) {
            throw new Error('Quiz attempt not found');
          }

          const moduleData = await getModuleById(
            db,
            attemptData.module_id
          );

          /*=========TO REMOVE==========*/
          const achievements = await db.getAllAsync(
            `SELECT
              a.id,
              a.title,
              ua.unlocked_at
            FROM unlocked_achievements ua
            JOIN achievements a
              ON a.id = ua.achievement_id
            ORDER BY ua.unlocked_at, a.id`
          );

          console.log(
            'Unlocked achievements:',
            achievements
          );

          console.log(
            'Newly unlocked achievements:',
            newlyUnlockedAchievements.map(
              achievement => achievement.id
            )
          );
          /*=========TO REMOVE==========*/

          if (!moduleData) {
            throw new Error('Learning module not found');
          }

          if (active) {
            setAttempt(attemptData);
            setModule(moduleData);
          }
        } catch (err) {
          console.error('Failed to load results:', err);

          if (active) {
            setError('Unable to load assessment results.');
          }
        } finally {
          if (active) {
            setLoading(false);
          }
        }
      }

      loadResults();

      return () => {
        active = false;
      };
    }, [db, attemptId, retryCount])
  );

  function handleReturnToLearning() {
    navigation.goBack();
  }

  function handleRetakeQuiz() {
    navigation.replace('Quiz', {
      moduleId: module.id,
      moduleTitle: module.title,
    });
  }

  if (loading) {
    return <ScreenState loading />;
  }

  if (error || !attempt || !module) {
    return (
      <ScreenState
        message={error || 'Results unavailable.'}
        onRetry={() =>
          setRetryCount(previous => previous + 1)
        }
      />
    );
  }

  const passed = attempt.passed === 1;
  const completed = module.completed === 1;

  const incorrectAnswers =
    attempt.total_questions - attempt.correct_answers;

  const resultColor = passed
    ? COLORS.success
    : COLORS.warning;

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        <View
          style={[
            styles.resultCard,
            passed
              ? styles.passedCard
              : styles.retryCard,
          ]}
        >
          <Ionicons
            name={
              passed
                ? 'checkmark-circle'
                : 'book-outline'
            }
            size={56}
            color={resultColor}
          />

          <Text style={styles.resultTitle}>
            {passed
              ? 'Well done!'
              : 'Keep learning!'}
          </Text>

          <Text
            style={[
              styles.score,
              { color: resultColor },
            ]}
          >
            {Math.round(attempt.score_percentage)}%
          </Text>

          <Text style={styles.resultStatus}>
            {passed
              ? 'Assessment passed'
              : 'Passing score not reached'}
          </Text>

          <Text style={styles.moduleTitle}>
            {module.title}
          </Text>
        </View>

        <RewardFeedback reward={reward} />

        <AchievementFeedback achievements={newlyUnlockedAchievements}/>

        <View style={styles.answerSummary}>
          <View style={styles.statCard}>
            <Ionicons
              name="checkmark-circle-outline"
              size={26}
              color={COLORS.success}
            />

            <Text
              style={[
                styles.statValue,
                { color: COLORS.success },
              ]}
            >
              {attempt.correct_answers}
            </Text>

            <Text style={styles.statLabel}>
              Correct
            </Text>
          </View>

          <View style={styles.statCard}>
            <Ionicons
              name="close-circle-outline"
              size={26}
              color={COLORS.error}
            />

            <Text
              style={[
                styles.statValue,
                { color: COLORS.error },
              ]}
            >
              {incorrectAnswers}
            </Text>

            <Text style={styles.statLabel}>
              Incorrect
            </Text>
          </View>
        </View>

        <View style={styles.detailsCard}>
          <Text
            style={styles.sectionTitle}
            accessibilityRole="header"
          >
            Assessment summary
          </Text>

          <DetailRow
            label="Passing score"
            value={`${module.pass_percentage}%`}
          />

          <DetailRow
            label="Personal best"
            value={`${Math.round(module.best_score)}%`}
          />

          <DetailRow
            label="Total attempts"
            value={module.attempt_count}
          />
        </View>

        <View style={styles.messageCard}>
          {completed && (
            <View style={styles.completionRow}>
              <Ionicons
                name="checkmark-circle"
                size={24}
                color={COLORS.success}
              />

              <Text style={styles.completionText}>
                Module completed
              </Text>
            </View>
          )}

          <Text style={styles.message}>
            {passed
              ? 'You have demonstrated your understanding of this learning module.'
              : completed
                ? 'Your previous module completion and personal best have been retained.'
                : 'Review the learning material and try again when you are ready.'}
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
      >
        {passed ? (
          <>
            <PrimaryButton
              title="Return to learning"
              icon="arrow-back-outline"
              onPress={handleReturnToLearning}
            />

            <SecondaryButton
              title="Retake quiz"
              icon="refresh-outline"
              onPress={handleRetakeQuiz}
            />
          </>
        ) : (
          <>
            <PrimaryButton
              title="Retake quiz"
              icon="refresh-outline"
              onPress={handleRetakeQuiz}
            />

            <SecondaryButton
              title="Return to learning"
              icon="arrow-back-outline"
              onPress={handleReturnToLearning}
            />
          </>
        )}
      </View>
    </View>
  );
}

function DetailRow({ label, value }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>
        {label}
      </Text>

      <Text style={styles.detailValue}>
        {value}
      </Text>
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
  resultCard: {
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    gap: SPACING.sm,
  },
  passedCard: {
    backgroundColor: COLORS.secondary,
  },
  retryCard: {
    backgroundColor: '#FFF4DF',
  },
  resultTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: COLORS.text,
    textAlign: 'center',
  },
  score: {
    fontSize: 60,
    fontWeight: 'bold',
  },
  resultStatus: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    textAlign: 'center',
  },
  moduleTitle: {
    fontSize: 15,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  answerSummary: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    alignItems: 'center',
    gap: SPACING.xs,
  },
  statValue: {
    fontSize: 30,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  detailsCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    gap: SPACING.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  detailLabel: {
    flex: 1,
    fontSize: 15,
    color: COLORS.textSecondary,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  messageCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  completionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  completionText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.success,
  },
  message: {
    fontSize: 15,
    lineHeight: 23,
    color: COLORS.text,
  },
  footer: {
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: SPACING.sm,
  },
});