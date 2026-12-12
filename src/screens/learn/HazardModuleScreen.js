import { useState, useCallback } from 'react';

import { View, Text, FlatList, StyleSheet } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';

import ScreenState from '../../components/ScreenState';
import LearningModuleCard from '../../components/LearningModuleCard';
import ProgressBar from '../../components/ProgressBar';

import { getHazardById } from '../../repositories/hazardRepository';
import { getModulesByHazard } from '../../repositories/learningRepository';

import { COLORS, SPACING, RADIUS } from '../../constants/theme';

export default function HazardModulesScreen({
  route,
  navigation,
}) {
  const { hazardId } = route.params;
  const db = useSQLiteContext();

  const [hazard, setHazard] = useState(null);
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function loadContent() {
        setLoading(true);
        setError(null);

        try {
          const hazardData = await getHazardById(
            db,
            hazardId
          );

          if (!hazardData) {
            throw new Error('Hazard not found');
          }

          const moduleData = await getModulesByHazard(
            db,
            hazardId
          );

          if (active) {
            setHazard(hazardData);
            setModules(moduleData);
          }
        } catch (err) {
          console.error('Failed to load modules:', err);

          if (active) {
            setError('Unable to load learning modules.');
          }
        } finally {
          if (active) {
            setLoading(false);
          }
        }
      }

      loadContent();

      return () => {
        active = false;
      };
    }, [db, hazardId, retryCount])
  );

  if (loading) {
    return <ScreenState loading />;
  }

  if (error || !hazard) {
    return (
      <ScreenState
        message={error || 'Hazard not found.'}
        onRetry={() => setRetryCount(value => value + 1)}
      />
    );
  }

  const completedCount = modules.filter(
    module => module.completed === 1
  ).length;

  const progress = modules.length > 0
    ? completedCount / modules.length
    : 0;

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.listContent}
      data={modules}
      keyExtractor={item => item.id}
      ItemSeparatorComponent={() => (
        <View style={styles.separator} />
      )}
      ListHeaderComponent={
        <View style={styles.header}>
          <View style={styles.hazardSummary}>
            <Ionicons
              name={hazard.icon || 'warning-outline'}
              size={42}
              color={COLORS.primary}
            />

            <Text style={styles.hazardTitle}>
              {hazard.name}
            </Text>

            <Text style={styles.description}>
              {hazard.description}
            </Text>

            <Text style={styles.progressLabel}>
              {completedCount} of {modules.length} modules
              completed
            </Text>

            <ProgressBar
              progress={progress}
              accessibilityLabel='Learning module completion'
            />
          </View>

          <Text style={styles.sectionTitle}>
            Learning modules
          </Text>
        </View>
      }
      ListEmptyComponent={
        <Text style={styles.description}>
          No learning modules are currently available.
        </Text>
      }
      renderItem={({ item }) => (
        <LearningModuleCard
          module={item}
          onPress={() =>
            navigation.navigate('ModuleDetails', {
              moduleId: item.id,
              moduleTitle: item.title,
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
  listContent: {
    padding: SPACING.md,
  },
  header: {
    gap: SPACING.lg,
    marginBottom: SPACING.md,
  },
  hazardSummary: {
    backgroundColor: COLORS.secondary,
    padding: SPACING.lg,
    borderRadius: RADIUS.lg,
    gap: SPACING.sm,
  },
  hazardTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  description: {
    fontSize: 14,
    lineHeight: 21,
    color: COLORS.textSecondary,
  },
  progressLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primary,
    marginTop: SPACING.sm,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.text,
  },
  separator: {
    height: SPACING.md,
  },
});