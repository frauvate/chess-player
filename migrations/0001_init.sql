CREATE TABLE vaults (
  hash TEXT PRIMARY KEY,
  created_at INTEGER NOT NULL
);

CREATE TABLE records (
  vault TEXT NOT NULL REFERENCES vaults(hash),
  id TEXT NOT NULL,
  updated_at INTEGER NOT NULL,
  seq INTEGER NOT NULL,
  device TEXT NOT NULL,
  data TEXT NOT NULL,
  PRIMARY KEY (vault, id)
);

CREATE INDEX records_by_seq ON records (vault, seq);
