const ODM_CONTACTS =
  'https://odm.gov.dm/emergency-contact-list/';

const POLICE_CONTACTS =
  'https://www.cdpf.gov.dm/contact-us';

const FAMILY_DISASTER_PLAN =
  'https://odm.gov.dm/wp-content/uploads/2022/03/FAMILY-DISASTER-PLAN-1.pdf';

export const emergencyContacts = [
  {
    id: 'emergency-services',
    name: 'Emergency services',
    description: 'Police, fire and ambulance',
    phone: '999',
    displayPhone: '999',
    icon: 'call-outline',
    urgent: true,
    sourceUrl:
      'https://www.gov.uk/foreign-travel-advice/dominica/getting-help',
  },
  {
    id: 'police',
    name: 'Police',
    description: 'Police Headquarters',
    phone: '+17672665100',
    displayPhone: '(767) 266-5100',
    icon: 'shield-outline',
    sourceUrl: POLICE_CONTACTS,
  },
  {
    id: 'fire-ambulance',
    name: 'Fire and Ambulance',
    description: 'Fire and medical emergencies',
    phone: '+17672664400',
    displayPhone: '(767) 266-4400',
    icon: 'medical-outline',
    sourceUrl: POLICE_CONTACTS,
  },
  {
    id: 'hospital',
    name: 'Dominica China Friendship Hospital',
    description: 'Hospital contact',
    phone: '+17672662000',
    displayPhone: '(767) 266-2000',
    icon: 'medkit-outline',
    sourceUrl: ODM_CONTACTS,
  },
  {
    id: 'odm',
    name: 'Office of Disaster Management',
    description: 'Disaster management information',
    phone: '+17672664412',
    displayPhone: '(767) 266-4412',
    icon: 'shield-checkmark-outline',
    sourceUrl: ODM_CONTACTS,
  },
  {
    id: 'coast-guard',
    name: 'Coast Guard',
    description: 'Maritime emergencies',
    phone: '+17672665173',
    displayPhone: '(767) 266-5173',
    icon: 'boat-outline',
    sourceUrl: POLICE_CONTACTS,
  },
  {
    id: 'red-cross',
    name: 'Dominica Red Cross Society',
    description: 'Humanitarian assistance',
    phone: '+17674402483',
    displayPhone: '(767) 440-2483',
    icon: 'heart-outline',
    sourceUrl: ODM_CONTACTS,
  },
];

export const safetyGuidance = [
  {
    id: 'hurricane-safety',
    title: 'Hurricane safety',
    icon: 'rainy-outline',
    instructions: [
      'Prepare emergency supplies and a household disaster plan before a storm arrives.',
      'Follow official evacuation instructions and relocate early if your home is unsafe.',
      'Remain in a safe shelter during the storm, including periods of temporary calm.',
      'After the storm, avoid hazardous areas and follow official instructions before travelling.',
    ],
    sourceName: 'Office of Disaster Management',
    sourceUrl: 'https://odm.gov.dm/hurricanes-2/',
  },
  {
    id: 'flood-safety',
    title: 'Flood safety',
    icon: 'water-outline',
    instructions: [
      'Monitor official flood watches and warnings.',
      'Never attempt to cross floodwater on foot, by swimming or in a vehicle.',
      'Prepare emergency supplies and evacuate early when necessary.',
      'Protect essential documents using waterproof storage.',
    ],
    sourceName: 'ODM – Family Disaster Plan',
    sourceUrl: FAMILY_DISASTER_PLAN,
  },
  {
    id: 'earthquake-safety',
    title: 'Earthquake safety',
    icon: 'pulse-outline',
    instructions: [
      'If indoors when shaking begins, drop, cover and hold on beneath sturdy furniture where possible.',
      'Protect your head and neck from falling objects.',
      'Keep away from glass and objects that could fall.',
      'Do not rush outside while the ground is shaking.',
    ],
    sourceName: 'Office of Disaster Management',
    sourceUrl: 'https://odm.gov.dm/blog/',
  },
  {
    id: 'landslide-safety',
    title: 'Landslide safety',
    icon: 'warning-outline',
    instructions: [
      'Remain alert near unstable slopes, particularly during prolonged or heavy rainfall.',
      'Move to safer ground early if a landslide appears likely.',
      'Avoid crossing or attempting to remove debris during or immediately after a landslide.',
      'Stay away from damaged buildings and follow official instructions before returning.',
    ],
    sourceName: 'Office of Disaster Management',
    sourceUrl: 'https://odm.gov.dm/landslides/',
  },
];

export const officialResources = [
  {
    id: 'odm-website',
    title: 'Office of Disaster Management',
    description:
      'Local disaster preparedness information and official guidance.',
    icon: 'shield-checkmark-outline',
    url: 'https://odm.gov.dm/',
  },
  {
    id: 'meteorological-service',
    title: 'Dominica Meteorological Service',
    description:
      'Weather forecasts, watches and warnings.',
    icon: 'partly-sunny-outline',
    url: 'https://weather.gov.dm/en/',
  },
  {
    id: 'emergency-directory',
    title: 'Emergency contact directory',
    description:
      'Additional local emergency and support contacts.',
    icon: 'call-outline',
    url: ODM_CONTACTS,
  },
  {
    id: 'family-disaster-plan',
    title: 'Family Disaster Plan',
    description:
      'Official household preparedness document (PDF).',
    icon: 'document-text-outline',
    url: FAMILY_DISASTER_PLAN,
  },
];