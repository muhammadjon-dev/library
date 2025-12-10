-- Create books table
CREATE TABLE IF NOT EXISTS books (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  author VARCHAR(255) NOT NULL,
  isbn VARCHAR(20) UNIQUE,
  genre VARCHAR(100),
  description TEXT,
  pages INTEGER,
  published_year INTEGER,
  cover_image_url VARCHAR(500),
  reading_status VARCHAR(50) DEFAULT 'to-read', -- to-read, reading, completed
  rating INTEGER, -- 1-5 stars
  notes TEXT,
  date_started DATE,
  date_completed DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index for faster searches
CREATE INDEX idx_books_title ON books(title);
CREATE INDEX idx_books_author ON books(author);
CREATE INDEX idx_books_genre ON books(genre);
CREATE INDEX idx_books_status ON books(reading_status);

-- Create reading_log table for tracking reading progress
CREATE TABLE IF NOT EXISTS reading_log (
  id SERIAL PRIMARY KEY,
  book_id INTEGER NOT NULL REFERENCES books(id) ON DELETE CASCADE,
  pages_read INTEGER,
  log_date DATE DEFAULT CURRENT_DATE,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_reading_log_book_id ON reading_log(book_id);
