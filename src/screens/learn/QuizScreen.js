import PlaceholderScreen from '../../components/PlaceholderScreen';

export default function QuizScreen({ route }) {
  const { moduleTitle } = route.params;

  return (
    <PlaceholderScreen
      title={`${moduleTitle} Quiz`}
      description="The interactive assessment will be implemented in the next stage."
      icon="clipboard-outline"
    />
  );
}