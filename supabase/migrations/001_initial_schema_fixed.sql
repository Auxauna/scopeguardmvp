-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Projects table
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  gc_name TEXT NOT NULL,
  bid_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'processing', 'ready_for_review', 'complete')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Bid Sets table (uploaded PDFs)
CREATE TABLE IF NOT EXISTS bid_sets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  blob_url TEXT NOT NULL,
  file_size BIGINT NOT NULL,
  uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Mock parsed data table (simulates Azure extraction)
CREATE TABLE IF NOT EXISTS mock_parsed_data (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  div14_specs JSONB NOT NULL DEFAULT '{}'::jsonb,
  s_sheets_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Diff findings table (comparison results)
CREATE TABLE IF NOT EXISTS diff_findings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  finding_type TEXT NOT NULL CHECK (finding_type IN ('VERIFIED_CLAIM', 'SILENT_CREEP')),
  spec_requirement TEXT NOT NULL,
  actual_value TEXT NOT NULL,
  discrepancy TEXT NOT NULL,
  severity TEXT NOT NULL CHECK (severity IN ('HIGH', 'MEDIUM', 'LOW')),
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'ACCEPTED', 'REJECTED')),
  notes TEXT,
  human_reviewed_at TIMESTAMP WITH TIME ZONE,
  reviewed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_projects_user_id ON projects(user_id);
CREATE INDEX IF NOT EXISTS idx_bid_sets_project_id ON bid_sets(project_id);
CREATE INDEX IF NOT EXISTS idx_mock_parsed_data_project_id ON mock_parsed_data(project_id);
CREATE INDEX IF NOT EXISTS idx_diff_findings_project_id ON diff_findings(project_id);
CREATE INDEX IF NOT EXISTS idx_diff_findings_status ON diff_findings(status);

-- Row Level Security (RLS) Policies

-- Enable RLS on all tables
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE bid_sets ENABLE ROW LEVEL SECURITY;
ALTER TABLE mock_parsed_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE diff_findings ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist (for re-running migration)
DROP POLICY IF EXISTS "Users can view their own projects" ON projects;
DROP POLICY IF EXISTS "Users can create their own projects" ON projects;
DROP POLICY IF EXISTS "Users can update their own projects" ON projects;
DROP POLICY IF EXISTS "Users can delete their own projects" ON projects;
DROP POLICY IF EXISTS "projects_update_owner" ON projects;
DROP POLICY IF EXISTS "Users can view bid sets for their projects" ON bid_sets;
DROP POLICY IF EXISTS "Users can create bid sets for their projects" ON bid_sets;
DROP POLICY IF EXISTS "bid_sets_update" ON bid_sets;
DROP POLICY IF EXISTS "bid_sets_delete" ON bid_sets;
DROP POLICY IF EXISTS "Users can view parsed data for their projects" ON mock_parsed_data;
DROP POLICY IF EXISTS "Users can create parsed data for their projects" ON mock_parsed_data;
DROP POLICY IF EXISTS "mock_parsed_data_update" ON mock_parsed_data;
DROP POLICY IF EXISTS "mock_parsed_data_delete" ON mock_parsed_data;
DROP POLICY IF EXISTS "Users can view findings for their projects" ON diff_findings;
DROP POLICY IF EXISTS "Users can create findings for their projects" ON diff_findings;
DROP POLICY IF EXISTS "Users can update findings for their projects" ON diff_findings;
DROP POLICY IF EXISTS "diff_findings_delete" ON diff_findings;

-- Projects policies
CREATE POLICY "Users can view their own projects"
  ON projects FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own projects"
  ON projects FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own projects"
  ON projects FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own projects"
  ON projects FOR DELETE
  USING (auth.uid() = user_id);

-- Bid Sets policies
CREATE POLICY "Users can view bid sets for their projects"
  ON bid_sets FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = bid_sets.project_id
      AND projects.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create bid sets for their projects"
  ON bid_sets FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = bid_sets.project_id
      AND projects.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update bid sets for their projects"
  ON bid_sets FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = bid_sets.project_id
      AND projects.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete bid sets for their projects"
  ON bid_sets FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = bid_sets.project_id
      AND projects.user_id = auth.uid()
    )
  );

-- Mock parsed data policies
CREATE POLICY "Users can view parsed data for their projects"
  ON mock_parsed_data FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = mock_parsed_data.project_id
      AND projects.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create parsed data for their projects"
  ON mock_parsed_data FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = mock_parsed_data.project_id
      AND projects.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update parsed data for their projects"
  ON mock_parsed_data FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = mock_parsed_data.project_id
      AND projects.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete parsed data for their projects"
  ON mock_parsed_data FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = mock_parsed_data.project_id
      AND projects.user_id = auth.uid()
    )
  );

-- Diff findings policies
CREATE POLICY "Users can view findings for their projects"
  ON diff_findings FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = diff_findings.project_id
      AND projects.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create findings for their projects"
  ON diff_findings FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = diff_findings.project_id
      AND projects.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update findings for their projects"
  ON diff_findings FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = diff_findings.project_id
      AND projects.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete findings for their projects"
  ON diff_findings FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = diff_findings.project_id
      AND projects.user_id = auth.uid()
    )
  );

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to auto-update updated_at on projects
DROP TRIGGER IF EXISTS update_projects_updated_at ON projects;
CREATE TRIGGER update_projects_updated_at
  BEFORE UPDATE ON projects
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

