export const CREATE_TABLES_SQL = `
CREATE TABLE IF NOT EXISTS hazards (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    icon TEXT,
    sort_order INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS learning_modules (
    id TEXT PRIMARY KEY NOT NULL,
    hazard_id TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    content TEXT NOT NULL,
    xp_reward INTEGER NOT NULL DEFAULT 0,
    pass_percentage INTEGER NOT NULL DEFAULT 80,
    sort_order INTEGER DEFAULT 0,
    FOREIGN KEY (hazard_id) REFERENCES hazards(id)
);

CREATE TABLE IF NOT EXISTS quiz_questions (
    id TEXT PRIMARY KEY NOT NULL,
    module_id TEXT NOT NULL,
    question TEXT NOT NULL,
    explanation TEXT,
    sort_order INTEGER DEFAULT 0,
    FOREIGN KEY (module_id) REFERENCES learning_modules(id)
);

CREATE TABLE IF NOT EXISTS answer_options (
    id TEXT PRIMARY KEY NOT NULL,
    question_id TEXT NOT NULL,
    answer TEXT NOT NULL,
    is_correct INTEGER NOT NULL DEFAULT 0
        CHECK (is_correct IN (0, 1)),
    sort_order INTEGER DEFAULT 0,
    FOREIGN KEY (question_id) REFERENCES quiz_questions(id)
);

CREATE TABLE IF NOT EXISTS quiz_attempts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    module_id TEXT NOT NULL,
    correct_answers INTEGER NOT NULL,
    total_questions INTEGER NOT NULL,
    score_percentage REAL NOT NULL,
    passed INTEGER NOT NULL
        CHECK (passed IN (0, 1)),
    attempted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (module_id) REFERENCES learning_modules(id)
);

CREATE TABLE IF NOT EXISTS module_progress (
    module_id TEXT PRIMARY KEY NOT NULL,
    started_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    last_accessed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (module_id) REFERENCES learning_modules(id)
);

CREATE TABLE IF NOT EXISTS missions (
    id TEXT PRIMARY KEY NOT NULL,
    hazard_id TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    xp_reward INTEGER NOT NULL DEFAULT 0,
    sort_order INTEGER DEFAULT 0,
    FOREIGN KEY (hazard_id) REFERENCES hazards(id)
);

CREATE TABLE IF NOT EXISTS mission_tasks (
    id TEXT PRIMARY KEY NOT NULL,
    mission_id TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    sort_order INTEGER DEFAULT 0,
    FOREIGN KEY (mission_id) REFERENCES missions(id)
);

CREATE TABLE IF NOT EXISTS task_progress (
    task_id TEXT PRIMARY KEY NOT NULL,
    completed INTEGER NOT NULL DEFAULT 0
        CHECK (completed IN (0, 1)),
    completed_at TEXT,
    FOREIGN KEY (task_id) REFERENCES mission_tasks(id)
);

CREATE TABLE IF NOT EXISTS achievements (
    id TEXT PRIMARY KEY NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    icon TEXT,
    criteria_type TEXT NOT NULL,
    criteria_value INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS unlocked_achievements (
    achievement_id TEXT PRIMARY KEY NOT NULL,
    unlocked_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (achievement_id) REFERENCES achievements(id)
);

CREATE TABLE IF NOT EXISTS reward_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    activity_type TEXT NOT NULL
        CHECK (activity_type IN ('module', 'mission')),
    activity_id TEXT NOT NULL,
    xp_awarded INTEGER NOT NULL
        CHECK (xp_awarded >= 0),
    awarded_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (activity_type, activity_id)
);

CREATE INDEX IF NOT EXISTS idx_modules_hazard
ON learning_modules(hazard_id);

CREATE INDEX IF NOT EXISTS idx_questions_module
ON quiz_questions(module_id);

CREATE INDEX IF NOT EXISTS idx_options_question
ON answer_options(question_id);

CREATE INDEX IF NOT EXISTS idx_attempts_module
ON quiz_attempts(module_id);

CREATE INDEX IF NOT EXISTS idx_missions_hazard
ON missions(hazard_id);

CREATE INDEX IF NOT EXISTS idx_tasks_mission
ON mission_tasks(mission_id);
`;

export const CREATE_VIEWS_SQL = `
CREATE VIEW IF NOT EXISTS v_module_progress AS
SELECT
    lm.id AS module_id,
    mp.started_at,
    mp.last_accessed_at,
    COALESCE(MAX(qa.score_percentage), 0) AS best_score,
    COALESCE(MAX(qa.passed), 0) AS completed,
    MIN(
        CASE
            WHEN qa.passed = 1
            THEN qa.attempted_at
        END
    ) AS completed_at,
    MAX(qa.attempted_at) AS last_attempt_at,
    COUNT(qa.id) AS attempt_count
FROM learning_modules lm
LEFT JOIN module_progress mp
    ON lm.id = mp.module_id
LEFT JOIN quiz_attempts qa
    ON lm.id = qa.module_id
GROUP BY
    lm.id,
    mp.started_at,
    mp.last_accessed_at;
`;