import { ACHIEVEMENT_CRITERIA } from '../constants/gamification';

import {
  getAchievements, getLockedAchievements, unlockAchievement
} from '../repositories/achievementRepository';

import { getProgressSummary } from '../repositories/progressRepository';

export function getAchievementCurrentValue(
  achievement,
  progress
) {
  switch (achievement.criteria_type) {
    case ACHIEVEMENT_CRITERIA.MODULES_COMPLETED:
      return progress.modules_completed;

    case ACHIEVEMENT_CRITERIA.BEST_QUIZ_SCORE:
      return progress.best_quiz_score;

    case ACHIEVEMENT_CRITERIA.MISSIONS_COMPLETED:
      return progress.missions_completed;

    case ACHIEVEMENT_CRITERIA.TOTAL_XP:
      return progress.total_xp;

    default:
      throw new Error(
        `Unsupported achievement criteria: ${achievement.criteria_type}`
      );
  }
}

export function evaluateAchievement(
  achievement,
  progress
) {
  const currentValue = getAchievementCurrentValue(
    achievement,
    progress
  );

  const requiredValue = achievement.criteria_value;

  if (
    !Number.isFinite(requiredValue) ||
    requiredValue <= 0
  ) {
    throw new Error(
      `Invalid achievement criteria value: ${achievement.id}`
    );
  }

  if (
    !Number.isFinite(currentValue) ||
    currentValue < 0
  ) {
    throw new Error(
      `Invalid progress value: ${achievement.criteria_type}`
    );
  }

  const eligible = currentValue >= requiredValue;

  const progressPercentage = Math.min(
    100,
    (currentValue / requiredValue) * 100
  );

  return {
    ...achievement,
    currentValue,
    requiredValue,
    progressPercentage,
    eligible,
  };
}

export async function getEligibleAchievements(db) {
  const achievements = await getLockedAchievements(db);
  const progress = await getProgressSummary(db);

  return achievements
    .map(achievement =>
      evaluateAchievement(achievement, progress)
    )
    .filter(achievement => achievement.eligible);
}

export async function unlockEligibleAchievements(db) {
  const eligibleAchievements =
    await getEligibleAchievements(db);

  const newlyUnlocked = [];

  for (const achievement of eligibleAchievements) {
    const unlocked = await unlockAchievement(
      db,
      achievement.id
    );

    if (unlocked) {
      newlyUnlocked.push(achievement);
    }
  }

  return newlyUnlocked;
}

export async function getAchievementCollection(
  db,
  progress = null
) {
  const achievements = await getAchievements(db);

  const currentProgress =
    progress ?? await getProgressSummary(db);

  return achievements.map(achievement => {
    const evaluation = evaluateAchievement(
      achievement,
      currentProgress
    );

    const unlocked = achievement.unlocked === 1;

    return {
      ...evaluation,
      progressPercentage: unlocked
        ? 100
        : evaluation.progressPercentage,
    };
  });
}