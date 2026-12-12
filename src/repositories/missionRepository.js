const MISSION_SUMMARY_SQL = `
  SELECT
    m.*,
    COUNT(mt.id) AS total_tasks,
    COALESCE(SUM(tp.completed), 0) AS completed_tasks,
    CASE
      WHEN COUNT(mt.id) > 0
        AND COUNT(mt.id) = COALESCE(SUM(tp.completed), 0)
      THEN 1
      ELSE 0
    END AS completed
  FROM missions m
  LEFT JOIN mission_tasks mt
    ON m.id = mt.mission_id
  LEFT JOIN task_progress tp
    ON mt.id = tp.task_id
`;

export async function getMissions(db) {
  return db.getAllAsync(`
    ${MISSION_SUMMARY_SQL}
    GROUP BY m.id
    ORDER BY m.sort_order, m.id
  `);
}

export async function getMissionsByHazard(db, hazardId) {
  return db.getAllAsync(
    `${MISSION_SUMMARY_SQL}
    WHERE m.hazard_id = ?
    GROUP BY m.id
    ORDER BY m.sort_order, m.id`,
    [hazardId]
  );
}

export async function getMissionById(db, missionId) {
  return db.getFirstAsync(
    `${MISSION_SUMMARY_SQL}
    WHERE m.id = ?
    GROUP BY m.id`,
    [missionId]
  );
}

export async function getMissionTasks(db, missionId) {
  return db.getAllAsync(
    `SELECT
      mt.*,
      COALESCE(tp.completed, 0) AS completed,
      tp.completed_at
    FROM mission_tasks mt
    LEFT JOIN task_progress tp
      ON mt.id = tp.task_id
    WHERE mt.mission_id = ?
    ORDER BY mt.sort_order, mt.id`,
    [missionId]
  );
}

export async function setTaskCompleted(db, taskId, completed) {
  const status = completed ? 1 : 0;

  await db.runAsync(
    `INSERT INTO task_progress (
      task_id,
      completed,
      completed_at
    )
    VALUES (
      ?,
      ?,
      CASE WHEN ? = 1 THEN CURRENT_TIMESTAMP ELSE NULL END
    )
    ON CONFLICT(task_id) DO UPDATE SET
      completed = excluded.completed,
      completed_at = CASE
        WHEN excluded.completed = 0 THEN NULL
        WHEN task_progress.completed = 1
          THEN task_progress.completed_at
        ELSE excluded.completed_at
      END`,
    [taskId, status, status]
  );
}