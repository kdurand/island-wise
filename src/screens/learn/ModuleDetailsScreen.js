import { useState, useCallback, useRef } from 'react';

import { View, Text, ScrollView, StyleSheet } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import ScreenState from '../../components/ScreenState';
import LearningSection from '../../components/LearningSection';
import PrimaryButton from '../../components/PrimaryButton';

import {
  getModuleById,
  markModuleAccessed,
} from '../../repositories/learningRepository';

import {
  COLORS,
  SPACING,
  RADIUS,
} from '../../constants/theme';

export default function ModuleDetailsScreen({
  route,
  navigation,
}) {
  const { moduleId } = route.params;

  const db = useSQLiteContext();
  const insets = useSafeAreaInsets();

  const accessRecorded = useRef(null);

  const [module, setModule] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function loadModule() {
        setLoading(true);
        setError(null);

        try {
          let data = await getModuleById(db, moduleId);

          if (!data) {
            throw new Error('Learning module not found');
          }

          if (
            !Array.isArray(data.content) ||
            data.content.length === 0
          ) {
            throw new Error('Module content is unavailable');
          }

          if (!active) {
            return;
          }

          if (accessRecorded.current !== moduleId) {
            await markModuleAccessed(db, moduleId);

            accessRecorded.current = moduleId;

            data = await getModuleById(db, moduleId);
          }

          if (active) {
            setModule(data);
          }
        } catch (err) {
          console.error('Failed to load module:', err);

          if (active) {
            setError('Unable to load educational content.');
          }
        } finally {
          if (active) {
            setLoading(false);
          }
        }
      }

      loadModule();

      return () => {
        active = false;
      };
    }, [db, moduleId, retryCount])
  );

  if (loading) {
    return <ScreenState loading />;
  }

  if (error || !module) {
    return (
      <ScreenState
        message={error || 'Learning module not found.'}
        onRetry={() =>
          setRetryCount(value => value + 1)
        }
      />
    );
  }

  const completed = module.completed === 1;

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.summary}>
          <Ionicons
            name="book-outline"
            size={40}
            color={COLORS.primary}
          />

          <Text
            style={styles.title}
            accessibilityRole="header"
          >
            {module.title}
          </Text>

          <Text style={styles.description}>
            {module.description}
          </Text>

          <View style={styles.metadata}>
            <View style={styles.metadataItem}>
              <Ionicons
                name="flash"
                size={20}
                color={COLORS.warning}
              />

              <Text style={styles.xpText}>
                {module.xp_reward} XP reward
              </Text>
            </View>

            <View style={styles.metadataItem}>
              <Ionicons
                name="document-text-outline"
                size={20}
                color={COLORS.primary}
              />

              <Text style={styles.metadataText}>
                {module.content.length} sections
              </Text>
            </View>
          </View>

          {completed && (
            <View style={styles.metadataItem}>
              <Ionicons
                name="checkmark-circle"
                size={20}
                color={COLORS.success}
              />

              <Text style={styles.completedText}>
                Module completed
              </Text>
            </View>
          )}

          {module.attempt_count > 0 && (
            <Text style={styles.metadataText}>
              Best quiz score:{' '}
              {Math.round(module.best_score)}%
            </Text>
          )}
        </View>

        {module.content.map((section, index) => (
          <LearningSection
            key={index}
            section={section}
            index={index}
          />
        ))}

        <View style={styles.assessment}>
          <Ionicons
            name="school-outline"
            size={32}
            color={COLORS.primary}
          />

          <Text style={styles.assessmentTitle}>
            Test your knowledge
          </Text>

          <Text style={styles.description}>
            Complete the quiz to assess your understanding
            of this learning module.
          </Text>

          <Text style={styles.passRequirement}>
            Passing score: {module.pass_percentage}%
          </Text>

          <Text style={styles.description}>
            You can revisit this material and attempt
            the quiz again whenever you need to.
          </Text>
        </View>
      </ScrollView>

      <View
        style={[
          styles.footer,
          {
            paddingBottom:
              Math.max(insets.bottom, SPACING.md),
          },
        ]}
      >
        <PrimaryButton
          title={
            module.attempt_count > 0
              ? 'Retake quiz'
              : 'Take quiz'
          }
          icon="clipboard-outline"
          onPress={() =>
            navigation.navigate('Quiz', {
              moduleId: module.id,
              moduleTitle: module.title,
            })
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.md,
    gap: SPACING.md,
  },
  summary: {
    backgroundColor: COLORS.secondary,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  description: {
    fontSize: 15,
    lineHeight: 23,
    color: COLORS.text,
  },
  metadata: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
  },
  metadataItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  xpText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.warning,
  },
  metadataText: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  completedText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.success,
  },
  assessment: {
    backgroundColor: COLORS.secondary,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    gap: SPACING.sm,
  },
  assessmentTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.text,
  },
  passRequirement: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.primary,
  },
  footer: {
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    padding: SPACING.md,
  },
});