import PlaceholderScreen from '../../components/PlaceholderScreen';

export default function MissionDetailsScreen({
  route,
}) {
  const { missionTitle } = route.params;

  return (
    <PlaceholderScreen
      icon="clipboard-outline"
      title={missionTitle}
      description="Mission instructions and preparedness tasks will be displayed here."
    />
  );
}