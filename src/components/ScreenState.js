import { View, Text, ActivityIndicator, Pressable, StyleSheet } from 'react-native';

import { COLORS, SPACING, RADIUS } from '../constants/theme';

export default function ScreenState({
  loading = false,
  message,
  onRetry,
}) {
  return (
    <View style={styles.container}>
      {loading ? (
        <ActivityIndicator
          size="large"
          color={COLORS.primary}
        />
      ) : (
        <>
          <Text style={styles.message}>{message}</Text>

          {onRetry && (
            <Pressable
              style={styles.button}
              onPress={onRetry}
              accessibilityRole="button"
            >
              <Text style={styles.buttonText}>Try again</Text>
            </Pressable>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
    backgroundColor: COLORS.background,
  },
  message: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  button: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.md,
    marginTop: SPACING.md,
  },
  buttonText: {
    color: COLORS.surface,
    fontWeight: '600',
  },
});