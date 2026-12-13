export async function getQuizQuestions(db, moduleId) {
  const rows = await db.getAllAsync(
    `SELECT
      q.id AS question_id,
      q.question,
      q.explanation,
      a.id AS option_id,
      a.answer,
      a.is_correct
    FROM quiz_questions q
    LEFT JOIN answer_options a
      ON q.id = a.question_id
    WHERE q.module_id = ?
    ORDER BY
      q.sort_order,
      q.id,
      a.sort_order,
      a.id`,
    [moduleId]
  );

  const questions = new Map();

  for (const row of rows) {
    if (!questions.has(row.question_id)) {
      questions.set(row.question_id, {
        id: row.question_id,
        question: row.question,
        explanation: row.explanation,
        options: [],
      });
    }

    if (row.option_id !== null) {
      questions.get(row.question_id).options.push({
        id: row.option_id,
        answer: row.answer,
        isCorrect: row.is_correct === 1,
      });
    }
  }

  return Array.from(questions.values());
}

export async function recordQuizAttempt(db, attempt) {
  const result = await db.runAsync(
    `INSERT INTO quiz_attempts (
      module_id,
      correct_answers,
      total_questions,
      score_percentage,
      passed
    ) VALUES (?, ?, ?, ?, ?)`,
    [
      attempt.moduleId,
      attempt.correctAnswers,
      attempt.totalQuestions,
      attempt.scorePercentage,
      attempt.passed ? 1 : 0,
    ]
  );

  return result.lastInsertRowId;
}

export async function getQuizAttempts(db, moduleId) {
  return db.getAllAsync(
    `SELECT *
    FROM quiz_attempts
    WHERE module_id = ?
    ORDER BY attempted_at DESC, id DESC`,
    [moduleId]
  );
}

export async function getQuizAttemptById(db, attemptId) {
  return await db.getFirstAsync(
    `SELECT *
     FROM quiz_attempts
     WHERE id = ?`,
    [attemptId]
  );
}