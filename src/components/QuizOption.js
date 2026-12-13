import { View, Text, Pressable, StyleSheet } from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { COLORS, SPACING, RADIUS } from '../constants/theme';

export default function QuizOption({
  option,
  index,
  selected,
  submitted,
  onPress,
}) {
  const showCorrect = submitted && option.isCorrect;

  const showIncorrect =
    submitted && selected && !option.isCorrect;

  let icon = selected
    ? 'radio-button-on'
    : 'radio-button-off';

  let iconColor = selected
    ? COLORS.primary
    : COLORS.textSecondary;

  if (showCorrect) {
    icon = 'checkmark-circle';
    iconColor = COLORS.success;
  } else if (showIncorrect) {
    icon = 'close-circle';
    iconColor = COLORS.error;
  }

  const feedbackLabel = showCorrect
    ? ', correct answer'
    : showIncorrect
      ? ', incorrect answer'
      : '';

  return (
    <Pressable
      disabled={submitted}
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityLabel={
        `${option.answer}${feedbackLabel}`
      }
      accessibilityState={{
        checked: selected,
        disabled: submitted,
      }}
      style={({ pressed }) => [
        styles.container,
        selected && !submitted && styles.selected,
        showCorrect && styles.correct,
        showIncorrect && styles.incorrect,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.letterContainer}>
        <Text style={styles.letter}>
          {String.fromCharCode(65 + index)}
        </Text>
      </View>

      <Text style={styles.answer}>
        {option.answer}
      </Text>

      <Ionicons
        name={icon}
        size={24}
        color={iconColor}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 2,
    borderColor: COLORS.border,
    padding: SPACING.md,
    gap: SPACING.md,
    minHeight: 64,
  },
  letterContainer: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  letter: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  answer: {
    flex: 1,
    fontSize: 16,
    lineHeight: 23,
    color: COLORS.text,
  },
  selected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.secondary,
  },
  correct: {
    borderColor: COLORS.success,
    backgroundColor: '#E8F5E9',
  },
  incorrect: {
    borderColor: COLORS.error,
    backgroundColor: '#FDECEC',
  },
  pressed: {
    opacity: 0.75,
  },
});