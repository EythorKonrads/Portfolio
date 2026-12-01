-- Ask's Claude calls, totalled per UTC day and kept with no end date. No
-- questions, answers or visitor hashes, so nothing here is about a person.
CREATE TABLE ask_usage (
  date TEXT PRIMARY KEY,      -- UTC YYYY-MM-DD
  answered INTEGER NOT NULL DEFAULT 0,
  unknown INTEGER NOT NULL DEFAULT 0,
  off_topic INTEGER NOT NULL DEFAULT 0,
  failed INTEGER NOT NULL DEFAULT 0,      -- calls that gave the visitor a 503
  input_tokens INTEGER NOT NULL DEFAULT 0,
  output_tokens INTEGER NOT NULL DEFAULT 0,
  cache_read_tokens INTEGER NOT NULL DEFAULT 0,
  cache_write_tokens INTEGER NOT NULL DEFAULT 0
);
