export const learningModules = [
  {
    id: 'hurricane-basics',
    hazardId: 'hurricane',
    title: 'Hurricane Preparedness',
    description:
      'Learn how to prepare for hurricanes and protect yourself and your household.',
    xpReward: 100,
    passPercentage: 80,
    sortOrder: 1,

    content: [
      {
        title: 'Understanding Hurricanes',
        body:
          'Hurricanes are powerful tropical cyclones that can produce destructive winds, heavy rainfall, flooding and storm surges. Preparing before a hurricane approaches can help reduce risks to yourself and your household.',
      },
      {
        title: 'Preparing Your Household',
        body:
          'Develop a household emergency plan, identify safe locations and establish how household members will communicate during an emergency. Monitor official weather updates and follow instructions from local authorities.',
      },
      {
        title: 'Emergency Supplies',
        body:
          'Prepare an emergency kit containing drinking water, non-perishable food, a flashlight, batteries, first aid supplies, essential medication and copies of important documents. Consider the individual needs of household members.',
      },
      {
        title: 'During a Hurricane',
        body:
          'If sheltering at home is safe, remain indoors and away from windows. Follow evacuation instructions issued by local authorities. Do not assume the hurricane has passed if conditions temporarily become calm.',
      },
      {
        title: 'After a Hurricane',
        body:
          'Wait for official guidance before leaving your shelter. Avoid floodwater, damaged buildings and fallen power lines. Continue monitoring official information and report emergencies to the appropriate authorities.',
      },
    ],

    questions: [
      {
        id: 'hurricane-basics-q1',
        question:
          'When should you begin preparing for a hurricane?',
        explanation:
          'Preparing in advance provides time to gather supplies and develop a household emergency plan.',
        options: [
          { answer: 'Before a hurricane approaches', isCorrect: true },
          { answer: 'When strong winds begin', isCorrect: false },
          { answer: 'After the hurricane passes', isCorrect: false },
          { answer: 'Only after losing electricity', isCorrect: false },
        ],
      },
      {
        id: 'hurricane-basics-q2',
        question:
          'Which item should be included in an emergency kit?',
        explanation:
          'Drinking water is an essential emergency supply.',
        options: [
          { answer: 'Decorative lights', isCorrect: false },
          { answer: 'Drinking water', isCorrect: true },
          { answer: 'Glass ornaments', isCorrect: false },
          { answer: 'Gaming console', isCorrect: false },
        ],
      },
      {
        id: 'hurricane-basics-q3',
        question:
          'Where should you stay when safely sheltering indoors during a hurricane?',
        explanation:
          'Staying away from windows reduces exposure to broken glass and flying debris.',
        options: [
          { answer: 'On the balcony', isCorrect: false },
          { answer: 'Beside a large window', isCorrect: false },
          { answer: 'In a safe area away from windows', isCorrect: true },
          { answer: 'Outside the building', isCorrect: false },
        ],
      },
      {
        id: 'hurricane-basics-q4',
        question:
          'What should you do if hurricane conditions suddenly become calm?',
        explanation:
          'Temporary calm may indicate that the eye of the hurricane is passing. Dangerous conditions can return.',
        options: [
          { answer: 'Immediately go outside', isCorrect: false },
          { answer: 'Begin outdoor repairs', isCorrect: false },
          { answer: 'Assume the hurricane has ended', isCorrect: false },
          { answer: 'Remain sheltered and monitor official updates', isCorrect: true },
        ],
      },
      {
        id: 'hurricane-basics-q5',
        question:
          'Which source should you prioritise for hurricane warnings?',
        explanation:
          'Official meteorological and disaster management authorities provide authoritative emergency information.',
        options: [
          { answer: 'Official meteorological and disaster management authorities', isCorrect: true },
          { answer: 'Unverified social media messages', isCorrect: false },
          { answer: 'Online rumours', isCorrect: false },
          { answer: 'Entertainment websites', isCorrect: false },
        ],
      },
    ],
  },
];