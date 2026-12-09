# Data dictionary

Generated from the database by `npm run docs:dictionary` on 2026-12-09, then described by hand.

### `answers`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `answer_id` | integer | no | auto number | ; PK | Unique submitted-answer identifier. |
| `player_id` | integer | no |  | ; FK REFERENCES players(player_id) ON DELETE CASCADE; UNIQUE (uq_player_question_answer) | Seat that submitted the answer. |
| `question_id` | integer | no |  | ; FK REFERENCES questions(question_id) ON DELETE RESTRICT; UNIQUE (uq_player_question_answer) | Question answered. |
| `choice_index` | smallint | no |  | ; CHECK (ck_answers_choice_index_range) | Submitted choice index. |
| `correct` | boolean | no |  |  | Server-computed correctness. |
| `points` | integer | no | `0` | ; CHECK (ck_answers_points_not_negative) | Server-computed points. |
| `answered_at` | timestamp with time zone | no | `now()` |  | Answer submission time. |

### `game_sessions`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `session_id` | integer | no | auto number | ; PK | Unique game session identifier. |
| `host_id` | integer | no |  | ; FK REFERENCES users(user_id) ON DELETE RESTRICT | Host who created the game. |
| `question_set_id` | integer | no |  | ; FK REFERENCES question_sets(question_set_id) ON DELETE RESTRICT | Content used by the game. |
| `join_code` | character varying(6) | no |  | ; UNIQUE (game_sessions_join_code_key) | Six-digit player join code. |
| `status` | character varying(20) | no | `'WAITING'` | ; CHECK (ck_game_sessions_status_valid) | Current game state. |
| `time_limit` | integer | no | `300` | ; CHECK (ck_game_sessions_time_limit_positive) | Seconds allowed per answer. |
| `started_at` | timestamp with time zone | yes |  |  | When the game started. |
| `ended_at` | timestamp with time zone | yes |  |  | When the game closed. |
| `current_position` | integer | no | `0` |  | One-based current question position. |
| `question_started_at` | timestamp with time zone | yes |  |  | Server timestamp used for elapsed scoring. |

### `players`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `player_id` | integer | no | auto number | ; PK | Unique seated-player identifier. |
| `session_id` | integer | no |  | ; FK REFERENCES game_sessions(session_id) ON DELETE CASCADE; UNIQUE (uq_one_seat); UNIQUE (uq_player_nickname_per_game) | Session containing the player. |
| `user_id` | integer | no |  | ; FK REFERENCES users(user_id) ON DELETE RESTRICT; UNIQUE (uq_one_seat) | Account used at the seat. |
| `nickname` | character varying(50) | no |  | ; UNIQUE (uq_player_nickname_per_game) | Name shown on leaderboards. |
| `score` | integer | no | `0` | ; CHECK (ck_players_score_not_negative) | Current total points. |
| `defuse_progress` | integer | no | `0` | ; CHECK (ck_players_defuse_progress_range) | Number of correctly answered questions. |
| `joined_at` | timestamp with time zone | no | `now()` |  | Seat creation time. |

### `question_sets`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `question_set_id` | integer | no | auto number | ; PK | Unique question-set identifier. |
| `host_id` | integer | no |  | ; FK REFERENCES users(user_id) ON DELETE RESTRICT | Account that owns the set. |
| `title` | character varying(100) | no |  |  | Host-facing set title. |
| `description` | text | yes |  |  | Optional set description. |
| `cover_picture` | character varying(255) | yes |  |  | Server-renamed cover filename. |

### `questions`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `question_id` | integer | no | auto number | ; PK | Unique question identifier. |
| `question_set_id` | integer | no |  | ; FK REFERENCES question_sets(question_set_id) ON DELETE CASCADE | Parent set. |
| `question_text` | text | no |  |  | Question shown to players. |
| `choice_a` | character varying(255) | no |  |  | Choice index 0. |
| `choice_b` | character varying(255) | no |  |  | Choice index 1. |
| `choice_c` | character varying(255) | no |  |  | Choice index 2. |
| `choice_d` | character varying(255) | no |  |  | Choice index 3. |
| `correct_index` | smallint | no |  | ; CHECK (ck_questions_correct_index_range) | Server-only correct choice index. |

### `users`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `user_id` | integer | no | auto number | ; PK | Unique account identifier. |
| `school_id` | character varying(20) | no |  | ; UNIQUE (users_school_id_key) | School login identifier. |
| `email` | character varying(100) | no |  | ; UNIQUE (users_email_key) | Account email address. |
| `full_name` | character varying(50) | no |  |  | Display name for the account. |
| `role` | character varying(10) | no | `'PLAYER'` | ; CHECK (ck_users_role_valid) | Authorization role. |
| `created_at` | timestamp with time zone | no | `now()` |  | Account creation time. |
| `password_hash` | character varying(60) | yes |  |  | bcrypt password hash; never returned in responses. |

