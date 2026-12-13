import { ACTIVITY_TYPES, REWARD_STATUS } from '../constants/gamification';

import { getModuleById } from '../repositories/learningRepository';
import { getMissionById } from '../repositories/missionRepository';
import { recordReward, getTotalXP } from '../repositories/progressRepository';

async function getActivity(db, activityType, activityId) {
  switch (activityType) {
    case ACTIVITY_TYPES.MODULE:
      return await getModuleById(db, activityId);

    case ACTIVITY_TYPES.MISSION:
      return await getMissionById(db, activityId);

    default:
      throw new Error(
        `Unsupported activity type: ${activityType}`
      );
  }
}

export async function awardActivityXP(
  db,
  activityType,
  activityId
) {
  const activity = await getActivity(
    db,
    activityType,
    activityId
  );

  if (!activity) {
    throw new Error(
      `Activity not found: ${activityId}`
    );
  }

  if (activity.completed !== 1) {
    return {
      activityType,
      activityId,
      status: REWARD_STATUS.NOT_COMPLETED,
      awarded: false,
      xpAwarded: 0,
      totalXP: await getTotalXP(db),
    };
  }

  const xpReward = activity.xp_reward;

  if (
    !Number.isInteger(xpReward) ||
    xpReward < 0
  ) {
    throw new Error(
      `Invalid XP reward for activity: ${activityId}`
    );
  }

  const awarded = await recordReward(
    db,
    activityType,
    activityId,
    xpReward
  );

  return {
    activityType,
    activityId,
    status: awarded
      ? REWARD_STATUS.AWARDED
      : REWARD_STATUS.ALREADY_REWARDED,
    awarded,
    xpAwarded: awarded ? xpReward : 0,
    totalXP: await getTotalXP(db),
  };
}