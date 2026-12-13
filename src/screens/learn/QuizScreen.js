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
  calculateQuizResult,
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
  const [result, setResult] = useState(null);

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
    !result &&
    (answers.length > 0 || selectedOptionId !== null);

  usePreventRemove(quizInProgress, ({ data }) => {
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

  function handleSelectOption(optionId) {
    if (evaluation || result) {
      return;
    }

    setSelectedOptionId(optionId);
  }

  function handleCheckAnswer() {
    if (!selectedOptionId || evaluation || result) {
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

  function handleNextQuestion() {
    if (!evaluation || result) {
      return;
    }

    const lastQuestion =
      currentIndex === questions.length - 1;

    if (lastQuestion) {
      try {
        const quizResult = calculateQuizResult(
          questions,
          answers,
          module.pass_percentage
        );

        setResult(quizResult);

        console.log('Quiz result:', quizResult);
      } catch (err) {
        console.error('Failed to calculate result:', err);

        Alert.alert(
          'Assessment error',
          'Unable to calculate your result.'
        );
      }

      return;
    }

    setCurrentIndex(previous => previous + 1);
    setSelectedOptionId(null);
    setEvaluation(null);

    scrollRef.current?.scrollTo({
      y: 0,
      animated: false,
    });
  }

  function handleRestartQuiz() {
    setCurrentIndex(0);
    setSelectedOptionId(null);
    setEvaluation(null);
    setAnswers([]);
    setResult(null);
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

  if (result) {
    return (
      <View style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.resultContent}
        >
          <Text style={styles.resultTitle}>
            Assessment complete
          </Text>

          <Text
            style={[
              styles.resultScore,
              {
                color: result.passed
                  ? COLORS.success
                  : COLORS.error,
              },
            ]}
          >
            {Math.round(result.scorePercentage)}%
          </Text>

          <Text style={styles.resultStatus}>
            {result.passed
              ? 'Assessment passed'
              : 'Passing score not reached'}
          </Text>

          <Text style={styles.resultDescription}>
            {result.correctAnswers} of{' '}
            {result.totalQuestions} answers correct
          </Text>

          <Text style={styles.resultDescription}>
            Passing score: {result.passPercentage}%
          </Text>

          <Text style={styles.temporaryNotice}>
            Prototype test result. This attempt has
            not been saved.
          </Text>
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
            title="Try again"
            icon="refresh-outline"
            onPress={handleRestartQuiz}
          />

          <PrimaryButton
            title="Return to learning"
            onPress={() => navigation.goBack()}
          />
        </View>
      </View>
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
          disabled={!selectedOptionId}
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
  },
  resultContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  resultTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
    textAlign: 'center',
  },
  resultScore: {
    fontSize: 64,
    fontWeight: 'bold',
  },
  resultStatus: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.text,
    textAlign: 'center',
  },
  resultDescription: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  temporaryNotice: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.lg,
  },
});