export async function getModulesByHazard(db, hazardId) {
  return db.getAllAsync(
    `SELECT
      lm.id,
      lm.hazard_id,
      lm.title,
      lm.description,
      lm.xp_reward,
      lm.pass_percentage,
      vp.started_at,
      vp.last_accessed_at,
      vp.best_score,
      vp.completed,
      vp.completed_at,
      vp.attempt_count
    FROM learning_modules lm
    JOIN v_module_progress vp
      ON lm.id = vp.module_id
    WHERE lm.hazard_id = ?
    ORDER BY lm.sort_order, lm.id`,
    [hazardId]
  );
}

export async function getModuleById(db, moduleId) {
  const module = await db.getFirstAsync(
    `SELECT
      lm.*,
      vp.started_at,
      vp.last_accessed_at,
      vp.best_score,
      vp.completed,
      vp.completed_at,
      vp.attempt_count
    FROM learning_modules lm
    JOIN v_module_progress vp
      ON lm.id = vp.module_id
    WHERE lm.id = ?`,
    [moduleId]
  );

  if (!module) {
    return null;
  }

  return {
    ...module,
    content: JSON.parse(module.content),
  };
}

export async function markModuleAccessed(db, moduleId) {
  await db.runAsync(
    `INSERT INTO module_progress (
      module_id,
      started_at,
      last_accessed_at
    )
    VALUES (?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    ON CONFLICT(module_id) DO UPDATE SET
      last_accessed_at = CURRENT_TIMESTAMP`,
    [moduleId]
  );
}

export async function getContinueLearningModule(db) {
  return db.getFirstAsync(`
    SELECT
      lm.id,
      lm.title,
      lm.description,
      lm.hazard_id,
      vp.best_score,
      vp.last_accessed_at
    FROM learning_modules lm
    JOIN v_module_progress vp
      ON lm.id = vp.module_id
    WHERE vp.started_at IS NOT NULL
      AND vp.completed = 0
    ORDER BY vp.last_accessed_at DESC, lm.id
    LIMIT 1
  `);
}