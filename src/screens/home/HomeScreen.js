import { useEffect } from 'react';
import { useSQLiteContext } from 'expo-sqlite';

import PlaceholderScreen from '../../components/PlaceholderScreen';

export default function HomeScreen() {
  return (
    <PlaceholderScreen
      title="IslandWise"
      description="Learn. Prepare. Protect."
      icon="home-outline"
    />
  );
}