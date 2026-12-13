import { View, Text, StyleSheet } from 'react-native';

import { COLORS, SPACING, RADIUS } from '../constants/theme';

export default function LearningSection({
  section,
  index,
}) {
  return (
    <View style={styles.container}>
      <Text style={styles.sectionNumber}>
        SECTION {index + 1}
      </Text>

      <Text
        style={styles.title}
        accessibilityRole="header"
      >
        {section.title}
      </Text>

      <Text style={styles.body}>
        {section.body}
      </Text>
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
    gap: SPACING.sm,
  },
  sectionNumber: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.5,
    color: COLORS.primary,
  },
  title: {
    fontSize: 19,
    fontWeight: '600',
    color: COLORS.text,
  },
  body: {
    fontSize: 16,
    lineHeight: 25,
    color: COLORS.text,
  },
});