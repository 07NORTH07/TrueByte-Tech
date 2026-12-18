CREATE TABLE IF NOT EXISTS site_requests (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(80)  NOT NULL,
  email       VARCHAR(120) NOT NULL,
  message     VARCHAR(1000) NOT NULL,
  modules     SMALLINT NOT NULL CHECK (modules BETWEEN 1 AND 255),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE site_requests ENABLE ROW LEVEL SECURITY;
