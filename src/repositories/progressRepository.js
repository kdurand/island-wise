export async function getTotalXP(db) {
  const result = await db.getFirstAsync(`
    SELECT COALESCE(SUM(xp_awarded), 0) AS total_xp
    FROM reward_history
  `);

  return result.total_xp;
}

export async function getRewardHistory(db) {
  return db.getAllAsync(`
    SELECT *
    FROM reward_history
    ORDER BY awarded_at DESC, id DESC
  `);
}

export async function hasActivityReward(
  db,
  activityType,
  activityId
) {
  const result = await db.getFirstAsync(
    `SELECT 1 AS rewarded
    FROM reward_history
    WHERE activity_type = ?
      AND activity_id = ?`,
    [activityType, activityId]
  );

  return result !== null;
}

export async function recordReward(
  db,
  activityType,
  activityId,
  xp
) {
  const result = await db.runAsync(
    `INSERT INTO reward_history (
      activity_type,
      activity_id,
      xp_awarded
    ) VALUES (?, ?, ?)
    ON CONFLICT(activity_type, activity_id) DO NOTHING`,
    [activityType, activityId, xp]
  );

  return result.changes > 0;
}

export async function getProgressSummary(db) {
  return db.getFirstAsync(`
    SELECT
      (
        SELECT COALESCE(SUM(xp_awarded), 0)
        FROM reward_history
      ) AS total_xp,
      (
        SELECT COUNT(*)
        FROM learning_modules
      ) AS total_modules,
      (
        SELECT COUNT(*)
        FROM v_module_progress
        WHERE completed = 1
      ) AS modules_completed,
      (
        SELECT COALESCE(MAX(score_percentage), 0)
        FROM quiz_attempts
      ) AS best_quiz_score,
      (
        SELECT COUNT(*)
        FROM missions
      ) AS total_missions,
      (
        SELECT COUNT(*)
        FROM missions m
        WHERE EXISTS (
          SELECT 1
          FROM mission_tasks mt
          WHERE mt.mission_id = m.id
        )
        AND NOT EXISTS (
          SELECT 1
          FROM mission_tasks mt
          LEFT JOIN task_progress tp
            ON mt.id = tp.task_id
          WHERE mt.mission_id = m.id
            AND COALESCE(tp.completed, 0) = 0
        )
      ) AS missions_completed,
      (
        SELECT COUNT(*)
        FROM achievements
      ) AS total_achievements,
      (
        SELECT COUNT(*)
        FROM unlocked_achievements
      ) AS achievements_unlocked
  `);
}