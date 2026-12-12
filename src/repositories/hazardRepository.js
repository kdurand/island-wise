export async function getHazards(db) {
  return db.getAllAsync(`
    SELECT
      h.*,
      (
        SELECT COUNT(*)
        FROM learning_modules lm
        WHERE lm.hazard_id = h.id
      ) AS module_count,
      (
        SELECT COUNT(*)
        FROM missions m
        WHERE m.hazard_id = h.id
      ) AS mission_count
    FROM hazards h
    ORDER BY h.sort_order, h.id
  `);
}

export async function getHazardById(db, hazardId) {
  return db.getFirstAsync(
    'SELECT * FROM hazards WHERE id = ?',
    [hazardId]
  );
}