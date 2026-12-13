import {
  getMissionById,
  getMissionTasks,
  setTaskCompleted,
} from '../repositories/missionRepository';

import { ACTIVITY_TYPES } from '../constants/gamification';
import { awardActivityXP } from './gamificationService';
import { unlockEligibleAchievements } from './achievementService';

export async function updateMissionTask(
  db,
  missionId,
  taskId,
  completed
) {
  if (typeof completed !== 'boolean') {
    throw new Error('Invalid task completion value');
  }

  let result = null;

  await db.withExclusiveTransactionAsync(
    async tx => {
      const mission = await getMissionById(
        tx,
        missionId
      );

      if (!mission) {
        throw new Error('Mission not found');
      }

      const tasks = await getMissionTasks(
        tx,
        missionId
      );

      const task = tasks.find(
        item => item.id === taskId
      );

      if (!task) {
        throw new Error(
          'Task does not belong to this mission'
        );
      }

      await setTaskCompleted(
        tx,
        taskId,
        completed
      );

      const updatedMission = await getMissionById(
        tx,
        missionId
      );

      const newlyCompleted = mission.completed !== 1 && updatedMission.completed == 1;
      let reward = null;

      if (updatedMission.completed === 1) {
        reward = await awardActivityXP(
          tx, ACTIVITY_TYPES.MISSION, missionId
        )
      }

      const newlyUnlockedAchievements = await unlockEligibleAchievements(tx);

      const finalMission = await getMissionById(tx, missionId);

      const updatedTasks = await getMissionTasks(
        tx,
        missionId
      );

      result = {
        mission: finalMission,
        tasks: updatedTasks,
        newlyCompleted,
        reward,
        newlyUnlockedAchievements
      };
    }
  );

  return result;
}