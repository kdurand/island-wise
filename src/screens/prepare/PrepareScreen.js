import { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';

import MissionCard from '../../components/MissionCard';
import ProgressBar from '../../components/ProgressBar';
import ScreenState from '../../components/ScreenState';

import { getMissions } from '../../repositories/missionRepository';

import { COLORS, SPACING, RADIUS } from '../../constants/theme';

export default function PrepareScreen({
  navigation,
}) {
  const db = useSQLiteContext();

  const [missions, setMissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function loadMissions() {
        setLoading(true);
        setError(null);

        try {
          const data = await getMissions(db);

          if (active) {
            setMissions(data);
          }
        } catch (err) {
          console.error(
            'Failed to load missions:',
            err
          );

          if (active) {
            setError(
              'Unable to load preparedness missions.'
            );
          }
        } finally {
          if (active) {
            setLoading(false);
          }
        }
      }

      loadMissions();

      return () => {
        active = false;
      };
    }, [db, retryCount])
  );

  if (loading) {
    return <ScreenState loading />;
  }

  if (error) {
    return (
      <ScreenState
        message={error}
        onRetry={() =>
          setRetryCount(previous => previous + 1)
        }
      />
    );
  }

  const availableMissions = missions.filter(
    mission => mission.total_tasks > 0
  );

  const completedMissions = availableMissions.filter(
    mission => mission.completed === 1
  ).length;

  const totalMissions = availableMissions.length;

  const progress = totalMissions > 0
    ? completedMissions / totalMissions
    : 0;

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.content}
      data={missions}
      keyExtractor={item => item.id}
      ItemSeparatorComponent={() => (
        <View style={styles.separator} />
      )}
      ListHeaderComponent={
        <View style={styles.header}>
          <Text
            style={styles.heading}
            accessibilityRole="header"
          >
            Preparedness missions
          </Text>

          <Text style={styles.subtitle}>
            Take practical steps to prepare yourself
            and your household for disasters.
          </Text>

          <View style={styles.summaryCard}>
            <View style={styles.summaryHeader}>
              <Ionicons
                name="shield-checkmark-outline"
                size={28}
                color={COLORS.primary}
              />

              <Text style={styles.summaryTitle}>
                Your preparedness
              </Text>
            </View>

            <Text style={styles.summaryValue}>
              {completedMissions} of {totalMissions}
            </Text>

            <Text style={styles.summaryLabel}>
              Missions completed
            </Text>

            <ProgressBar
              progress={progress}
              accessibilityLabel="Overall mission completion"
            />
          </View>

          <Text
            style={styles.sectionTitle}
            accessibilityRole="header"
          >
            Available missions
          </Text>
        </View>
      }
      ListEmptyComponent={
        <Text style={styles.emptyText}>
          No preparedness missions are currently
          available.
        </Text>
      }
      renderItem={({ item }) => (
        <MissionCard
          mission={item}
          onPress={() =>
            navigation.navigate('MissionDetails', {
              missionId: item.id,
              missionTitle: item.title,
            })
          }
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SPACING.md,
    paddingBottom: SPACING.lg,
  },
  header: {
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  heading: {
    fontSize: 26,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 23,
    color: COLORS.textSecondary,
  },
  summaryCard: {
    backgroundColor: COLORS.secondary,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    gap: SPACING.sm,
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  summaryTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.primary,
  },
  summaryValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  summaryLabel: {
    fontSize: 14,
    color: COLORS.text,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.text,
  },
  separator: {
    height: SPACING.md,
  },
  emptyText: {
    fontSize: 15,
    lineHeight: 23,
    color: COLORS.textSecondary,
    textAlign: 'center',
    padding: SPACING.lg,
  },
});