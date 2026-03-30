-- 1. Grant base table permissions to the application role
GRANT SELECT, INSERT, UPDATE, DELETE ON messages TO relay_app;

-- 2. Enable strict PostgreSQL Row Level Security on the new table
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- 3. Enforce the tenant isolation policy mirroring other tables
CREATE POLICY "tenant_isolation_messages" ON messages
  FOR ALL
  TO relay_app
  USING (workspace_id = current_setting('relay.workspace_id', true)::uuid);
