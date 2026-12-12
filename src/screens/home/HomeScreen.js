import { useEffect } from 'react';
import { useSQLiteContext } from 'expo-sqlite';

import PlaceholderScreen from '../../components/PlaceholderScreen';

export default function HomeScreen() {
  const db = useSQLiteContext();

  useEffect(() => {
    async function verifyDatabase() {
      try {
        const tables = await db.getAllAsync(`
          SELECT name
          FROM sqlite_master
          WHERE type = 'table'
          AND name NOT LIKE 'sqlite_%'
          ORDER BY name
        `);

        const version = await db.getFirstAsync(
          'PRAGMA user_version'
        );

        const foreignKeys = await db.getFirstAsync(
          'PRAGMA foreign_keys'
        );

        console.log('Database tables:', tables);
        console.log('Table count:', tables.length);
        console.log('Database version:', version);
        console.log('Foreign keys:', foreignKeys);
      } catch (error) {
        console.error('Database verification failed:', error);
      }
    }

    verifyDatabase();
  }, [db]);

  return (
    <PlaceholderScreen
      title="IslandWise"
      description="Learn. Prepare. Protect."
      icon="home-outline"
    />
  );
}