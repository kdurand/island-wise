export const missions = [
  {
    id: 'hurricane-emergency-kit',
    hazardId: 'hurricane',
    title: 'Build an Emergency Kit',
    description:
      'Prepare essential emergency supplies for yourself and your household.',
    xpReward: 150,
    sortOrder: 1,

    tasks: [
      {
        id: 'emergency-kit-water',
        title: 'Store drinking water',
        description:
          'Identify and store an appropriate supply of safe drinking water for your household.',
      },
      {
        id: 'emergency-kit-food',
        title: 'Prepare emergency food supplies',
        description:
          'Gather non-perishable food suitable for your household.',
      },
      {
        id: 'emergency-kit-lighting',
        title: 'Prepare emergency lighting',
        description:
          'Ensure that you have a working flashlight and suitable batteries or another safe portable lighting source.',
      },
      {
        id: 'emergency-kit-first-aid',
        title: 'Prepare first aid supplies',
        description:
          'Gather first aid supplies and consider the essential medication needs of household members.',
      },
      {
        id: 'emergency-kit-documents',
        title: 'Protect important documents',
        description:
          'Store copies of important household documents in a waterproof container or bag.',
      },
    ],
  },
];