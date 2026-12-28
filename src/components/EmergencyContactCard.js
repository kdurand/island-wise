import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { openPhoneDialler, openWebsite } from '../services/externalLinkService';
import { COLORS, SPACING, RADIUS } from '../constants/theme';

export default function EmergencyContactCard({
  contact,
}) {
  const color = contact.urgent
    ? COLORS.error
    : COLORS.primary;

  return (
    <View
      style={[
        styles.container,
        contact.urgent && styles.urgentContainer,
      ]}
    >
      <View style={styles.header}>
        <View
          style={[
            styles.iconContainer,
            contact.urgent &&
              styles.urgentIconContainer,
          ]}
        >
          <Ionicons
            name={contact.icon}
            size={26}
            color={color}
          />
        </View>

        <View style={styles.content}>
          <Text style={styles.title}>
            {contact.name}
          </Text>

          <Text style={styles.description}>
            {contact.description}
          </Text>

          <Text
            selectable
            style={[
              styles.phone,
              { color },
            ]}
          >
            {contact.displayPhone}
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            `Open dialler for ${contact.name}, ${contact.displayPhone}`
          }
          onPress={() =>
            openPhoneDialler(contact.phone)
          }
          style={({ pressed }) => [
            styles.callButton,
            { backgroundColor: color },
            pressed && styles.pressed,
          ]}
        >
          <Ionicons
            name="call-outline"
            size={22}
            color={COLORS.surface}
          />
        </Pressable>
      </View>

      <Pressable
        accessibilityRole="link"
        accessibilityLabel={
          `View published source for ${contact.name}`
        }
        onPress={() =>
          openWebsite(contact.sourceUrl)
        }
        hitSlop={8}
        style={styles.sourceButton}
      >
        <Text style={styles.sourceText}>
          View source
        </Text>

        <Ionicons
          name="open-outline"
          size={14}
          color={COLORS.primary}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  urgentContainer: {
    borderColor: COLORS.error,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  urgentIconContainer: {
    backgroundColor: '#FDECEC',
  },
  content: {
    flex: 1,
    gap: SPACING.xs,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  description: {
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.textSecondary,
  },
  phone: {
    fontSize: 17,
    fontWeight: '600',
  },
  callButton: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sourceButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-end',
    gap: SPACING.xs,
    minHeight: 32,
  },
  sourceText: {
    fontSize: 12,
    color: COLORS.primary,
  },
  pressed: {
    opacity: 0.75,
  },
});