-- Create auth_settings table for admin authentication
CREATE TABLE IF NOT EXISTS auth_settings (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default admin account (email: admin@library.com, password: admin123)
INSERT INTO auth_settings (email, password_hash) 
VALUES ('admin@library.com', 'admin123')
ON CONFLICT (email) DO NOTHING;

-- Update existing reading status values from 'mutolaadam' to 'mutolaada'
UPDATE books SET reading_status = 'mutolaada' WHERE reading_status = 'mutolaadam';
