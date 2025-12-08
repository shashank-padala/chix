-- Chix Content Creation Tool - Supabase Schema
-- Run this SQL in your Supabase SQL Editor

-- Create content_history table
CREATE TABLE IF NOT EXISTS content_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  context TEXT NOT NULL,
  channel TEXT NOT NULL,
  tone TEXT NOT NULL,
  generated_content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_content_history_user_id ON content_history(user_id);
CREATE INDEX IF NOT EXISTS idx_content_history_created_at ON content_history(created_at DESC);

-- Enable Row Level Security
ALTER TABLE content_history ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
-- Policy: Users can only read their own content
CREATE POLICY "Users can view their own content"
  ON content_history
  FOR SELECT
  USING (auth.uid() = user_id);

-- Policy: Users can only insert their own content
CREATE POLICY "Users can insert their own content"
  ON content_history
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can only update their own content
CREATE POLICY "Users can update their own content"
  ON content_history
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can only delete their own content
CREATE POLICY "Users can delete their own content"
  ON content_history
  FOR DELETE
  USING (auth.uid() = user_id);

