-- Create tables for the CERTIFIED platform

-- Organizations table
CREATE TABLE IF NOT EXISTS organizations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  logo_url TEXT,
  address TEXT,
  phone TEXT,
  website TEXT
);

-- Certificate templates table
CREATE TABLE IF NOT EXISTS certificate_templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  name TEXT NOT NULL,
  template_html TEXT NOT NULL,
  preview_image_url TEXT
);

-- Programs table
CREATE TABLE IF NOT EXISTS programs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  report_type TEXT NOT NULL CHECK (report_type IN ('daily', 'final')),
  cbt_question_count INTEGER NOT NULL,
  certificate_template_id UUID NOT NULL REFERENCES certificate_templates(id),
  is_active BOOLEAN DEFAULT TRUE
);

-- Employees table
CREATE TABLE IF NOT EXISTS employees (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT,
  position TEXT,
  profile_image_url TEXT
);

-- Program employees junction table
CREATE TABLE IF NOT EXISTS program_employees (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  program_id UUID NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
  employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'enrolled' CHECK (status IN ('enrolled', 'completed', 'failed')),
  grade NUMERIC,
  certificate_url TEXT,
  UNIQUE(program_id, employee_id)
);

-- Reports table
CREATE TABLE IF NOT EXISTS reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  program_id UUID NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
  employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  file_url TEXT,
  submission_date TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- CBT tests table
CREATE TABLE IF NOT EXISTS cbt_tests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  program_id UUID NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
  employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  start_time TIMESTAMP WITH TIME ZONE,
  end_time TIMESTAMP WITH TIME ZONE,
  score NUMERIC,
  total_questions INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed')),
  UNIQUE(program_id, employee_id)
);

-- CBT questions table
CREATE TABLE IF NOT EXISTS cbt_questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  program_id UUID NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  options JSONB NOT NULL,
  correct_answer TEXT NOT NULL
);

-- CBT responses table
CREATE TABLE IF NOT EXISTS cbt_responses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  cbt_test_id UUID NOT NULL REFERENCES cbt_tests(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES cbt_questions(id) ON DELETE CASCADE,
  selected_answer TEXT NOT NULL,
  is_correct BOOLEAN NOT NULL
);

-- Create RLS policies

-- Enable Row Level Security
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE program_employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE cbt_tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE cbt_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE cbt_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE certificate_templates ENABLE ROW LEVEL SECURITY;

-- Create default certificate templates
INSERT INTO certificate_templates (name, template_html, preview_image_url)
VALUES 
('Standard', '<div class="certificate"><h1>Certificate of Completion</h1><p>This is to certify that</p><h2>{{name}}</h2><p>has successfully completed</p><h3>{{program}}</h3><p>on {{date}}</p><div class="signature">{{organization}}</div></div>', NULL),
('Professional', '<div class="certificate professional"><div class="header"><h1>Certificate of Achievement</h1></div><div class="content"><p>This certifies that</p><h2>{{name}}</h2><p>has successfully completed the program</p><h3>{{program}}</h3><p>with a grade of {{grade}}%</p><p>on {{date}}</p></div><div class="footer"><div class="signature">{{organization}}</div></div></div>', NULL),
('Executive', '<div class="certificate executive"><div class="border"><div class="header"><h1>Certificate of Excellence</h1></div><div class="content"><p>This is to certify that</p><h2>{{name}}</h2><p>has demonstrated exceptional performance in</p><h3>{{program}}</h3><p>Completed on {{date}} with a grade of {{grade}}%</p></div><div class="footer"><div class="signature">{{organization}}</div><div class="seal"></div></div></div></div>', NULL);

-- Create extension for UUID generation if not exists
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";