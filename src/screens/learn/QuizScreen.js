import { useState, useEffect, useRef } from 'react';

import { View, Text, ScrollView, Alert, StyleSheet } from 'react-native';

import { usePreventRemove } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import ScreenState from '../../components/ScreenState';
import PrimaryButton from '../../components/PrimaryButton';
import ProgressBar from '../../components/ProgressBar';
import QuizOption from '../../components/QuizOption';
import QuizFeedback from '../../components/QuizFeedback';

import {
  getModuleById,
} from '../../repositories/learningRepository';

import {
  getQuizQuestions,
} from '../../repositories/quizRepository';

import {
  evaluateAnswer,
  submitQuizAttempt,
} from '../../services/quizService';

import {
  COLORS,
  SPACING,
  RADIUS,
} from '../../constants/theme';

export default function QuizScreen({
  route,
  navigation,
}) {
  const { moduleId } = route.params;

  const db = useSQLiteContext();
  const insets = useSafeAreaInsets();
  const scrollRef = useRef(null);

  const [module, setModule] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  const [selectedOptionId, setSelectedOptionId] =
    useState(null);

  const [evaluation, setEvaluation] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [submissionComplete, setSubmissionComplete] = useState(false);

  const submissionLock = useRef(false);
  const savedAttemptId = useRef(null);
  const savedReward = useRef(null);
  const savedAchievements = useRef([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadQuiz() {
      setLoading(true);
      setError(null);

      try {
        const moduleData = await getModuleById(
          db,
          moduleId
        );

        if (!moduleData) {
          throw new Error('Learning module not found');
        }

        const questionData = await getQuizQuestions(
          db,
          moduleId
        );

        if (questionData.length === 0) {
          throw new Error('No quiz questions available');
        }

        const invalidQuestion = questionData.some(
          question =>
            question.options.length < 2 ||
            question.options.filter(
              option => option.isCorrect
            ).length !== 1
        );

        if (invalidQuestion) {
          throw new Error('Invalid quiz question data');
        }

        if (active) {
          setModule(moduleData);
          setQuestions(questionData);
        }
      } catch (err) {
        console.error('Failed to load quiz:', err);

        if (active) {
          setError('Unable to load the assessment.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadQuiz();

    return () => {
      active = false;
    };
  }, [db, moduleId, retryCount]);

  const quizInProgress =
    !submissionComplete &&
    (
      submitting ||
      answers.length > 0 ||
      selectedOptionId !== null
    );

  usePreventRemove(quizInProgress, ({ data }) => {
    if (submissionLock.current) {
      return;
    }

    Alert.alert(
      'Leave assessment?',
      'Your current quiz progress will be lost.',
      [
        {
          text: 'Continue quiz',
          style: 'cancel',
        },
        {
          text: 'Leave quiz',
          style: 'destructive',
          onPress: () =>
            navigation.dispatch(data.action),
        },
      ]
    );
  });

  useEffect(() => {
    if (submissionComplete && savedAttemptId.current !== null) {
      navigation.replace('QuizResults', {
        attemptId: savedAttemptId.current,
        reward: savedReward.current,
        newlyUnlockedAchievements: savedAchievements.current
      });
    }
  },[submissionComplete, navigation])

  function handleSelectOption(optionId) {
    if (evaluation || submitting || submissionComplete) {
      return;
    }

    setSelectedOptionId(optionId);
  }

  function handleCheckAnswer() {
    if (
      !selectedOptionId ||
      evaluation ||
      submitting ||
      submissionComplete
    ) {
      return;
    }

    try {
      const question = questions[currentIndex];

      const answerEvaluation = evaluateAnswer(
        question,
        selectedOptionId
      );

      setEvaluation(answerEvaluation);

      setAnswers(previous => {
        if (
          previous.some(
            answer => answer.questionId === question.id
          )
        ) {
          return previous;
        }

        return [...previous, answerEvaluation];
      });
    } catch (err) {
      console.error('Failed to evaluate answer:', err);

      Alert.alert(
        'Assessment error',
        'Unable to check your answer.'
      );
    }
  }

  async function handleNextQuestion() {
    if (
      !evaluation ||
      submissionLock.current ||
      submissionComplete
    ) {
      return;
    }

    const lastQuestion =
      currentIndex === questions.length - 1;

    if (lastQuestion) {
      submissionLock.current = true;
      setSubmitting(true);

      try {
        const submission = await submitQuizAttempt(
          db,
          moduleId,
          questions,
          answers
        );

        savedAttemptId.current = submission.attemptId;
        savedReward.current = submission.reward;
        savedAchievements.current = submission.newlyUnlockedAchievements;

        setSubmissionComplete(true);
      } catch (err) {
        console.error('Failed to save assessment:', err);

        submissionLock.current = false;

        Alert.alert(
          'Unable to save assessment',
          'Your answers have been retained. Please try again.'
        );
      } finally {
        setSubmitting(false);
      }

      return;
    }

    setCurrentIndex(currentIndex + 1);
    setSelectedOptionId(null);
    setEvaluation(null);

    scrollRef.current?.scrollTo({
      y: 0,
      animated: false,
    });
  }

  if (loading) {
    return <ScreenState loading />;
  }

  if (error || !module) {
    return (
      <ScreenState
        message={error || 'Assessment unavailable.'}
        onRetry={() =>
          setRetryCount(previous => previous + 1)
        }
      />
    );
  }

  const question = questions[currentIndex];

  const submitted = evaluation !== null;

  const lastQuestion =
    currentIndex === questions.length - 1;

  const progress =
    (currentIndex + 1) / questions.length;

  const correctAnswer = evaluation
    ? question.options.find(
        option =>
          option.id === evaluation.correctOptionId
      )?.answer
    : null;

  const buttonTitle = !submitted
    ? 'Check answer'
    : lastQuestion
      ? 'View results'
      : 'Next question';

  return (
    <View style={styles.container}>
      <View style={styles.progressContainer}>
        <Text style={styles.moduleTitle}>
          {module.title}
        </Text>

        <View style={styles.progressHeader}>
          <Text style={styles.progressText}>
            Question {currentIndex + 1} of{' '}
            {questions.length}
          </Text>

          <Text style={styles.progressText}>
            {Math.round(progress * 100)}%
          </Text>
        </View>

        <ProgressBar
          progress={progress}
          accessibilityLabel="Current quiz question position"
        />
      </View>

      <ScrollView
        ref={scrollRef}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.questionContainer}>
          <Text
            style={styles.question}
            accessibilityRole="header"
          >
            {question.question}
          </Text>
        </View>

        <Text style={styles.instructions}>
          Select one answer.
        </Text>

        <View style={styles.options}>
          {question.options.map((option, index) => (
            <QuizOption
              key={option.id}
              option={option}
              index={index}
              selected={
                selectedOptionId === option.id
              }
              submitted={submitted}
              onPress={() =>
                handleSelectOption(option.id)
              }
            />
          ))}
        </View>

        {submitted && (
          <QuizFeedback
            evaluation={evaluation}
            correctAnswer={correctAnswer}
          />
        )}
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
        <PrimaryButton
          title={buttonTitle}
          disabled={
            !selectedOptionId ||
            submissionComplete
          }
          loading={submitting}
          onPress={
            submitted
              ? handleNextQuestion
              : handleCheckAnswer
          }
          icon={
            submitted
              ? 'arrow-forward-outline'
              : 'checkmark-outline'
          }
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  progressContainer: {
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    gap: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  moduleTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.md,
    gap: SPACING.md,
  },
  questionContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  question: {
    fontSize: 22,
    lineHeight: 30,
    fontWeight: '600',
    color: COLORS.text,
  },
  instructions: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  options: {
    gap: SPACING.sm,
  },
  footer: {
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: SPACING.sm,
  }
});