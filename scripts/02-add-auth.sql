-- Create auth table for storing the owner's password
CREATE TABLE IF NOT EXISTS auth_settings (
  id SERIAL PRIMARY KEY,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default password (will be set via UI)
INSERT INTO auth_settings (password_hash) VALUES ('admin') ON CONFLICT DO NOTHING;
