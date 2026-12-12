export async function getAchievements(db) {
  return db.getAllAsync(`
    SELECT
      a.*,
      CASE
        WHEN ua.achievement_id IS NOT NULL THEN 1
        ELSE 0
      END AS unlocked,
      ua.unlocked_at
    FROM achievements a
    LEFT JOIN unlocked_achievements ua
      ON a.id = ua.achievement_id
    ORDER BY
      unlocked DESC,
      a.criteria_type,
      a.criteria_value,
      a.id
  `);
}

export async function getLockedAchievements(db) {
  return db.getAllAsync(`
    SELECT a.*
    FROM achievements a
    LEFT JOIN unlocked_achievements ua
      ON a.id = ua.achievement_id
    WHERE ua.achievement_id IS NULL
    ORDER BY a.id
  `);
}

export async function unlockAchievement(db, achievementId) {
  const result = await db.runAsync(
    `INSERT INTO unlocked_achievements (
      achievement_id
    ) VALUES (?)
    ON CONFLICT(achievement_id) DO NOTHING`,
    [achievementId]
  );

  return result.changes > 0;
}