import { View, StyleSheet } from 'react-native';

import { COLORS } from '../constants/theme';

export default function ProgressBar({
  progress = 0,
  height = 8,
  color = COLORS.primary,
  trackColor = COLORS.border,
  accessibilityLabel = 'Progress',
}) {
  const normalizedProgress = Number.isFinite(progress)
    ? Math.min(1, Math.max(0, progress))
    : 0;

  const percentage = normalizedProgress * 100;

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{
        min: 0,
        max: 100,
        now: Math.round(percentage),
      }}
      style={[
        styles.track,
        {
          height,
          borderRadius: height / 2,
          backgroundColor: trackColor,
        },
      ]}
    >
      <View
        style={[
          styles.fill,
          {
            width: `${percentage}%`,
            borderRadius: height / 2,
            backgroundColor: color,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
  },
});