import { hazards } from './seeds/hazard';
import { learningModules } from './seeds/learningModules';
import { missions } from './seeds/missions';
import { achievements } from './seeds/achievements';

export async function seedDatabase(db) {
  console.log('Starting database seeding');
  console.log('Hazards to seed:', hazards.length);
  console.log('Modules to seed:', learningModules.length);
  console.log('Missions to seed:', missions.length);
  console.log('Achievements to seed:', achievements.length);

  await db.withExclusiveTransactionAsync(async (tx) => {
    await seedHazards(tx);
    console.log('Hazards seeded');

    await seedLearningModules(tx);
    console.log('Learning modules seeded');

    await seedMissions(tx);
    console.log('Missions seeded');

    await seedAchievements(tx);
    console.log('Achievements seeded');
  });

  console.log('Database seeding completed');
}

async function seedHazards(db) {
  for (const hazard of hazards) {
    await db.runAsync(
      `INSERT INTO hazards (
        id, name, description, icon, sort_order
      ) VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(id) DO NOTHING`,
      [
        hazard.id,
        hazard.name,
        hazard.description,
        hazard.icon,
        hazard.sortOrder,
      ]
    );
  }
}

async function seedLearningModules(db) {
  for (const module of learningModules) {
    await db.runAsync(
      `INSERT INTO learning_modules (
        id,
        hazard_id,
        title,
        description,
        content,
        xp_reward,
        pass_percentage,
        sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO NOTHING`,
      [
        module.id,
        module.hazardId,
        module.title,
        module.description,
        JSON.stringify(module.content),
        module.xpReward,
        module.passPercentage,
        module.sortOrder,
      ]
    );

    for (const [index, question] of module.questions.entries()) {
      await db.runAsync(
        `INSERT INTO quiz_questions (
          id,
          module_id,
          question,
          explanation,
          sort_order
        ) VALUES (?, ?, ?, ?, ?)
        ON CONFLICT(id) DO NOTHING`,
        [
          question.id,
          module.id,
          question.question,
          question.explanation,
          index + 1,
        ]
      );

      for (const [optionIndex, option] of question.options.entries()) {
        await db.runAsync(
          `INSERT INTO answer_options (
            id,
            question_id,
            answer,
            is_correct,
            sort_order
          ) VALUES (?, ?, ?, ?, ?)
          ON CONFLICT(id) DO NOTHING`,
          [
            `${question.id}-option-${optionIndex + 1}`,
            question.id,
            option.answer,
            option.isCorrect ? 1 : 0,
            optionIndex + 1,
          ]
        );
      }
    }
  }
}

async function seedMissions(db) {
  for (const mission of missions) {
    await db.runAsync(
      `INSERT INTO missions (
        id,
        hazard_id,
        title,
        description,
        xp_reward,
        sort_order
      ) VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO NOTHING`,
      [
        mission.id,
        mission.hazardId,
        mission.title,
        mission.description,
        mission.xpReward,
        mission.sortOrder,
      ]
    );

    for (const [index, task] of mission.tasks.entries()) {
      await db.runAsync(
        `INSERT INTO mission_tasks (
          id,
          mission_id,
          title,
          description,
          sort_order
        ) VALUES (?, ?, ?, ?, ?)
        ON CONFLICT(id) DO NOTHING`,
        [
          task.id,
          mission.id,
          task.title,
          task.description,
          index + 1,
        ]
      );
    }
  }
}

async function seedAchievements(db) {
  for (const achievement of achievements) {
    await db.runAsync(
      `INSERT INTO achievements (
        id,
        title,
        description,
        icon,
        criteria_type,
        criteria_value
      ) VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO NOTHING`,
      [
        achievement.id,
        achievement.title,
        achievement.description,
        achievement.icon,
        achievement.criteriaType,
        achievement.criteriaValue,
      ]
    );
  }
}