-- RLS implementation for Relay workspaces and tables.
ALTER TABLE workspaces   ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients      ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects     ENABLE ROW LEVEL SECURITY;
ALTER TABLE deliverables ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents    ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_log ENABLE ROW LEVEL SECURITY;

-- Create app role and grant permissions (if we are dropping everything, we might need a catch in case role exists, so DO block)
DO
$do$
BEGIN
   IF NOT EXISTS (
      SELECT FROM pg_catalog.pg_roles
      WHERE  rolname = 'relay_app') THEN

      CREATE ROLE relay_app LOGIN PASSWORD 'changeme';
   END IF;
END
$do$;

GRANT USAGE ON SCHEMA public TO relay_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO relay_app;

-- RLS policies: using id / workspace_id based on the relay.workspace_id setting
CREATE POLICY workspace_isolation ON workspaces
  FOR ALL
  TO relay_app
  USING (id = current_setting('relay.workspace_id', true)::uuid);
  
CREATE POLICY workspace_isolation ON clients
  FOR ALL
  TO relay_app
  USING (workspace_id = current_setting('relay.workspace_id', true)::uuid);

CREATE POLICY workspace_isolation ON projects
  FOR ALL
  TO relay_app
  USING (workspace_id = current_setting('relay.workspace_id', true)::uuid);

CREATE POLICY workspace_isolation ON deliverables
  FOR ALL
  TO relay_app
  USING (workspace_id = current_setting('relay.workspace_id', true)::uuid);

CREATE POLICY workspace_isolation ON documents
  FOR ALL
  TO relay_app
  USING (workspace_id = current_setting('relay.workspace_id', true)::uuid);

CREATE POLICY workspace_isolation ON activity_log
  FOR ALL
  TO relay_app
  USING (workspace_id = current_setting('relay.workspace_id', true)::uuid);