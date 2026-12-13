import {
  View,
  Text,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import {
  COLORS,
  SPACING,
  RADIUS,
} from '../constants/theme';

export default function QuizFeedback({
  evaluation,
  correctAnswer,
}) {
  if (!evaluation) {
    return null;
  }

  const correct = evaluation.isCorrect;

  const feedbackColor = correct
    ? COLORS.success
    : COLORS.error;

  return (
    <View
      accessibilityLiveRegion="polite"
      style={[
        styles.container,
        correct ? styles.correct : styles.incorrect,
      ]}
    >
      <View style={styles.header}>
        <Ionicons
          name={
            correct
              ? 'checkmark-circle'
              : 'close-circle'
          }
          size={26}
          color={feedbackColor}
        />

        <Text
          style={[
            styles.title,
            { color: feedbackColor },
          ]}
        >
          {correct
            ? 'Correct answer!'
            : 'Incorrect answer'}
        </Text>
      </View>

      {!correct && (
        <Text style={styles.correctAnswer}>
          Correct answer: {correctAnswer}
        </Text>
      )}

      {evaluation.explanation ? (
        <Text style={styles.explanation}>
          {evaluation.explanation}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  correct: {
    backgroundColor: '#E8F5E9',
  },
  incorrect: {
    backgroundColor: '#FDECEC',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  title: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
  },
  correctAnswer: {
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 22,
    color: COLORS.text,
  },
  explanation: {
    fontSize: 15,
    lineHeight: 23,
    color: COLORS.text,
  },
});