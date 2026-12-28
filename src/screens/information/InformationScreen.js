import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import EmergencyContactCard from '../../components/EmergencyContactCard';
import SafetyGuidanceCard from '../../components/SafetyGuidanceCard';
import ActivityShortcutCard from '../../components/ActivityShortcutCard';

import { emergencyContacts, safetyGuidance, officialResources } from '../../data/emergencyResources';
import { openWebsite } from '../../services/externalLinkService';
import { COLORS, SPACING, RADIUS } from '../../constants/theme';

export default function InformationScreen() {
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <View style={styles.headingSection}>
        <Text
          style={styles.heading}
          accessibilityRole="header"
        >
          Emergency resources
        </Text>

        <Text style={styles.subtitle}>
          Essential safety information and local
          emergency contacts for Dominica.
        </Text>
      </View>

      <View style={styles.offlineNotice}>
        <Ionicons
          name="cloud-offline-outline"
          size={28}
          color={COLORS.primary}
        />

        <View style={styles.noticeContent}>
          <Text style={styles.noticeTitle}>
            Available offline
          </Text>

          <Text style={styles.noticeText}>
            Saved contacts and safety guidance
            can be accessed without internet
            connectivity. External websites
            require a connection, and calls
            require telephone service.
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text
          style={styles.sectionTitle}
          accessibilityRole="header"
        >
          Emergency contacts
        </Text>

        <Text style={styles.sectionDescription}>
          Select the telephone icon to open
          your device's dialler.
        </Text>

        {emergencyContacts.map(contact => (
          <EmergencyContactCard
            key={contact.id}
            contact={contact}
          />
        ))}
      </View>

      <View style={styles.section}>
        <Text
          style={styles.sectionTitle}
          accessibilityRole="header"
        >
          Safety guidance
        </Text>

        <Text style={styles.sectionDescription}>
          Select a hazard to view essential
          safety instructions.
        </Text>

        {safetyGuidance.map(guidance => (
          <SafetyGuidanceCard
            key={guidance.id}
            guidance={guidance}
          />
        ))}
      </View>

      <View style={styles.section}>
        <Text
          style={styles.sectionTitle}
          accessibilityRole="header"
        >
          Official information sources
        </Text>

        <Text style={styles.sectionDescription}>
          Visit these websites for current
          information and additional guidance.
          Internet access is required.
        </Text>

        {officialResources.map(resource => (
          <ActivityShortcutCard
            key={resource.id}
            icon={resource.icon}
            title={resource.title}
            description={resource.description}
            actionLabel="Open website"
            onPress={() =>
              openWebsite(resource.url)
            }
          />
        ))}
      </View>
    </ScrollView>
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
    gap: SPACING.lg,
  },
  headingSection: {
    gap: SPACING.sm,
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
  offlineNotice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.secondary,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    gap: SPACING.md,
  },
  noticeContent: {
    flex: 1,
    gap: SPACING.xs,
  },
  section: {
    gap: SPACING.md,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.text,
  },
  sectionDescription: {
    fontSize: 14,
    lineHeight: 21,
    color: COLORS.textSecondary,
  },
  sourceNotice: {
    gap: SPACING.sm,
  }
});