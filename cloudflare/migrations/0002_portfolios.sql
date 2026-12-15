-- Only keyed digests, sequence numbers and opaque authenticated ciphertext.
CREATE TABLE IF NOT EXISTS portfolio_versions (
  owner TEXT NOT NULL,
  rev INTEGER NOT NULL CHECK(rev > 0),
  digest TEXT NOT NULL,
  PRIMARY KEY(owner, rev)
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS portfolio_blocks (
  owner TEXT NOT NULL,
  rev INTEGER NOT NULL,
  part INTEGER NOT NULL,
  body BLOB NOT NULL,
  PRIMARY KEY(owner, rev, part),
  FOREIGN KEY(owner, rev) REFERENCES portfolio_versions(owner, rev) ON DELETE CASCADE
) WITHOUT ROWID;
CREATE TRIGGER IF NOT EXISTS portfolio_retention AFTER INSERT ON portfolio_versions
BEGIN
  DELETE FROM portfolio_versions WHERE owner = NEW.owner AND rev <= NEW.rev - 3;
END;
