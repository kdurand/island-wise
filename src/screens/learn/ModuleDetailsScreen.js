import PlaceholderScreen from '../../components/PlaceholderScreen';

export default function ModuleDetailsScreen({ route }) {
  const { moduleTitle } = route.params;

  return (
    <PlaceholderScreen
      title={moduleTitle}
      description="Educational content will be displayed here."
      icon="book-outline"
    />
  );
}