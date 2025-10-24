/*
  # Church Member Management System Database Schema

  ## Overview
  This migration creates a comprehensive church member management system with:
  - Member profiles and contact information
  - Giving/donation tracking with detailed records
  - Certificate tracking for member achievements and credentials

  ## New Tables

  ### 1. `members`
  Stores comprehensive member information including personal details and contact info.
  - `id` (uuid, primary key) - Unique identifier for each member
  - `first_name` (text) - Member's first name
  - `last_name` (text) - Member's last name
  - `email` (text, unique) - Email address for communication
  - `phone` (text) - Contact phone number
  - `address` (text) - Physical address
  - `date_of_birth` (date) - Birth date for age tracking
  - `membership_date` (date) - Date when member joined the church
  - `membership_status` (text) - Current status: active, inactive, honorary
  - `photo_url` (text) - Profile photo URL
  - `notes` (text) - Additional notes about the member
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 2. `giving_records`
  Tracks all donations and contributions from members.
  - `id` (uuid, primary key) - Unique identifier for each giving record
  - `member_id` (uuid, foreign key) - Reference to members table
  - `amount` (numeric) - Donation amount
  - `currency` (text) - Currency code (default: USD)
  - `giving_date` (date) - Date of the donation
  - `giving_type` (text) - Type: tithe, offering, pledge, special, other
  - `payment_method` (text) - Method: cash, check, card, bank_transfer, online
  - `reference_number` (text) - Transaction/check reference number
  - `notes` (text) - Additional notes about the donation
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 3. `certificates`
  Manages certificates awarded to members for various achievements and training.
  - `id` (uuid, primary key) - Unique identifier for each certificate
  - `member_id` (uuid, foreign key) - Reference to members table
  - `certificate_name` (text) - Name/title of the certificate
  - `certificate_type` (text) - Type: baptism, membership, training, ordination, volunteer, other
  - `issue_date` (date) - Date certificate was issued
  - `expiry_date` (date) - Expiration date (if applicable)
  - `issued_by` (text) - Person or authority who issued the certificate
  - `certificate_number` (text) - Unique certificate identification number
  - `notes` (text) - Additional details about the certificate
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ## Security

  ### Row Level Security (RLS)
  - All tables have RLS enabled for data protection
  - Policies restrict access to authenticated users only
  - Each table has separate policies for SELECT, INSERT, UPDATE, and DELETE operations
  - All authenticated users can perform CRUD operations (suitable for church staff access)

  ## Indexes
  - Email index on members for quick lookups
  - Member ID indexes on giving_records and certificates for efficient queries
  - Date indexes for reporting and filtering

  ## Important Notes
  1. All tables use UUID for primary keys for better security and scalability
  2. Timestamps are automatically managed with triggers
  3. Foreign key constraints ensure data integrity
  4. Default values are set for enums and timestamps
  5. RLS is restrictive - only authenticated users (church staff) can access data
*/

-- Create members table
CREATE TABLE IF NOT EXISTS members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name text NOT NULL,
  last_name text NOT NULL,
  email text UNIQUE,
  phone text,
  address text,
  date_of_birth date,
  membership_date date DEFAULT CURRENT_DATE,
  membership_status text DEFAULT 'active' CHECK (membership_status IN ('active', 'inactive', 'honorary')),
  photo_url text,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create giving_records table
CREATE TABLE IF NOT EXISTS giving_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id uuid NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  amount numeric(10, 2) NOT NULL CHECK (amount >= 0),
  currency text DEFAULT 'USD',
  giving_date date DEFAULT CURRENT_DATE,
  giving_type text DEFAULT 'offering' CHECK (giving_type IN ('tithe', 'offering', 'pledge', 'special', 'other')),
  payment_method text DEFAULT 'cash' CHECK (payment_method IN ('cash', 'check', 'card', 'bank_transfer', 'online')),
  reference_number text,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create certificates table
CREATE TABLE IF NOT EXISTS certificates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id uuid NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  certificate_name text NOT NULL,
  certificate_type text DEFAULT 'other' CHECK (certificate_type IN ('baptism', 'membership', 'training', 'ordination', 'volunteer', 'other')),
  issue_date date DEFAULT CURRENT_DATE,
  expiry_date date,
  issued_by text,
  certificate_number text,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_members_email ON members(email);
CREATE INDEX IF NOT EXISTS idx_members_status ON members(membership_status);
CREATE INDEX IF NOT EXISTS idx_giving_member_id ON giving_records(member_id);
CREATE INDEX IF NOT EXISTS idx_giving_date ON giving_records(giving_date);
CREATE INDEX IF NOT EXISTS idx_certificates_member_id ON certificates(member_id);
CREATE INDEX IF NOT EXISTS idx_certificates_issue_date ON certificates(issue_date);

-- Create function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for automatic timestamp updates
DROP TRIGGER IF EXISTS update_members_updated_at ON members;
CREATE TRIGGER update_members_updated_at
  BEFORE UPDATE ON members
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_giving_records_updated_at ON giving_records;
CREATE TRIGGER update_giving_records_updated_at
  BEFORE UPDATE ON giving_records
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_certificates_updated_at ON certificates;
CREATE TRIGGER update_certificates_updated_at
  BEFORE UPDATE ON certificates
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security
ALTER TABLE members ENABLE ROW LEVEL SECURITY;
ALTER TABLE giving_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE certificates ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for members table
CREATE POLICY "Authenticated users can view members"
  ON members FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert members"
  ON members FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update members"
  ON members FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete members"
  ON members FOR DELETE
  TO authenticated
  USING (true);

-- Create RLS policies for giving_records table
CREATE POLICY "Authenticated users can view giving records"
  ON giving_records FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert giving records"
  ON giving_records FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update giving records"
  ON giving_records FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete giving records"
  ON giving_records FOR DELETE
  TO authenticated
  USING (true);

-- Create RLS policies for certificates table
CREATE POLICY "Authenticated users can view certificates"
  ON certificates FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert certificates"
  ON certificates FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update certificates"
  ON certificates FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete certificates"
  ON certificates FOR DELETE
  TO authenticated
  USING (true);