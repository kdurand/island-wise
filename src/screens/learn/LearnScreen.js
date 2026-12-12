import { useState, useCallback } from 'react';

import { View, Text, FlatList, StyleSheet }  from 'react-native';

import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';

import HazardCard from '../../components/HazardCard';
import ScreenState from '../../components/ScreenState';

import { getHazards } from '../../repositories/hazardRepository';
import { COLORS, SPACING } from '../../constants/theme';

export default function LearnScreen({ navigation }) {
  const db = useSQLiteContext();

  const [hazards, setHazards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function loadHazards() {
        setLoading(true);
        setError(null);

        try {
          const data = await getHazards(db);

          if (active) {
            setHazards(data);
          }
        } catch (err) {
          console.error('Failed to load hazards:', err);

          if (active) {
            setError('Unable to load learning content.');
          }
        } finally {
          if (active) {
            setLoading(false);
          }
        }
      }

      loadHazards();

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
        onRetry={() => setRetryCount(value => value + 1)}
      />
    );
  }

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.listContent}
      data={hazards}
      keyExtractor={item => item.id}
      ItemSeparatorComponent={() => (
        <View style={styles.separator} />
      )}
      ListHeaderComponent={
        <View style={styles.header}>
          <Text style={styles.title}>Explore hazards</Text>

          <Text style={styles.subtitle}>
            Build your disaster preparedness knowledge
            through interactive learning activities.
          </Text>
        </View>
      }
      ListEmptyComponent={
        <Text style={styles.subtitle}>
          No learning content is currently available.
        </Text>
      }
      renderItem={({ item }) => (
        <HazardCard
          hazard={item}
          onPress={() =>
            navigation.navigate('HazardModules', {
              hazardId: item.id,
              hazardName: item.name,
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
    marginBottom: SPACING.lg,
    gap: SPACING.sm,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.textSecondary,
  },
  separator: {
    height: SPACING.md,
  },
});