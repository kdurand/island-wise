import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { openWebsite } from '../services/externalLinkService';
import { COLORS, SPACING, RADIUS } from '../constants/theme';

export default function SafetyGuidanceCard({
  guidance,
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <View style={styles.container}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={guidance.title}
        accessibilityState={{ expanded }}
        onPress={() =>
          setExpanded(previous => !previous)
        }
        style={({ pressed }) => [
          styles.header,
          pressed && styles.pressed,
        ]}
      >
        <View style={styles.iconContainer}>
          <Ionicons
            name={guidance.icon}
            size={24}
            color={COLORS.primary}
          />
        </View>

        <Text style={styles.title}>
          {guidance.title}
        </Text>

        <Ionicons
          name={
            expanded
              ? 'chevron-up-outline'
              : 'chevron-down-outline'
          }
          size={22}
          color={COLORS.textSecondary}
        />
      </Pressable>

      {expanded && (
        <View style={styles.content}>
          {guidance.instructions.map(
            (instruction, index) => (
              <View
                key={`${guidance.id}-${index}`}
                style={styles.instructionRow}
              >
                <Ionicons
                  name="checkmark-circle-outline"
                  size={20}
                  color={COLORS.primary}
                />

                <Text style={styles.instruction}>
                  {instruction}
                </Text>
              </View>
            )
          )}

          <View style={styles.sourceContainer}>
            <Text style={styles.sourceLabel}>
              Source: {guidance.sourceName}
            </Text>

            <Pressable
              accessibilityRole="link"
              onPress={() =>
                openWebsite(guidance.sourceUrl)
              }
              style={styles.sourceButton}
            >
              <Text style={styles.sourceText}>
                Read official guidance
              </Text>

              <Ionicons
                name="open-outline"
                size={16}
                color={COLORS.primary}
              />
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    gap: SPACING.md,
    minHeight: 64,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  content: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    padding: SPACING.md,
    gap: SPACING.md,
  },
  instructionRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
  },
  instruction: {
    flex: 1,
    fontSize: 15,
    lineHeight: 23,
    color: COLORS.text,
  },
  sourceContainer: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: SPACING.md,
    gap: SPACING.sm,
  },
  sourceLabel: {
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.textSecondary,
  },
  sourceButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    minHeight: 40,
  },
  sourceText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  pressed: {
    opacity: 0.75,
  },
});