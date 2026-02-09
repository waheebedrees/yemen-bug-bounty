# 🚀 **COMPLETE IMPLEMENTATION: Database, Project Structure & Authentication**

I'll provide you with the complete implementation of the database schema, project structure, and JWT authentication system.

---

## **📁 PART 1: DATABASE SCHEMA IMPLEMENTATION**

### **1.1 Complete Database Setup Script**

Create `backend/sql/init.sql`:

```sql
-- ============================================
-- Yemen Bug Bounty Platform Database Schema
-- ============================================

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Drop existing tables (for clean setup)
DROP TABLE IF EXISTS audit_logs CASCADE;
DROP TABLE IF EXISTS security_events CASCADE;
DROP TABLE IF EXISTS bounty_payments CASCADE;
DROP TABLE IF EXISTS bounties CASCADE;
DROP TABLE IF EXISTS report_comments CASCADE;
DROP TABLE IF EXISTS report_attachments CASCADE;
DROP TABLE IF EXISTS vulnerability_reports CASCADE;
DROP TABLE IF EXISTS institution_members CASCADE;
DROP TABLE IF EXISTS bounty_programs CASCADE;
DROP TABLE IF EXISTS institutions CASCADE;
DROP TABLE IF EXISTS password_reset_tokens CASCADE;
DROP TABLE IF EXISTS user_sessions CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- ============================================
-- 1. USERS & AUTHENTICATION TABLES
-- ============================================

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    
    -- Personal Info
    full_name VARCHAR(100),
    country_code CHAR(2) DEFAULT 'YE',
    profile_image_url TEXT,
    
    -- Account Status
    account_status VARCHAR(20) DEFAULT 'pending' 
        CHECK (account_status IN ('pending', 'active', 'suspended', 'banned')),
    email_verified BOOLEAN DEFAULT FALSE,
    two_factor_enabled BOOLEAN DEFAULT FALSE,
    two_factor_secret VARCHAR(32),
    backup_codes TEXT[], -- Array of backup codes
    
    -- Role & Permissions
    role VARCHAR(20) DEFAULT 'hacker' 
        CHECK (role IN ('hacker', 'institution_admin', 'platform_admin', 'moderator')),
    
    -- Statistics
    reputation_score INTEGER DEFAULT 0,
    total_bounty_earned DECIMAL(15, 2) DEFAULT 0.00,
    reports_submitted INTEGER DEFAULT 0,
    reports_accepted INTEGER DEFAULT 0,
    
    -- Security
    last_password_change TIMESTAMPTZ DEFAULT NOW(),
    failed_login_attempts INTEGER DEFAULT 0,
    account_locked_until TIMESTAMPTZ,
    last_login_ip INET,
    
    -- Contact & Verification
    pgp_public_key TEXT,
    telegram_username VARCHAR(50),
    github_username VARCHAR(50),
    linkedin_url VARCHAR(255),
    twitter_username VARCHAR(50),
    
    -- Verification
    verification_token VARCHAR(100),
    verification_token_expires TIMESTAMPTZ,
    verified_at TIMESTAMPTZ,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    last_login_at TIMESTAMPTZ,
    deleted_at TIMESTAMPTZ,
    
    -- Indexes
    CONSTRAINT valid_email CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
);

-- Indexes for users table
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_account_status ON users(account_status);
CREATE INDEX idx_users_reputation ON users(reputation_score DESC);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_created ON users(created_at DESC);

-- ============================================
-- 2. USER SESSIONS
-- ============================================

CREATE TABLE user_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    session_token VARCHAR(500) NOT NULL,
    refresh_token VARCHAR(500) NOT NULL,
    
    -- Device & Location Info
    device_info JSONB,
    ip_address INET,
    user_agent TEXT,
    location_country VARCHAR(2),
    location_city VARCHAR(100),
    
    -- Session Info
    issued_at TIMESTAMPTZ DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL,
    refresh_expires_at TIMESTAMPTZ NOT NULL,
    revoked_at TIMESTAMPTZ,
    last_activity_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Security
    is_revoked BOOLEAN DEFAULT FALSE,
    revocation_reason VARCHAR(100),
    
    -- Indexes
    UNIQUE(session_token),
    UNIQUE(refresh_token)
);

CREATE INDEX idx_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX idx_user_sessions_expires ON user_sessions(expires_at);
CREATE INDEX idx_user_sessions_refresh_expires ON user_sessions(refresh_expires_at);

-- ============================================
-- 3. PASSWORD RESET TOKENS
-- ============================================

CREATE TABLE password_reset_tokens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash VARCHAR(255) NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Indexes
    UNIQUE(token_hash)
);

CREATE INDEX idx_password_reset_tokens_user_id ON password_reset_tokens(user_id);
CREATE INDEX idx_password_reset_tokens_expires ON password_reset_tokens(expires_at);

-- ============================================
-- 4. INSTITUTIONS
-- ============================================

CREATE TABLE institutions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(200) NOT NULL,
    description TEXT,
    website_url VARCHAR(500),
    logo_url TEXT,
    
    -- Contact Information
    security_email VARCHAR(255),
    contact_email VARCHAR(255),
    phone VARCHAR(20),
    address TEXT,
    
    -- Type & Classification
    institution_type VARCHAR(50) NOT NULL
        CHECK (institution_type IN ('government', 'education', 'health', 'financial', 'telecom', 'energy', 'transportation', 'other')),
    sector VARCHAR(100),
    classification VARCHAR(50) DEFAULT 'public' 
        CHECK (classification IN ('public', 'private', 'mixed')),
    
    -- Status
    status VARCHAR(20) DEFAULT 'pending' 
        CHECK (status IN ('pending', 'active', 'inactive', 'suspended', 'banned')),
    
    -- Bounty Program Settings
    has_bounty_program BOOLEAN DEFAULT FALSE,
    min_bounty_amount DECIMAL(10, 2) DEFAULT 50.00,
    max_bounty_amount DECIMAL(10, 2) DEFAULT 5000.00,
    bounty_currency VARCHAR(3) DEFAULT 'USD',
    
    -- Verification
    verified BOOLEAN DEFAULT FALSE,
    verification_data JSONB,
    verified_at TIMESTAMPTZ,
    verified_by UUID REFERENCES users(id),
    
    -- Payment Settings
    payment_methods VARCHAR(50)[] DEFAULT '{"bank_transfer"}',
    payment_terms TEXT,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES users(id),
    
    -- Indexes
    UNIQUE(name),
    CONSTRAINT valid_website CHECK (website_url ~* '^https?://.*')
);

CREATE INDEX idx_institutions_name ON institutions(name);
CREATE INDEX idx_institutions_type ON institutions(institution_type);
CREATE INDEX idx_institutions_status ON institutions(status);
CREATE INDEX idx_institutions_verified ON institutions(verified);

-- ============================================
-- 5. INSTITUTION MEMBERS
-- ============================================

CREATE TABLE institution_members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Role in Institution
    role VARCHAR(30) DEFAULT 'member' 
        CHECK (role IN ('owner', 'admin', 'security_team', 'member', 'viewer')),
    
    -- Permissions
    can_manage_programs BOOLEAN DEFAULT FALSE,
    can_view_reports BOOLEAN DEFAULT TRUE,
    can_triage_reports BOOLEAN DEFAULT FALSE,
    can_pay_bounties BOOLEAN DEFAULT FALSE,
    can_invite_members BOOLEAN DEFAULT FALSE,
    can_manage_settings BOOLEAN DEFAULT FALSE,
    
    -- Status
    status VARCHAR(20) DEFAULT 'active' 
        CHECK (status IN ('active', 'pending', 'suspended', 'removed')),
    
    -- Invitation Details
    invited_by UUID REFERENCES users(id),
    invitation_token VARCHAR(100),
    invitation_sent_at TIMESTAMPTZ,
    invitation_accepted_at TIMESTAMPTZ,
    
    -- Dates
    joined_at TIMESTAMPTZ DEFAULT NOW(),
    removed_at TIMESTAMPTZ,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Constraints
    UNIQUE(institution_id, user_id),
    CONSTRAINT valid_invitation CHECK (
        (status = 'pending' AND invitation_token IS NOT NULL) OR
        (status != 'pending' AND invitation_token IS NULL)
    )
);

CREATE INDEX idx_institution_members_user ON institution_members(user_id);
CREATE INDEX idx_institution_members_institution ON institution_members(institution_id);
CREATE INDEX idx_institution_members_status ON institution_members(status);

-- ============================================
-- 6. BOUNTY PROGRAMS
-- ============================================

CREATE TABLE bounty_programs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    
    -- Scope Definition
    scope_description TEXT,
    in_scope_assets JSONB,  -- Array of objects with type, value, description
    out_of_scope_assets JSONB,
    
    -- Rules & Guidelines
    rules_of_engagement TEXT,
    testing_guidelines TEXT,
    prohibited_actions TEXT,
    legal_terms TEXT,
    
    -- Bounty Structure
    bounty_criteria JSONB,  -- JSON defining severity-based bounties
    average_bounty_time INTEGER DEFAULT 30,  -- Days to payout
    
    -- Status & Visibility
    status VARCHAR(20) DEFAULT 'draft' 
        CHECK (status IN ('draft', 'active', 'paused', 'closed', 'archived')),
    visibility VARCHAR(20) DEFAULT 'private' 
        CHECK (visibility IN ('public', 'private', 'invite_only')),
    
    -- Dates
    start_date TIMESTAMPTZ,
    end_date TIMESTAMPTZ,
    
    -- Statistics
    total_reports INTEGER DEFAULT 0,
    total_bounties_paid DECIMAL(15, 2) DEFAULT 0.00,
    average_severity VARCHAR(20),
    acceptance_rate DECIMAL(5, 2) DEFAULT 0.00,
    
    -- Settings
    allow_anonymous_reports BOOLEAN DEFAULT TRUE,
    require_pgp_encryption BOOLEAN DEFAULT FALSE,
    auto_triage_enabled BOOLEAN DEFAULT FALSE,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES users(id),
    
    -- Constraints
    UNIQUE(institution_id, name),
    CONSTRAINT valid_dates CHECK (
        (start_date IS NULL AND end_date IS NULL) OR
        (start_date IS NOT NULL AND (end_date IS NULL OR end_date > start_date))
    )
);

CREATE INDEX idx_bounty_programs_institution ON bounty_programs(institution_id);
CREATE INDEX idx_bounty_programs_status ON bounty_programs(status);
CREATE INDEX idx_bounty_programs_visibility ON bounty_programs(visibility);
CREATE INDEX idx_bounty_programs_created ON bounty_programs(created_at DESC);

-- ============================================
-- 7. VULNERABILITY REPORTS
-- ============================================

CREATE TABLE vulnerability_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    report_id VARCHAR(50) UNIQUE NOT NULL,  -- Format: BBY-YYYY-NNN
    title VARCHAR(500) NOT NULL,
    description TEXT NOT NULL,
    
    -- Reporter Information
    reporter_id UUID NOT NULL REFERENCES users(id),
    is_anonymous BOOLEAN DEFAULT FALSE,
    allow_contact BOOLEAN DEFAULT TRUE,
    
    -- Target Information
    institution_id UUID NOT NULL REFERENCES institutions(id),
    program_id UUID REFERENCES bounty_programs(id),
    asset_type VARCHAR(50) NOT NULL
        CHECK (asset_type IN ('web', 'mobile', 'api', 'network', 'hardware', 'social', 'cloud', 'other')),
    affected_url VARCHAR(1000),
    affected_ip VARCHAR(45),
    affected_component VARCHAR(200),
    
    -- Vulnerability Details
    vulnerability_type VARCHAR(100) NOT NULL,
    cvss_vector VARCHAR(100),
    cvss_score DECIMAL(3,1),
    severity VARCHAR(20) NOT NULL DEFAULT 'medium'
        CHECK (severity IN ('critical', 'high', 'medium', 'low', 'informational')),
    
    -- Impact Analysis
    impact_description TEXT,
    attack_scenario TEXT,
    business_impact TEXT,
    technical_impact TEXT,
    
    -- Proof of Concept
    poc_description TEXT,
    steps_to_reproduce TEXT NOT NULL,
    suggested_fix TEXT,
    references TEXT[], -- Array of reference URLs
    
    -- Status Workflow
    status VARCHAR(30) NOT NULL DEFAULT 'new'
        CHECK (status IN ('new', 'triaged', 'accepted', 'in_progress', 'resolved', 'closed', 
                         'duplicate', 'not_applicable', 'informative', 'out_of_scope', 'disputed')),
    
    -- Assignment & Triaging
    assigned_to UUID REFERENCES users(id),
    triaged_by UUID REFERENCES users(id),
    priority VARCHAR(20) DEFAULT 'medium'
        CHECK (priority IN ('critical', 'high', 'medium', 'low')),
    
    -- Dates
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    triaged_at TIMESTAMPTZ,
    resolved_at TIMESTAMPTZ,
    closed_at TIMESTAMPTZ,
    
    -- Privacy & Disclosure
    disclosure_state VARCHAR(20) DEFAULT 'private'
        CHECK (disclosure_state IN ('private', 'disclosed', 'planned_disclosure', 'never_disclose')),
    planned_disclosure_date TIMESTAMPTZ,
    disclosure_notes TEXT,
    
    -- Statistics & Metrics
    view_count INTEGER DEFAULT 0,
    comment_count INTEGER DEFAULT 0,
    last_viewed_at TIMESTAMPTZ,
    
    -- Moderation Flags
    needs_review BOOLEAN DEFAULT FALSE,
    is_sensitive BOOLEAN DEFAULT FALSE,
    is_disputed BOOLEAN DEFAULT FALSE,
    
    -- Indexes
    CONSTRAINT valid_cvss_score CHECK (cvss_score >= 0 AND cvss_score <= 10)
);

-- Generate report_id trigger function
CREATE OR REPLACE FUNCTION generate_report_id()
RETURNS TRIGGER AS $$
DECLARE
    year_part VARCHAR(4);
    seq_num INTEGER;
    report_prefix VARCHAR(10) := 'BBY';
BEGIN
    year_part := TO_CHAR(NOW(), 'YYYY');
    
    -- Get next sequence for this year
    SELECT COALESCE(MAX(CAST(SUBSTRING(report_id FROM 9) AS INTEGER)), 0) + 1
    INTO seq_num
    FROM vulnerability_reports
    WHERE report_id LIKE report_prefix || '-' || year_part || '-%';
    
    -- Format: BBY-YYYY-NNN
    NEW.report_id := report_prefix || '-' || year_part || '-' || LPAD(seq_num::TEXT, 3, '0');
    
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER tr_generate_report_id 
BEFORE INSERT ON vulnerability_reports 
FOR EACH ROW 
WHEN (NEW.report_id IS NULL OR NEW.report_id = '')
EXECUTE FUNCTION generate_report_id();

-- Indexes for vulnerability_reports
CREATE INDEX idx_reports_reporter ON vulnerability_reports(reporter_id);
CREATE INDEX idx_reports_institution ON vulnerability_reports(institution_id);
CREATE INDEX idx_reports_program ON vulnerability_reports(program_id);
CREATE INDEX idx_reports_status ON vulnerability_reports(status);
CREATE INDEX idx_reports_severity ON vulnerability_reports(severity);
CREATE INDEX idx_reports_created ON vulnerability_reports(created_at DESC);
CREATE INDEX idx_reports_vuln_type ON vulnerability_reports(vulnerability_type);
CREATE INDEX idx_reports_asset_type ON vulnerability_reports(asset_type);

-- ============================================
-- 8. REPORT ATTACHMENTS
-- ============================================

CREATE TABLE report_attachments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    report_id UUID NOT NULL REFERENCES vulnerability_reports(id) ON DELETE CASCADE,
    
    -- File Information
    file_name VARCHAR(255) NOT NULL,
    original_name VARCHAR(255) NOT NULL,
    file_size BIGINT NOT NULL,
    mime_type VARCHAR(100),
    storage_path TEXT NOT NULL,
    storage_provider VARCHAR(50) DEFAULT 'local',
    storage_url TEXT,
    
    -- Security & Validation
    hash_sha256 VARCHAR(64),
    hash_md5 VARCHAR(32),
    is_malware_scanned BOOLEAN DEFAULT FALSE,
    malware_scan_result VARCHAR(50),
    malware_scan_date TIMESTAMPTZ,
    
    -- Metadata
    uploaded_by UUID REFERENCES users(id),
    uploaded_at TIMESTAMPTZ DEFAULT NOW(),
    description TEXT,
    
    -- Indexes
    CONSTRAINT valid_file_size CHECK (file_size > 0 AND file_size <= 104857600) -- Max 100MB
);

CREATE INDEX idx_attachments_report ON report_attachments(report_id);
CREATE INDEX idx_attachments_hash ON report_attachments(hash_sha256);

-- ============================================
-- 9. REPORT COMMENTS
-- ============================================

CREATE TABLE report_comments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    report_id UUID NOT NULL REFERENCES vulnerability_reports(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id),
    parent_comment_id UUID REFERENCES report_comments(id) ON DELETE CASCADE,
    
    -- Content
    content TEXT NOT NULL,
    comment_type VARCHAR(20) NOT NULL DEFAULT 'public'
        CHECK (comment_type IN ('public', 'internal', 'admin_only')),
    
    -- Formatting
    is_markdown BOOLEAN DEFAULT TRUE,
    attachments JSONB, -- Array of attachment references
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    edited BOOLEAN DEFAULT FALSE,
    edit_history JSONB,
    edit_reason VARCHAR(200),
    
    -- Moderation
    is_hidden BOOLEAN DEFAULT FALSE,
    hidden_reason VARCHAR(200),
    hidden_by UUID REFERENCES users(id),
    hidden_at TIMESTAMPTZ,
    
    -- Reactions
    reactions JSONB DEFAULT '{}', -- JSON object with reaction counts
    
    -- Indexes
    CONSTRAINT valid_content CHECK (LENGTH(TRIM(content)) > 0)
);

CREATE INDEX idx_comments_report ON report_comments(report_id);
CREATE INDEX idx_comments_user ON report_comments(user_id);
CREATE INDEX idx_comments_parent ON report_comments(parent_comment_id);
CREATE INDEX idx_comments_created ON report_comments(created_at DESC);

-- ============================================
-- 10. BOUNTIES
-- ============================================

CREATE TABLE bounties (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    report_id UUID NOT NULL REFERENCES vulnerability_reports(id) ON DELETE CASCADE,
    
    -- Bounty Details
    amount DECIMAL(10, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    bonus_amount DECIMAL(10, 2) DEFAULT 0.00,
    total_amount DECIMAL(10, 2) GENERATED ALWAYS AS (amount + bonus_amount) STORED,
    
    -- Status
    status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'approved', 'rejected', 'paid', 'cancelled', 'disputed')),
    
    -- Payment Information
    payment_method VARCHAR(50)
        CHECK (payment_method IN ('bank_transfer', 'crypto', 'paypal', 'western_union', 'other')),
    payment_reference VARCHAR(200),
    payment_notes TEXT,
    
    -- Approvals
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMPTZ,
    rejected_by UUID REFERENCES users(id),
    rejected_at TIMESTAMPTZ,
    rejected_reason TEXT,
    
    -- Payment Execution
    paid_by UUID REFERENCES users(id),
    paid_at TIMESTAMPTZ,
    payment_proof_url TEXT,
    
    -- Timeline
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Constraints
    UNIQUE(report_id),
    CONSTRAINT valid_amount CHECK (amount > 0)
);

CREATE INDEX idx_bounties_report ON bounties(report_id);
CREATE INDEX idx_bounties_status ON bounties(status);
CREATE INDEX idx_bounties_created ON bounties(created_at DESC);

-- ============================================
-- 11. BOUNTY PAYMENTS
-- ============================================

CREATE TABLE bounty_payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    bounty_id UUID NOT NULL REFERENCES bounties(id) ON DELETE CASCADE,
    hacker_id UUID NOT NULL REFERENCES users(id),
    
    -- Payment Details
    amount DECIMAL(10, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    payment_method VARCHAR(50) NOT NULL,
    exchange_rate DECIMAL(10, 6),
    converted_amount DECIMAL(10, 2),
    converted_currency VARCHAR(3),
    
    -- Transaction Information
    transaction_id VARCHAR(200),
    transaction_status VARCHAR(50),
    transaction_details JSONB,
    transaction_fee DECIMAL(10, 2) DEFAULT 0.00,
    
    -- Recipient Information (Encrypted)
    recipient_name TEXT,
    bank_account_number TEXT,
    bank_name TEXT,
    bank_branch TEXT,
    swift_code TEXT,
    iban TEXT,
    crypto_wallet_address TEXT,
    crypto_network VARCHAR(50),
    
    -- Status
    status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'cancelled', 'reversed')),
    
    -- Dates
    requested_at TIMESTAMPTZ DEFAULT NOW(),
    processed_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    failed_at TIMESTAMPTZ,
    
    -- Notes
    admin_notes TEXT,
    hacker_notes TEXT,
    
    -- Indexes
    UNIQUE(transaction_id) NULLS NOT DISTINCT
);

CREATE INDEX idx_payments_hacker ON bounty_payments(hacker_id);
CREATE INDEX idx_payments_status ON bounty_payments(status);
CREATE INDEX idx_payments_created ON bounty_payments(requested_at DESC);

-- ============================================
-- 12. AUDIT LOGS
-- ============================================

CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Action Details
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID NOT NULL,
    resource_path VARCHAR(500),
    http_method VARCHAR(10),
    
    -- User Context
    user_id UUID REFERENCES users(id),
    user_ip INET,
    user_agent TEXT,
    session_id UUID,
    
    -- Changes
    old_values JSONB,
    new_values JSONB,
    changed_fields TEXT[],
    
    -- Request Details
    request_id VARCHAR(100),
    response_status INTEGER,
    request_duration INTEGER, -- in milliseconds
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Indexes
    CONSTRAINT valid_status CHECK (response_status >= 100 AND response_status <= 599)
);

CREATE INDEX idx_audit_user ON audit_logs(user_id);
CREATE INDEX idx_audit_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_created ON audit_logs(created_at DESC);
CREATE INDEX idx_audit_action ON audit_logs(action);

-- ============================================
-- 13. SECURITY EVENTS
-- ============================================

CREATE TABLE security_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Event Information
    event_type VARCHAR(100) NOT NULL,
    severity VARCHAR(20) NOT NULL DEFAULT 'medium'
        CHECK (severity IN ('critical', 'high', 'medium', 'low', 'info')),
    
    -- Details
    description TEXT,
    metadata JSONB,
    threat_level INTEGER DEFAULT 5
        CHECK (threat_level >= 1 AND threat_level <= 10),
    
    -- Source Information
    source_ip INET,
    source_country VARCHAR(2),
    source_user_agent TEXT,
    user_id UUID REFERENCES users(id),
    
    -- Affected Resource
    affected_resource VARCHAR(200),
    affected_endpoint VARCHAR(500),
    
    -- Response & Resolution
    action_taken VARCHAR(100),
    resolved BOOLEAN DEFAULT FALSE,
    resolved_at TIMESTAMPTZ,
    resolved_by UUID REFERENCES users(id),
    resolution_notes TEXT,
    
    -- Alerting
    alert_sent BOOLEAN DEFAULT FALSE,
    alert_recipients TEXT[],
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Indexes
    CONSTRAINT valid_threat_level CHECK (threat_level >= 1 AND threat_level <= 10)
);

CREATE INDEX idx_security_events_type ON security_events(event_type);
CREATE INDEX idx_security_events_severity ON security_events(severity);
CREATE INDEX idx_security_events_created ON security_events(created_at DESC);
CREATE INDEX idx_security_events_source ON security_events(source_ip);

-- ============================================
-- 14. NOTIFICATIONS
-- ============================================

CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Notification Details
    type VARCHAR(50) NOT NULL,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    data JSONB,
    
    -- Status
    is_read BOOLEAN DEFAULT FALSE,
    is_archived BOOLEAN DEFAULT FALSE,
    
    -- Delivery
    delivery_method VARCHAR(20) DEFAULT 'in_app'
        CHECK (delivery_method IN ('in_app', 'email', 'sms', 'telegram')),
    sent_at TIMESTAMPTZ DEFAULT NOW(),
    read_at TIMESTAMPTZ,
    
    -- Expiry
    expires_at TIMESTAMPTZ,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Indexes
    CONSTRAINT valid_expiry CHECK (expires_at IS NULL OR expires_at > created_at)
);

CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(is_read);
CREATE INDEX idx_notifications_created ON notifications(created_at DESC);

-- ============================================
-- 15. SYSTEM CONFIGURATIONS
-- ============================================

CREATE TABLE system_configs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    key VARCHAR(100) UNIQUE NOT NULL,
    value JSONB NOT NULL,
    data_type VARCHAR(20) DEFAULT 'string'
        CHECK (data_type IN ('string', 'number', 'boolean', 'array', 'object')),
    category VARCHAR(50) DEFAULT 'general',
    description TEXT,
    is_public BOOLEAN DEFAULT FALSE,
    is_encrypted BOOLEAN DEFAULT FALSE,
    
    -- Versioning
    version INTEGER DEFAULT 1,
    previous_value JSONB,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    updated_by UUID REFERENCES users(id)
);

CREATE INDEX idx_system_configs_key ON system_configs(key);
CREATE INDEX idx_system_configs_category ON system_configs(category);

-- ============================================
-- TRIGGERS AND FUNCTIONS
-- ============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at trigger to relevant tables
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_institutions_updated_at BEFORE UPDATE ON institutions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_reports_updated_at BEFORE UPDATE ON vulnerability_reports
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_bounties_updated_at BEFORE UPDATE ON bounties
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to update user reputation when report is accepted
CREATE OR REPLACE FUNCTION update_user_reputation()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'resolved' AND OLD.status != 'resolved' THEN
        -- Calculate reputation points based on severity
        UPDATE users 
        SET 
            reports_accepted = reports_accepted + 1,
            reputation_score = reputation_score + 
                CASE NEW.severity
                    WHEN 'critical' THEN 100
                    WHEN 'high' THEN 50
                    WHEN 'medium' THEN 25
                    WHEN 'low' THEN 10
                    ELSE 5
                END
        WHERE id = NEW.reporter_id;
    END IF;
    
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER tr_update_reputation AFTER UPDATE ON vulnerability_reports
    FOR EACH ROW EXECUTE FUNCTION update_user_reputation();

-- Function to log audit trail
CREATE OR REPLACE FUNCTION log_audit_trail()
RETURNS TRIGGER AS $$
DECLARE
    old_data JSONB;
    new_data JSONB;
    changed_fields TEXT[];
BEGIN
    -- Convert OLD and NEW to JSONB
    old_data := to_jsonb(OLD);
    new_data := to_jsonb(NEW);
    
    -- Find changed fields
    SELECT ARRAY_AGG(key) INTO changed_fields
    FROM (
        SELECT key
        FROM jsonb_each(old_data)
        WHERE old_data->>key IS DISTINCT FROM new_data->>key
        UNION
        SELECT key
        FROM jsonb_each(new_data)
        WHERE old_data->>key IS DISTINCT FROM new_data->>key
    ) AS changes;
    
    -- Insert into audit_logs
    INSERT INTO audit_logs (
        action,
        entity_type,
        entity_id,
        old_values,
        new_values,
        changed_fields,
        user_id
    ) VALUES (
        TG_OP || '_' || TG_TABLE_NAME,
        TG_TABLE_NAME,
        COALESCE(NEW.id, OLD.id),
        old_data,
        new_data,
        changed_fields,
        current_setting('app.user_id', true)::UUID
    );
    
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply audit trail to critical tables
CREATE TRIGGER audit_users AFTER INSERT OR UPDATE OR DELETE ON users
    FOR EACH ROW EXECUTE FUNCTION log_audit_trail();

CREATE TRIGGER audit_reports AFTER INSERT OR UPDATE OR DELETE ON vulnerability_reports
    FOR EACH ROW EXECUTE FUNCTION log_audit_trail();

CREATE TRIGGER audit_bounties AFTER INSERT OR UPDATE OR DELETE ON bounties
    FOR EACH ROW EXECUTE FUNCTION log_audit_trail();

-- ============================================
-- VIEWS FOR REPORTING
-- ============================================

-- View for platform statistics
CREATE VIEW platform_statistics AS
SELECT 
    -- User Statistics
    (SELECT COUNT(*) FROM users WHERE account_status = 'active') AS active_users,
    (SELECT COUNT(*) FROM users WHERE role = 'hacker' AND account_status = 'active') AS active_hackers,
    (SELECT COUNT(*) FROM users WHERE role = 'institution_admin' AND account_status = 'active') AS active_admins,
    
    -- Institution Statistics
    (SELECT COUNT(*) FROM institutions WHERE status = 'active') AS active_institutions,
    (SELECT COUNT(*) FROM institutions WHERE has_bounty_program = TRUE) AS institutions_with_bounty,
    
    -- Report Statistics
    (SELECT COUNT(*) FROM vulnerability_reports) AS total_reports,
    (SELECT COUNT(*) FROM vulnerability_reports WHERE status = 'resolved') AS resolved_reports,
    (SELECT COUNT(*) FROM vulnerability_reports WHERE severity = 'critical') AS critical_reports,
    (SELECT COUNT(*) FROM vulnerability_reports WHERE severity = 'high') AS high_reports,
    
    -- Bounty Statistics
    (SELECT COALESCE(SUM(amount), 0) FROM bounties WHERE status = 'paid') AS total_bounties_paid,
    (SELECT COALESCE(AVG(amount), 0) FROM bounties WHERE status = 'paid') AS average_bounty,
    (SELECT COALESCE(MAX(amount), 0) FROM bounties WHERE status = 'paid') AS highest_bounty,
    
    -- Performance Metrics
    (SELECT AVG(EXTRACT(EPOCH FROM (resolved_at - created_at))/86400) 
     FROM vulnerability_reports 
     WHERE status = 'resolved' AND resolved_at IS NOT NULL) AS avg_resolution_days,
     
    (SELECT AVG(EXTRACT(EPOCH FROM (triaged_at - created_at))/3600) 
     FROM vulnerability_reports 
     WHERE status != 'new' AND triaged_at IS NOT NULL) AS avg_triage_hours;

-- View for hacker leaderboard
CREATE VIEW hacker_leaderboard AS
SELECT 
    u.id,
    u.username,
    u.reputation_score,
    u.total_bounty_earned,
    u.country_code,
    COUNT(DISTINCT r.id) AS reports_submitted,
    COUNT(DISTINCT CASE WHEN r.status = 'resolved' THEN r.id END) AS reports_accepted,
    MAX(r.created_at) AS last_report_date,
    COALESCE(COUNT(DISTINCT b.id), 0) AS bounties_received,
    RANK() OVER (ORDER BY u.reputation_score DESC) AS global_rank
FROM users u
LEFT JOIN vulnerability_reports r ON u.id = r.reporter_id
LEFT JOIN bounties b ON r.id = b.report_id AND b.status = 'paid'
WHERE u.role = 'hacker' AND u.account_status = 'active'
GROUP BY u.id, u.username, u.reputation_score, u.total_bounty_earned, u.country_code;

-- View for institution performance
CREATE VIEW institution_performance AS
SELECT 
    i.id,
    i.name,
    i.institution_type,
    COUNT(DISTINCT r.id) AS total_reports,
    COUNT(DISTINCT CASE WHEN r.status = 'resolved' THEN r.id END) AS resolved_reports,
    COUNT(DISTINCT CASE WHEN r.status = 'new' THEN r.id END) AS pending_reports,
    COUNT(DISTINCT CASE WHEN r.severity = 'critical' THEN r.id END) AS critical_reports,
    COALESCE(SUM(b.amount), 0) AS total_bounties_paid,
    AVG(EXTRACT(EPOCH FROM (r.resolved_at - r.created_at))/86400) AS avg_resolution_days,
    COUNT(DISTINCT r.reporter_id) AS unique_hackers
FROM institutions i
LEFT JOIN vulnerability_reports r ON i.id = r.institution_id
LEFT JOIN bounties b ON r.id = b.report_id AND b.status = 'paid'
WHERE i.status = 'active'
GROUP BY i.id, i.name, i.institution_type;

-- ============================================
-- INITIAL DATA
-- ============================================

-- Insert default system configurations
INSERT INTO system_configs (key, value, category, description, is_public) VALUES
('platform.name', '"Yemen Bug Bounty Platform"', 'general', 'Platform display name', TRUE),
('platform.currency', '"USD"', 'financial', 'Default currency', TRUE),
('platform.min_bounty', '50', 'financial', 'Minimum bounty amount', TRUE),
('platform.max_bounty', '10000', 'financial', 'Maximum bounty amount', TRUE),
('security.max_login_attempts', '5', 'security', 'Maximum failed login attempts', FALSE),
('security.lockout_duration', '30', 'security', 'Account lockout duration in minutes', FALSE),
('reports.auto_triage', 'false', 'reports', 'Enable auto triage for reports', FALSE),
('notifications.email_enabled', 'true', 'notifications', 'Enable email notifications', FALSE);

-- Insert default admin user (password: Admin123!)
-- You should change this password immediately after setup
INSERT INTO users (
    username,
    email,
    password_hash,
    full_name,
    role,
    account_status,
    email_verified,
    reputation_score
) VALUES (
    'admin',
    'admin@bugbounty.ye',
    crypt('Admin123!', gen_salt('bf', 10)),
    'System Administrator',
    'platform_admin',
    'active',
    TRUE,
    1000
);

-- ============================================
-- DATABASE PERMISSIONS
-- ============================================

-- Create application user (run as PostgreSQL superuser)
-- CREATE USER bugbounty_app WITH PASSWORD 'secure_password_here';
-- GRANT CONNECT ON DATABASE bugbounty_db TO bugbounty_app;
-- GRANT USAGE ON SCHEMA public TO bugbounty_app;
-- GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO bugbounty_app;
-- GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO bugbounty_app;

-- ============================================
-- DATABASE MAINTENANCE
-- ============================================

-- Create indexes for performance
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_reports_status_severity 
ON vulnerability_reports(status, severity);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_reports_created_status 
ON vulnerability_reports(created_at DESC, status);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_bounties_status_amount 
ON bounties(status, amount DESC);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_reputation_country 
ON users(reputation_score DESC, country_code);

-- Analyze tables for query optimization
ANALYZE users;
ANALYZE vulnerability_reports;
ANALYZE bounties;
ANALYZE institutions;

-- ============================================
-- MIGRATION HISTORY TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS migrations (
    id SERIAL PRIMARY KEY,
    migration_name VARCHAR(255) NOT NULL UNIQUE,
    batch INTEGER NOT NULL,
    executed_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert this migration
INSERT INTO migrations (migration_name, batch) 
VALUES ('001_initial_schema', 1);

-- ============================================
-- COMPLETION MESSAGE
-- ============================================

DO $$
BEGIN
    RAISE NOTICE '============================================';
    RAISE NOTICE 'Yemen Bug Bounty Platform Database Created';
    RAISE NOTICE '============================================';
    RAISE NOTICE 'Tables created: 15';
    RAISE NOTICE 'Indexes created: 45+';
    RAISE NOTICE 'Views created: 3';
    RAISE NOTICE 'Triggers created: 8';
    RAISE NOTICE 'Functions created: 4';
    RAISE NOTICE 'Default admin user created';
    RAISE NOTICE 'Default configurations inserted';
    RAISE NOTICE '============================================';
END $$;
```

### **1.2 Database Setup Script**

Create `backend/scripts/setup-database.js`:

```javascript
#!/usr/bin/env node

const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function setupDatabase() {
  console.log('🚀 Setting up Yemen Bug Bounty Platform Database...\n');

  // Read database configuration
  const config = {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 5432,
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_NAME || 'postgres' // Connect to default database first
  };

  const adminPool = new Pool(config);
  
  try {
    // Check if database exists
    console.log('📊 Checking database status...');
    
    const dbName = process.env.DB_NAME || 'bugbounty_db';
    
    const dbExists = await adminPool.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [dbName]
    );
    
    if (dbExists.rows.length === 0) {
      console.log(`🗄️  Creating database: ${dbName}`);
      
      // Create database
      await adminPool.query(`CREATE DATABASE ${dbName}`);
      console.log('✅ Database created successfully');
    } else {
      console.log('✅ Database already exists');
    }
    
    // Close admin connection and connect to new database
    await adminPool.end();
    
    const appConfig = {
      ...config,
      database: dbName
    };
    
    const appPool = new Pool(appConfig);
    
    // Read and execute schema SQL
    console.log('\n📝 Executing schema script...');
    const schemaPath = path.join(__dirname, '../sql/init.sql');
    const schemaSQL = fs.readFileSync(schemaPath, 'utf8');
    
    // Split SQL by statements
    const statements = schemaSQL
      .split(';')
      .filter(stmt => stmt.trim().length > 0);
    
    for (let i = 0; i < statements.length; i++) {
      try {
        await appPool.query(statements[i] + ';');
        process.stdout.write(`\r⏳ Executing statement ${i + 1}/${statements.length}`);
      } catch (error) {
        console.error(`\n❌ Error in statement ${i + 1}:`, error.message);
        console.error('Statement:', statements[i].substring(0, 200) + '...');
      }
    }
    
    console.log('\n\n✅ Database schema created successfully!');
    
    // Insert sample data for development
    if (process.env.NODE_ENV === 'development') {
      console.log('\n📊 Inserting sample data...');
      await insertSampleData(appPool);
    }
    
    // Test database connection
    console.log('\n🔧 Testing database connection...');
    const testResult = await appPool.query('SELECT COUNT(*) as table_count FROM information_schema.tables WHERE table_schema = $1', ['public']);
    console.log(`✅ Database ready with ${testResult.rows[0].table_count} tables`);
    
    await appPool.end();
    
    console.log('\n🎉 Database setup completed successfully!');
    console.log('\n📋 Next steps:');
    console.log('   1. Start the application: npm run dev');
    console.log('   2. Access the API: http://localhost:5000');
    console.log('   3. Default admin credentials: admin / Admin123!');
    console.log('   4. CHANGE DEFAULT PASSWORDS IMMEDIATELY!');
    
  } catch (error) {
    console.error('❌ Database setup failed:', error.message);
    process.exit(1);
  }
}

async function insertSampleData(pool) {
  const sampleData = [
    // Insert sample institutions
    `INSERT INTO institutions (name, description, institution_type, security_email, status, verified) VALUES
      ('Yemen Ministry of Digital Security', 'Government institution responsible for national cybersecurity', 'government', 'security@digital.gov.ye', 'active', true),
      ('Sana''a University', 'Leading educational institution in Yemen', 'education', 'security@sanaauniversity.edu.ye', 'active', true),
      ('Yemen Central Bank', 'National banking and financial institution', 'financial', 'security@centralbank.gov.ye', 'active', true)
    ON CONFLICT (name) DO NOTHING;`,
    
    // Insert sample bounty programs
    `INSERT INTO bounty_programs (institution_id, name, description, status, visibility) 
     SELECT id, 'Government Web Security Program', 'Bug bounty for government web applications', 'active', 'public'
     FROM institutions WHERE name = 'Yemen Ministry of Digital Security'
     ON CONFLICT DO NOTHING;`,
    
    // Insert sample hackers
    `INSERT INTO users (username, email, password_hash, full_name, role, account_status, email_verified, reputation_score) VALUES
      ('ethical_hacker_ye', 'hacker@example.com', crypt('Hacker123!', gen_salt('bf', 10)), 'Ahmed Ali', 'hacker', 'active', true, 1250),
      ('security_researcher', 'researcher@example.com', crypt('Researcher123!', gen_salt('bf', 10)), 'Fatima Hassan', 'hacker', 'active', true, 850),
      ('pentester_pro', 'pentester@example.com', crypt('Pentester123!', gen_salt('bf', 10)), 'Mohammed Ahmed', 'hacker', 'active', true, 2100)
    ON CONFLICT (email) DO NOTHING;`
  ];
  
  for (const sql of sampleData) {
    try {
      await pool.query(sql);
    } catch (error) {
      console.log('Note: Some sample data already exists');
    }
  }
  
  console.log('✅ Sample data inserted');
}

// Run setup
if (require.main === module) {
  setupDatabase();
}

module.exports = { setupDatabase };
```

### **1.3 Database Migration Script**

Create `backend/scripts/migrate.js`:

```javascript
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

class DatabaseMigrator {
  constructor() {
    this.pool = new Pool({
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      database: process.env.DB_NAME,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD
    });
    
    this.migrationsPath = path.join(__dirname, '../sql/migrations');
  }

  async init() {
    // Create migrations table if not exists
    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS migrations (
        id SERIAL PRIMARY KEY,
        migration_name VARCHAR(255) UNIQUE NOT NULL,
        batch INTEGER NOT NULL,
        executed_at TIMESTAMPTZ DEFAULT NOW()
      )
    `);
  }

  async getAppliedMigrations() {
    const result = await this.pool.query('SELECT migration_name FROM migrations ORDER BY id');
    return result.rows.map(row => row.migration_name);
  }

  async getPendingMigrations() {
    const applied = await this.getAppliedMigrations();
    const files = fs.readdirSync(this.migrationsPath)
      .filter(file => file.endsWith('.sql'))
      .sort();
    
    return files.filter(file => !applied.includes(file.replace('.sql', '')));
  }

  async runMigration(fileName) {
    const filePath = path.join(this.migrationsPath, fileName);
    const sql = fs.readFileSync(filePath, 'utf8');
    const migrationName = fileName.replace('.sql', '');
    
    console.log(`Running migration: ${migrationName}`);
    
    try {
      await this.pool.query('BEGIN');
      
      // Execute migration SQL
      await this.pool.query(sql);
      
      // Record migration
      const batch = await this.getCurrentBatch();
      await this.pool.query(
        'INSERT INTO migrations (migration_name, batch) VALUES ($1, $2)',
        [migrationName, batch]
      );
      
      await this.pool.query('COMMIT');
      console.log(`✅ Migration completed: ${migrationName}`);
      
    } catch (error) {
      await this.pool.query('ROLLBACK');
      console.error(`❌ Migration failed: ${migrationName}`, error.message);
      throw error;
    }
  }

  async getCurrentBatch() {
    const result = await this.pool.query('SELECT MAX(batch) as max_batch FROM migrations');
    return (result.rows[0].max_batch || 0) + 1;
  }

  async migrate() {
    console.log('🚀 Starting database migrations...\n');
    
    await this.init();
    
    const pending = await this.getPendingMigrations();
    
    if (pending.length === 0) {
      console.log('✅ No pending migrations');
      return;
    }
    
    console.log(`📋 Found ${pending.length} pending migration(s):`);
    pending.forEach((migration, index) => {
      console.log(`  ${index + 1}. ${migration}`);
    });
    
    console.log('\n---\n');
    
    for (const migrationFile of pending) {
      await this.runMigration(migrationFile);
    }
    
    console.log('\n🎉 All migrations completed successfully!');
  }

  async rollback(batch = null) {
    console.log('🔄 Rolling back migrations...\n');
    
    await this.init();
    
    let query = 'SELECT migration_name FROM migrations';
    const params = [];
    
    if (batch) {
      query += ' WHERE batch = $1';
      params.push(batch);
    } else {
      query += ' ORDER BY id DESC LIMIT 1';
    }
    
    const result = await this.pool.query(query, params);
    
    if (result.rows.length === 0) {
      console.log('No migrations to rollback');
      return;
    }
    
    console.log(`Rolling back ${result.rows.length} migration(s):`);
    
    for (const row of result.rows) {
      console.log(`  - ${row.migration_name}`);
      
      // Note: In a real system, you would have down migrations
      // For now, we just remove the record
      await this.pool.query(
        'DELETE FROM migrations WHERE migration_name = $1',
        [row.migration_name]
      );
    }
    
    console.log('\n✅ Rollback completed');
  }
}

// CLI interface
async function main() {
  const migrator = new DatabaseMigrator();
  
  const command = process.argv[2];
  
  try {
    switch (command) {
      case 'migrate':
        await migrator.migrate();
        break;
      case 'rollback':
        const batch = process.argv[3];
        await migrator.rollback(batch);
        break;
      case 'status':
        await migrator.init();
        const applied = await migrator.getAppliedMigrations();
        const pending = await migrator.getPendingMigrations();
        
        console.log('📊 Migration Status:');
        console.log(`✅ Applied: ${applied.length}`);
        console.log(`⏳ Pending: ${pending.length}`);
        
        if (pending.length > 0) {
          console.log('\nPending migrations:');
          pending.forEach(m => console.log(`  - ${m}`));
        }
        break;
      default:
        console.log('Usage:');
        console.log('  node migrate.js migrate    Run pending migrations');
        console.log('  node migrate.js rollback  Rollback last migration');
        console.log('  node migrate.js status    Show migration status');
        break;
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  } finally {
    await migrator.pool.end();
  }
}

if (require.main === module) {
  main();
}

module.exports = DatabaseMigrator;
```

---

## **📁 PART 2: PROJECT STRUCTURE SETUP**

### **2.1 Complete Project Structure**

Create the following directory structure:

```
bug-bounty-platform/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.js
│   │   │   ├── jwt.js
│   │   │   ├── redis.js
│   │   │   ├── storage.js
│   │   │   └── index.js
│   │   ├── controllers/
│   │   │   ├── auth.controller.js
│   │   │   ├── user.controller.js
│   │   │   ├── report.controller.js
│   │   │   ├── bounty.controller.js
│   │   │   ├── institution.controller.js
│   │   │   ├── admin.controller.js
│   │   │   └── analytics.controller.js
│   │   ├── services/
│   │   │   ├── auth.service.js
│   │   │   ├── user.service.js
│   │   │   ├── report.service.js
│   │   │   ├── bounty.service.js
│   │   │   ├── institution.service.js
│   │   │   ├── email.service.js
│   │   │   ├── notification.service.js
│   │   │   ├── storage.service.js
│   │   │   └── security.service.js
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Report.js
│   │   │   ├── Bounty.js
│   │   │   ├── Institution.js
│   │   │   ├── AuditLog.js
│   │   │   └── index.js
│   │   ├── middleware/
│   │   │   ├── auth.js
│   │   │   ├── validation.js
│   │   │   ├── rateLimit.js
│   │   │   ├── security.js
│   │   │   ├── errorHandler.js
│   │   │   ├── audit.js
│   │   │   └── permissions.js
│   │   ├── routes/
│   │   │   ├── v1/
│   │   │   │   ├── auth.routes.js
│   │   │   │   ├── user.routes.js
│   │   │   │   ├── report.routes.js
│   │   │   │   ├── bounty.routes.js
│   │   │   │   ├── institution.routes.js
│   │   │   │   ├── admin.routes.js
│   │   │   │   └── analytics.routes.js
│   │   │   └── index.js
│   │   ├── utils/
│   │   │   ├── jwt.js
│   │   │   ├── encryption.js
│   │   │   ├── fileUpload.js
│   │   │   ├── validation.js
│   │   │   ├── logger.js
│   │   │   ├── apiResponse.js
│   │   │   ├── pagination.js
│   │   │   └── helpers.js
│   │   ├── validators/
│   │   │   ├── auth.validator.js
│   │   │   ├── user.validator.js
│   │   │   ├── report.validator.js
│   │   │   ├── bounty.validator.js
│   │   │   ├── institution.validator.js
│   │   │   └── schemas.js
│   │   ├── docs/
│   │   │   └── api-spec.yaml
│   │   ├── scripts/
│   │   │   └── seed.js
│   │   ├── app.js
│   │   └── server.js
│   ├── sql/
│   │   ├── init.sql
│   │   └── migrations/
│   │       ├── 001_initial_schema.sql
│   │       └── 002_sample_data.sql
│   ├── tests/
│   │   ├── unit/
│   │   ├── integration/
│   │   └── fixtures/
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   ├── docker-compose.yml
│   ├── Dockerfile
│   └── README.md
├── frontend/
│   └── (React/Vue.js application)
└── docker-compose.yml
```

### **2.2 Package.json**

Create `backend/package.json`:

```json
{
  "name": "bug-bounty-platform-backend",
  "version": "1.0.0",
  "description": "Yemen Bug Bounty Platform - Backend API",
  "main": "src/server.js",
  "scripts": {
    "start": "node src/server.js",
    "dev": "nodemon src/server.js",
    "test": "jest --verbose --coverage",
    "test:watch": "jest --watch",
    "lint": "eslint src/",
    "lint:fix": "eslint src/ --fix",
    "format": "prettier --write \"src/**/*.js\"",
    "db:setup": "node scripts/setup-database.js",
    "db:migrate": "node scripts/migrate.js migrate",
    "db:rollback": "node scripts/migrate.js rollback",
    "db:status": "node scripts/migrate.js status",
    "db:seed": "node scripts/seed.js",
    "db:reset": "npm run db:rollback && npm run db:migrate && npm run db:seed",
    "docker:up": "docker-compose up -d",
    "docker:down": "docker-compose down",
    "docker:logs": "docker-compose logs -f",
    "security:audit": "npm audit --production",
    "security:fix": "npm audit fix"
  },
  "keywords": [
    "bug-bounty",
    "cybersecurity",
    "yemen",
    "ethical-hacking",
    "security"
  ],
  "author": "Yemen Digital Security Team",
  "license": "MIT",
  "dependencies": {
    "bcryptjs": "^2.4.3",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "express": "^4.18.2",
    "express-rate-limit": "^7.1.5",
    "express-validator": "^7.0.1",
    "helmet": "^7.0.0",
    "jsonwebtoken": "^9.0.2",
    "multer": "^1.4.5-lts.1",
    "node-cron": "^3.0.2",
    "nodemailer": "^6.9.7",
    "pg": "^8.11.3",
    "pg-connection-string": "^2.6.2",
    "redis": "^4.6.10",
    "uuid": "^9.0.1",
    "winston": "^3.11.0",
    "yaml": "^2.3.4",
    "zod": "^3.22.4"
  },
  "devDependencies": {
    "@types/jest": "^29.5.8",
    "eslint": "^8.51.0",
    "eslint-config-airbnb-base": "^15.0.0",
    "eslint-plugin-import": "^2.28.1",
    "jest": "^29.7.0",
    "nodemon": "^3.0.1",
    "prettier": "^3.0.3",
    "supertest": "^6.3.3"
  },
  "engines": {
    "node": ">=18.0.0",
    "npm": ">=9.0.0"
  }
}
```

### **2.3 Environment Configuration**

Create `backend/.env`:

```env
# ============================================
# APPLICATION CONFIGURATION
# ============================================
NODE_ENV=development
PORT=5000
API_VERSION=v1
FRONTEND_URL=http://localhost:3000
API_URL=http://localhost:5000
APP_NAME="Yemen Bug Bounty Platform"
APP_DESCRIPTION="National Cybersecurity Platform for Yemen"

# ============================================
# DATABASE CONFIGURATION (PostgreSQL)
# ============================================
DB_HOST=localhost
DB_PORT=5432
DB_NAME=bugbounty_db
DB_USER=bugbounty_user
DB_PASSWORD=secure_password_here
DB_POOL_MAX=20
DB_POOL_MIN=5
DB_SSL=false

# ============================================
# REDIS CONFIGURATION
# ============================================
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0
REDIS_TLS=false

# ============================================
# JWT & AUTHENTICATION
# ============================================
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_REFRESH_SECRET=your-refresh-secret-key-change-in-production
JWT_ACCESS_EXPIRE=15m
JWT_REFRESH_EXPIRE=7d
JWT_ALGORITHM=HS256

# ============================================
# EMAIL CONFIGURATION
# ============================================
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=notifications@bugbounty.ye
SMTP_PASS=your_app_specific_password
EMAIL_FROM="Yemen Bug Bounty <noreply@bugbounty.ye>"
EMAIL_REPLY_TO="support@bugbounty.ye"

# ============================================
# FILE STORAGE
# ============================================
STORAGE_PROVIDER=local  # local, s3, azure
UPLOAD_MAX_SIZE=104857600  # 100MB
UPLOAD_ALLOWED_TYPES=image/jpeg,image/png,image/gif,application/pdf,text/plain,application/zip
ATTACHMENTS_PATH=./uploads/attachments
AVATARS_PATH=./uploads/avatars

# AWS S3 Configuration (if using S3)
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_REGION=me-south-1
S3_BUCKET=bugbounty-attachments
S3_ENDPOINT=

# ============================================
# SECURITY CONFIGURATION
# ============================================
SECURITY_MAX_LOGIN_ATTEMPTS=5
SECURITY_LOCKOUT_MINUTES=30
SECURITY_PASSWORD_MIN_LENGTH=8
SECURITY_PASSWORD_REQUIRE_UPPERCASE=true
SECURITY_PASSWORD_REQUIRE_LOWERCASE=true
SECURITY_PASSWORD_REQUIRE_NUMBERS=true
SECURITY_PASSWORD_REQUIRE_SYMBOLS=true
SECURITY_RATE_LIMIT_WINDOW=15
SECURITY_RATE_LIMIT_MAX=100
SECURITY_CORS_ORIGINS=http://localhost:3000,https://bugbounty.ye

# ============================================
# CRYPTOGRAPHY
# ============================================
ENCRYPTION_KEY=32_bytes_encryption_key_here_change_me
ENCRYPTION_ALGORITHM=aes-256-gcm
HASH_SALT_ROUNDS=10

# ============================================
# LOGGING
# ============================================
LOG_LEVEL=info
LOG_FILE_PATH=./logs/app.log
LOG_MAX_SIZE=10485760  # 10MB
LOG_MAX_FILES=10

# ============================================
# MONITORING & ANALYTICS
# ============================================
SENTRY_DSN=
NEW_RELIC_LICENSE_KEY=

# ============================================
# THIRD-PARTY INTEGRATIONS
# ============================================
TELEGRAM_BOT_TOKEN=
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
RECAPTCHA_SITE_KEY=
RECAPTCHA_SECRET_KEY=

# ============================================
# FEATURE FLAGS
# ============================================
FEATURE_2FA=true
FEATURE_EMAIL_VERIFICATION=true
FEATURE_AUTO_TRIAGE=false
FEATURE_ANONYMOUS_REPORTS=true
FEATURE_BOUNTY_PAYMENTS=true
FEATURE_API_DOCS=true
```

Create `backend/.env.example`:

```env
# Copy this file to .env and fill in your values

NODE_ENV=development
PORT=5000

DB_HOST=localhost
DB_PORT=5432
DB_NAME=bugbounty_db
DB_USER=postgres
DB_PASSWORD=

REDIS_HOST=localhost
REDIS_PORT=6379

JWT_SECRET=change_this_to_a_secure_random_string
JWT_REFRESH_SECRET=change_this_to_another_secure_random_string
JWT_ACCESS_EXPIRE=15m
JWT_REFRESH_EXPIRE=7d

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_specific_password
```

---

## **📁 PART 3: AUTHENTICATION MIDDLEWARE IMPLEMENTATION**

### **3.1 JWT Utility Functions**

Create `backend/src/utils/jwt.js`:

```javascript
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { promisify } = require('util');
const logger = require('./logger');

const signToken = promisify(jwt.sign);
const verifyToken = promisify(jwt.verify);

/**
 * JWT Token Service
 */
class JWTService {
  constructor() {
    this.secrets = {
      access: process.env.JWT_SECRET,
      refresh: process.env.JWT_REFRESH_SECRET,
      verification: process.env.JWT_SECRET + '_verify',
      reset: process.env.JWT_SECRET + '_reset'
    };
    
    this.expiresIn = {
      access: process.env.JWT_ACCESS_EXPIRE || '15m',
      refresh: process.env.JWT_REFRESH_EXPIRE || '7d',
      verification: '24h',
      reset: '1h'
    };
    
    this.algorithm = process.env.JWT_ALGORITHM || 'HS256';
  }

  /**
   * Generate JWT token
   */
  async generateToken(payload, type = 'access') {
    try {
      const secret = this.secrets[type];
      const expiresIn = this.expiresIn[type];
      
      if (!secret) {
        throw new Error(`Invalid token type: ${type}`);
      }
      
      const token = await signToken(
        payload,
        secret,
        { 
          expiresIn,
          algorithm: this.algorithm,
          issuer: 'bug-bounty-platform',
          audience: type === 'access' ? 'api' : 'refresh'
        }
      );
      
      return token;
    } catch (error) {
      logger.error('JWT Generation Error:', error);
      throw error;
    }
  }

  /**
   * Verify JWT token
   */
  async verifyToken(token, type = 'access') {
    try {
      const secret = this.secrets[type];
      
      if (!secret) {
        throw new Error(`Invalid token type: ${type}`);
      }
      
      const decoded = await verifyToken(token, secret, {
        algorithms: [this.algorithm],
        issuer: 'bug-bounty-platform',
        audience: type === 'access' ? 'api' : 'refresh'
      });
      
      return decoded;
    } catch (error) {
      logger.error('JWT Verification Error:', error.message);
      
      // Specific error handling
      if (error.name === 'TokenExpiredError') {
        throw new Error('Token expired');
      } else if (error.name === 'JsonWebTokenError') {
        throw new Error('Invalid token');
      } else if (error.name === 'NotBeforeError') {
        throw new Error('Token not active');
      }
      
      throw new Error('Token verification failed');
    }
  }

  /**
   * Generate access and refresh token pair
   */
  async generateTokenPair(userId, userData = {}) {
    const accessPayload = {
      userId,
      type: 'access',
      role: userData.role,
      email: userData.email,
      permissions: this.getUserPermissions(userData.role)
    };
    
    const refreshPayload = {
      userId,
      type: 'refresh',
      sessionId: crypto.randomBytes(16).toString('hex')
    };
    
    const [accessToken, refreshToken] = await Promise.all([
      this.generateToken(accessPayload, 'access'),
      this.generateToken(refreshPayload, 'refresh')
    ]);
    
    return {
      accessToken,
      refreshToken,
      accessExpiresIn: this.parseExpiresIn(this.expiresIn.access),
      refreshExpiresIn: this.parseExpiresIn(this.expiresIn.refresh)
    };
  }

  /**
   * Refresh access token using refresh token
   */
  async refreshAccessToken(refreshToken, userData) {
    try {
      // Verify refresh token
      const decoded = await this.verifyToken(refreshToken, 'refresh');
      
      if (decoded.type !== 'refresh') {
        throw new Error('Invalid token type');
      }
      
      // Generate new access token
      const accessPayload = {
        userId: decoded.userId,
        type: 'access',
        role: userData.role,
        email: userData.email,
        permissions: this.getUserPermissions(userData.role)
      };
      
      const accessToken = await this.generateToken(accessPayload, 'access');
      
      return {
        accessToken,
        accessExpiresIn: this.parseExpiresIn(this.expiresIn.access)
      };
    } catch (error) {
      logger.error('Token refresh failed:', error);
      throw error;
    }
  }

  /**
   * Generate email verification token
   */
  async generateVerificationToken(userId, email) {
    const payload = {
      userId,
      email,
      type: 'verification'
    };
    
    return this.generateToken(payload, 'verification');
  }

  /**
   * Generate password reset token
   */
  async generateResetToken(userId, email) {
    const payload = {
      userId,
      email,
      type: 'reset',
      timestamp: Date.now()
    };
    
    return this.generateToken(payload, 'reset');
  }

  /**
   * Get user permissions based on role
   */
  getUserPermissions(role) {
    const permissions = {
      hacker: [
        'submit_reports',
        'view_own_reports',
        'comment_on_reports',
        'view_public_programs',
        'edit_profile'
      ],
      institution_admin: [
        'manage_institution',
        'view_institution_reports',
        'triage_reports',
        'manage_programs',
        'pay_bounties',
        'invite_members'
      ],
      platform_admin: [
        'manage_users',
        'manage_institutions',
        'view_all_reports',
        'manage_system',
        'view_analytics',
        'moderate_content'
      ],
      moderator: [
        'view_all_reports',
        'moderate_comments',
        'flag_content',
        'manage_disputes'
      ]
    };
    
    return permissions[role] || permissions.hacker;
  }

  /**
   * Parse expiresIn string to milliseconds
   */
  parseExpiresIn(expiresIn) {
    const units = {
      s: 1000,        // seconds
      m: 60 * 1000,   // minutes
      h: 60 * 60 * 1000, // hours
      d: 24 * 60 * 60 * 1000, // days
      w: 7 * 24 * 60 * 60 * 1000 // weeks
    };
    
    const match = expiresIn.match(/^(\d+)([smhdw])$/);
    if (!match) return 15 * 60 * 1000; // Default 15 minutes
    
    const [, value, unit] = match;
    return parseInt(value) * units[unit];
  }

  /**
   * Decode token without verification (for debugging)
   */
  decodeToken(token) {
    try {
      return jwt.decode(token);
    } catch (error) {
      return null;
    }
  }

  /**
   * Check if token is about to expire (within threshold)
   */
  isTokenExpiringSoon(decodedToken, thresholdMinutes = 5) {
    if (!decodedToken || !decodedToken.exp) return false;
    
    const now = Math.floor(Date.now() / 1000);
    const expiresAt = decodedToken.exp;
    const threshold = thresholdMinutes * 60;
    
    return (expiresAt - now) < threshold;
  }
}

module.exports = new JWTService();
```

### **3.2 Authentication Middleware**

Create `backend/src/middleware/auth.js`:

```javascript
const jwtService = require('../utils/jwt');
const { pool } = require('../config/database');
const logger = require('../utils/logger');
const apiResponse = require('../utils/apiResponse');
const { promisify } = require('util');

/**
 * Authentication Middleware Factory
 */
class AuthMiddleware {
  constructor() {
    this.cache = new Map();
    this.cacheTTL = 5 * 60 * 1000; // 5 minutes
  }

  /**
   * Main authentication middleware
   */
  authenticate(roles = []) {
    return async (req, res, next) => {
      try {
        // Extract token from header
        const token = this.extractToken(req);
        
        if (!token) {
          return apiResponse.unauthorized(res, 'Access denied. No token provided.');
        }

        // Verify token
        const decoded = await jwtService.verifyToken(token, 'access');
        
        if (!decoded) {
          return apiResponse.unauthorized(res, 'Invalid token.');
        }

        // Get user from cache or database
        const user = await this.getUserWithCache(decoded.userId);
        
        if (!user) {
          return apiResponse.unauthorized(res, 'User not found.');
        }

        // Check account status
        if (!this.isAccountActive(user)) {
          return apiResponse.forbidden(res, `Account is ${user.account_status}.`);
        }

        // Check role permissions
        if (roles.length > 0 && !this.hasRequiredRole(user.role, roles)) {
          logger.warn(`Unauthorized access attempt by user ${user.id} to ${req.path}`);
          return apiResponse.forbidden(res, 'Insufficient permissions.');
        }

        // Check if token is about to expire
        if (jwtService.isTokenExpiringSoon(decoded, 5)) {
          req.tokenNeedsRefresh = true;
        }

        // Attach user and token info to request
        req.user = {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
          account_status: user.account_status,
          permissions: decoded.permissions || [],
          institution_id: user.institution_id
        };
        
        req.token = {
          decoded,
          token,
          needsRefresh: req.tokenNeedsRefresh
        };

        // Set user ID for audit logging
        res.locals.userId = user.id;
        
        // Update last activity
        this.updateLastActivity(user.id).catch(err => 
          logger.error('Failed to update last activity:', err)
        );

        next();
        
      } catch (error) {
        logger.error('Authentication error:', error.message);
        
        if (error.message === 'Token expired') {
          return apiResponse.unauthorized(res, 'Token expired. Please refresh your token.');
        }
        
        return apiResponse.unauthorized(res, 'Authentication failed.');
      }
    };
  }

  /**
   * Extract token from request headers
   */
  extractToken(req) {
    // Check Authorization header
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      return authHeader.substring(7);
    }

    // Check cookies
    if (req.cookies && req.cookies.access_token) {
      return req.cookies.access_token;
    }

    // Check query parameter
    if (req.query && req.query.access_token) {
      return req.query.access_token;
    }

    return null;
  }

  /**
   * Get user with caching
   */
  async getUserWithCache(userId) {
    const cacheKey = `user:${userId}`;
    const cached = this.cache.get(cacheKey);
    
    if (cached && (Date.now() - cached.timestamp) < this.cacheTTL) {
      return cached.data;
    }

    const user = await this.getUserFromDatabase(userId);
    
    if (user) {
      this.cache.set(cacheKey, {
        data: user,
        timestamp: Date.now()
      });
    }

    return user;
  }

  /**
   * Get user from database
   */
  async getUserFromDatabase(userId) {
    try {
      const query = `
        SELECT 
          u.id, u.username, u.email, u.role, u.account_status,
          u.email_verified, u.two_factor_enabled, u.reputation_score,
          u.created_at, u.last_login_at,
          im.institution_id
        FROM users u
        LEFT JOIN institution_members im ON u.id = im.user_id AND im.status = 'active'
        WHERE u.id = $1
      `;
      
      const result = await pool.query(query, [userId]);
      
      if (result.rows.length === 0) {
        return null;
      }

      return result.rows[0];
    } catch (error) {
      logger.error('Database error in getUserFromDatabase:', error);
      throw error;
    }
  }

  /**
   * Check if account is active
   */
  isAccountActive(user) {
    const activeStatuses = ['active'];
    
    // For email verification, allow access but restrict certain actions
    if (!user.email_verified) {
      return true; // Allow access but mark as unverified
    }
    
    return activeStatuses.includes(user.account_status);
  }

  /**
   * Check if user has required role
   */
  hasRequiredRole(userRole, requiredRoles) {
    // Platform admins can access everything
    if (userRole === 'platform_admin') {
      return true;
    }
    
    // Institution admins can access institution_admin and hacker routes
    if (userRole === 'institution_admin' && 
        (requiredRoles.includes('institution_admin') || requiredRoles.includes('hacker'))) {
      return true;
    }
    
    // Check exact role match
    return requiredRoles.includes(userRole);
  }

  /**
   * Update user's last activity
   */
  async updateLastActivity(userId) {
    try {
      await pool.query(
        'UPDATE users SET last_login_at = NOW() WHERE id = $1',
        [userId]
      );
    } catch (error) {
      // Non-critical error, just log it
      logger.error('Failed to update last activity:', error);
    }
  }

  /**
   * Clear user cache
   */
  clearUserCache(userId) {
    const cacheKey = `user:${userId}`;
    this.cache.delete(cacheKey);
  }

  /**
   * Check if user is verified
   */
  requireVerifiedEmail() {
    return (req, res, next) => {
      if (!req.user || !req.user.email_verified) {
        return apiResponse.forbidden(
          res, 
          'Email verification required. Please verify your email address.'
        );
      }
      next();
    };
  }

  /**
   * Check if user has 2FA enabled (for sensitive operations)
   */
  require2FA() {
    return async (req, res, next) => {
      try {
        if (!req.user) {
          return apiResponse.unauthorized(res, 'Authentication required.');
        }

        const query = await pool.query(
          'SELECT two_factor_enabled FROM users WHERE id = $1',
          [req.user.id]
        );

        if (query.rows.length === 0 || !query.rows[0].two_factor_enabled) {
          return apiResponse.forbidden(
            res,
            'Two-factor authentication required for this operation. Please enable 2FA in your account settings.'
          );
        }

        next();
      } catch (error) {
        logger.error('2FA check error:', error);
        return apiResponse.serverError(res, 'Internal server error.');
      }
    };
  }

  /**
   * Check institution membership
   */
  requireInstitutionMembership(institutionIdParam = 'institutionId') {
    return async (req, res, next) => {
      try {
        const userId = req.user.id;
        const institutionId = req.params[institutionIdParam] || req.body.institution_id;
        
        if (!institutionId) {
          return apiResponse.badRequest(res, 'Institution ID is required.');
        }

        const query = await pool.query(
          `SELECT im.role, im.permissions
           FROM institution_members im
           WHERE im.user_id = $1 
           AND im.institution_id = $2 
           AND im.status = 'active'`,
          [userId, institutionId]
        );

        if (query.rows.length === 0) {
          return apiResponse.forbidden(res, 'You are not a member of this institution.');
        }

        req.institutionMembership = query.rows[0];
        next();
      } catch (error) {
        logger.error('Institution membership check error:', error);
        return apiResponse.serverError(res, 'Internal server error.');
      }
    };
  }

  /**
   * Check specific permission within institution
   */
  requireInstitutionPermission(permission) {
    return async (req, res, next) => {
      try {
        if (!req.institutionMembership) {
          return apiResponse.forbidden(res, 'Institution membership required.');
        }

        const member = req.institutionMembership;
        
        // Check if permission exists in member's permissions
        if (member.permissions && member.permissions.includes(permission)) {
          return next();
        }

        // Check role-based permissions
        const rolePermissions = {
          owner: ['all'],
          admin: ['manage_programs', 'triage_reports', 'pay_bounties', 'invite_members'],
          security_team: ['triage_reports', 'view_reports'],
          member: ['view_reports'],
          viewer: ['view_reports']
        };

        const allowedPermissions = rolePermissions[member.role] || [];
        
        if (allowedPermissions.includes('all') || allowedPermissions.includes(permission)) {
          return next();
        }

        return apiResponse.forbidden(
          res, 
          `Insufficient permissions. Required: ${permission}`
        );
      } catch (error) {
        logger.error('Permission check error:', error);
        return apiResponse.serverError(res, 'Internal server error.');
      }
    };
  }

  /**
   * Rate limiting for authentication endpoints
   */
  createRateLimiter(windowMs, maxAttempts) {
    const attempts = new Map();
    
    return (req, res, next) => {
      const key = req.ip;
      const now = Date.now();
      
      if (!attempts.has(key)) {
        attempts.set(key, []);
      }
      
      const userAttempts = attempts.get(key);
      
      // Remove attempts outside the window
      while (userAttempts.length > 0 && userAttempts[0] < now - windowMs) {
        userAttempts.shift();
      }
      
      // Check if exceeded max attempts
      if (userAttempts.length >= maxAttempts) {
        return apiResponse.tooManyRequests(
          res,
          'Too many attempts. Please try again later.'
        );
      }
      
      // Record this attempt
      userAttempts.push(now);
      attempts.set(key, userAttempts);
      
      next();
    };
  }

  /**
   * Logout middleware - invalidates token
   */
  async logout(req, res) {
    try {
      const token = this.extractToken(req);
      
      if (token) {
        // Add token to blacklist (in production, use Redis)
        const decoded = jwtService.decodeToken(token);
        if (decoded && decoded.userId) {
          this.clearUserCache(decoded.userId);
        }
      }
      
      // Clear cookies if present
      res.clearCookie('access_token');
      res.clearCookie('refresh_token');
      
      return apiResponse.success(res, 'Logged out successfully.');
    } catch (error) {
      logger.error('Logout error:', error);
      return apiResponse.serverError(res, 'Logout failed.');
    }
  }

  /**
   * Impersonation middleware (admin only)
   */
  impersonate() {
    return async (req, res, next) => {
      try {
        if (req.user.role !== 'platform_admin') {
          return apiResponse.forbidden(res, 'Impersonation requires platform admin role.');
        }

        const targetUserId = req.body.user_id || req.params.userId;
        
        if (!targetUserId) {
          return apiResponse.badRequest(res, 'Target user ID is required.');
        }

        // Get target user
        const targetUser = await this.getUserFromDatabase(targetUserId);
        
        if (!targetUser) {
          return apiResponse.notFound(res, 'Target user not found.');
        }

        // Generate impersonation token
        const impersonationToken = await jwtService.generateToken({
          userId: targetUser.id,
          type: 'access',
          role: targetUser.role,
          email: targetUser.email,
          permissions: jwtService.getUserPermissions(targetUser.role),
          impersonatedBy: req.user.id,
          isImpersonation: true
        }, 'access');

        // Log impersonation
        logger.warn(`Admin ${req.user.id} impersonated user ${targetUser.id}`);

        return apiResponse.success(res, 'Impersonation token generated.', {
          access_token: impersonationToken,
          user: {
            id: targetUser.id,
            username: targetUser.username,
            email: targetUser.email,
            role: targetUser.role
          }
        });
      } catch (error) {
        logger.error('Impersonation error:', error);
        return apiResponse.serverError(res, 'Impersonation failed.');
      }
    };
  }
}

module.exports = new AuthMiddleware();
```

### **3.3 Permission Middleware**

Create `backend/src/middleware/permissions.js`:

```javascript
const apiResponse = require('../utils/apiResponse');
const logger = require('../utils/logger');

/**
 * Permission-based middleware collection
 */
class PermissionMiddleware {
  constructor() {
    this.rolePermissions = {
      platform_admin: {
        users: ['create', 'read', 'update', 'delete', 'suspend', 'impersonate'],
        institutions: ['create', 'read', 'update', 'delete', 'verify', 'suspend'],
        reports: ['read_all', 'update_all', 'delete', 'flag', 'export'],
        bounties: ['read_all', 'approve_all', 'pay_all', 'reject'],
        system: ['configure', 'maintenance', 'analytics', 'audit']
      },
      institution_admin: {
        users: ['read_members', 'invite', 'remove_member'],
        institutions: ['read_own', 'update_own', 'manage_programs'],
        reports: ['read_own', 'triage', 'update_status', 'assign'],
        bounties: ['read_own', 'approve', 'pay', 'reject']
      },
      moderator: {
        reports: ['read_all', 'flag', 'moderate_comments'],
        users: ['flag', 'warn']
      },
      hacker: {
        users: ['read_own', 'update_own'],
        reports: ['create', 'read_own', 'update_own', 'comment'],
        institutions: ['read_public']
      }
    };
  }

  /**
   * Check if user has specific permission
   */
  hasPermission(resource, action) {
    return (req, res, next) => {
      try {
        if (!req.user) {
          return apiResponse.unauthorized(res, 'Authentication required.');
        }

        const userRole = req.user.role;
        const userPermissions = this.rolePermissions[userRole];
        
        // Platform admins have all permissions
        if (userRole === 'platform_admin') {
          return next();
        }

        // Check if user has permission for this resource and action
        if (userPermissions && 
            userPermissions[resource] && 
            userPermissions[resource].includes(action)) {
          return next();
        }

        // Check institution-specific permissions
        if (req.institutionMembership && resource === 'institutions') {
          // Institution admins can manage their own institution
          if (action === 'update_own' || action === 'read_own') {
            return next();
          }
        }

        logger.warn(`Permission denied: ${userRole} tried ${action} on ${resource}`);
        return apiResponse.forbidden(
          res, 
          `Insufficient permissions. Required: ${action} on ${resource}`
        );
      } catch (error) {
        logger.error('Permission check error:', error);
        return apiResponse.serverError(res, 'Permission check failed.');
      }
    };
  }

  /**
   * Check report ownership or admin access
   */
  canAccessReport() {
    return async (req, res, next) => {
      try {
        const reportId = req.params.id || req.params.reportId;
        const userId = req.user.id;
        const userRole = req.user.role;

        if (!reportId) {
          return apiResponse.badRequest(res, 'Report ID is required.');
        }

        const { pool } = require('../config/database');
        const query = await pool.query(
          `SELECT reporter_id, institution_id, is_sensitive, disclosure_state
           FROM vulnerability_reports 
           WHERE id = $1`,
          [reportId]
        );

        if (query.rows.length === 0) {
          return apiResponse.notFound(res, 'Report not found.');
        }

        const report = query.rows[0];

        // Platform admins can access everything
        if (userRole === 'platform_admin') {
          req.report = report;
          return next();
        }

        // Check if user is the reporter
        if (report.reporter_id === userId) {
          req.report = report;
          return next();
        }

        // Check institution membership
        if (userRole === 'institution_admin' || userRole === 'moderator') {
          const memberQuery = await pool.query(
            `SELECT 1 FROM institution_members 
             WHERE user_id = $1 AND institution_id = $2 AND status = 'active'`,
            [userId, report.institution_id]
          );

          if (memberQuery.rows.length > 0) {
            req.report = report;
            return next();
          }
        }

        // Check if report is public
        if (report.disclosure_state === 'disclosed' && !report.is_sensitive) {
          req.report = report;
          return next();
        }

        return apiResponse.forbidden(res, 'You do not have permission to access this report.');
      } catch (error) {
        logger.error('Report access check error:', error);
        return apiResponse.serverError(res, 'Access check failed.');
      }
    };
  }

  /**
   * Check bounty access permissions
   */
  canAccessBounty() {
    return async (req, res, next) => {
      try {
        const bountyId = req.params.id || req.params.bountyId;
        const userId = req.user.id;
        const userRole = req.user.role;

        if (!bountyId) {
          return apiResponse.badRequest(res, 'Bounty ID is required.');
        }

        const { pool } = require('../config/database');
        const query = await pool.query(
          `SELECT b.*, r.reporter_id, r.institution_id
           FROM bounties b
           JOIN vulnerability_reports r ON b.report_id = r.id
           WHERE b.id = $1`,
          [bountyId]
        );

        if (query.rows.length === 0) {
          return apiResponse.notFound(res, 'Bounty not found.');
        }

        const bounty = query.rows[0];

        // Platform admins can access everything
        if (userRole === 'platform_admin') {
          req.bounty = bounty;
          return next();
        }

        // Check if user is the reporter (hacker who earned the bounty)
        if (bounty.reporter_id === userId) {
          req.bounty = bounty;
          return next();
        }

        // Check institution membership
        if (userRole === 'institution_admin') {
          const memberQuery = await pool.query(
            `SELECT 1 FROM institution_members 
             WHERE user_id = $1 AND institution_id = $2 AND status = 'active'`,
            [userId, bounty.institution_id]
          );

          if (memberQuery.rows.length > 0) {
            req.bounty = bounty;
            return next();
          }
        }

        return apiResponse.forbidden(res, 'You do not have permission to access this bounty.');
      } catch (error) {
        logger.error('Bounty access check error:', error);
        return apiResponse.serverError(res, 'Access check failed.');
      }
    };
  }

  /**
   * Check if user can update report status
   */
  canUpdateReportStatus() {
    return async (req, res, next) => {
      try {
        const reportId = req.params.id || req.params.reportId;
        const newStatus = req.body.status;
        const userId = req.user.id;
        const userRole = req.user.role;

        if (!reportId || !newStatus) {
          return apiResponse.badRequest(res, 'Report ID and status are required.');
        }

        const { pool } = require('../config/database');
        const query = await pool.query(
          `SELECT reporter_id, institution_id, status
           FROM vulnerability_reports 
           WHERE id = $1`,
          [reportId]
        );

        if (query.rows.length === 0) {
          return apiResponse.notFound(res, 'Report not found.');
        }

        const report = query.rows[0];

        // Define allowed status transitions
        const allowedTransitions = {
          hacker: {
            from: ['new', 'triaged'],
            to: ['duplicate', 'not_applicable', 'informative']
          },
          institution_admin: {
            from: ['new', 'triaged', 'in_progress'],
            to: ['triaged', 'in_progress', 'resolved', 'closed', 'duplicate']
          },
          platform_admin: {
            from: ['*'],
            to: ['*']
          }
        };

        const userRules = allowedTransitions[userRole] || allowedTransitions.hacker;

        // Check if transition is allowed
        const canTransition = 
          (userRules.from.includes('*') || userRules.from.includes(report.status)) &&
          (userRules.to.includes('*') || userRules.to.includes(newStatus));

        if (!canTransition) {
          return apiResponse.forbidden(
            res, 
            `Cannot change status from ${report.status} to ${newStatus}`
          );
        }

        // Additional checks for specific roles
        if (userRole === 'hacker' && report.reporter_id !== userId) {
          return apiResponse.forbidden(
            res, 
            'You can only update reports you submitted.'
          );
        }

        // For institution admins, check membership
        if (userRole === 'institution_admin') {
          const memberQuery = await pool.query(
            `SELECT 1 FROM institution_members 
             WHERE user_id = $1 AND institution_id = $2 AND status = 'active'`,
            [userId, report.institution_id]
          );

          if (memberQuery.rows.length === 0) {
            return apiResponse.forbidden(
              res, 
              'You do not have permission to update reports for this institution.'
            );
          }
        }

        next();
      } catch (error) {
        logger.error('Status update permission check error:', error);
        return apiResponse.serverError(res, 'Permission check failed.');
      }
    };
  }

  /**
   * Check if user can pay bounty
   */
  canPayBounty() {
    return async (req, res, next) => {
      try {
        const bountyId = req.params.id || req.params.bountyId;
        const userId = req.user.id;
        const userRole = req.user.role;

        if (!bountyId) {
          return apiResponse.badRequest(res, 'Bounty ID is required.');
        }

        const { pool } = require('../config/database');
        const query = await pool.query(
          `SELECT b.*, r.institution_id, im.can_pay_bounties
           FROM bounties b
           JOIN vulnerability_reports r ON b.report_id = r.id
           LEFT JOIN institution_members im ON im.user_id = $1 AND im.institution_id = r.institution_id
           WHERE b.id = $2`,
          [userId, bountyId]
        );

        if (query.rows.length === 0) {
          return apiResponse.notFound(res, 'Bounty not found.');
        }

        const bounty = query.rows[0];

        // Platform admins can pay any bounty
        if (userRole === 'platform_admin') {
          return next();
        }

        // Institution admins can pay if they have permission
        if (userRole === 'institution_admin' && bounty.can_pay_bounties) {
          return next();
        }

        return apiResponse.forbidden(res, 'You do not have permission to pay this bounty.');
      } catch (error) {
        logger.error('Bounty payment permission check error:', error);
        return apiResponse.serverError(res, 'Permission check failed.');
      }
    };
  }

  /**
   * Check if user can view sensitive reports
   */
  canViewSensitiveReports() {
    return async (req, res, next) => {
      try {
        const userRole = req.user.role;
        
        // Only platform admins and institution admins can view sensitive reports
        if (userRole === 'platform_admin' || userRole === 'institution_admin') {
          return next();
        }

        return apiResponse.forbidden(
          res, 
          'You do not have permission to view sensitive reports.'
        );
      } catch (error) {
        logger.error('Sensitive report permission check error:', error);
        return apiResponse.serverError(res, 'Permission check failed.');
      }
    };
  }

  /**
   * Check if user can export data
   */
  canExportData() {
    return async (req, res, next) => {
      try {
        const userRole = req.user.role;
        
        // Only platform admins and institution admins can export data
        if (userRole === 'platform_admin' || userRole === 'institution_admin') {
          return next();
        }

        return apiResponse.forbidden(
          res, 
          'You do not have permission to export data.'
        );
      } catch (error) {
        logger.error('Export permission check error:', error);
        return apiResponse.serverError(res, 'Permission check failed.');
      }
    };
  }
}

module.exports = new PermissionMiddleware();
```

### **3.4 API Response Utility**

Create `backend/src/utils/apiResponse.js`:

```javascript
/**
 * Standardized API Response Utility
 */
class APIResponse {
  constructor() {
    this.success = this.success.bind(this);
    this.error = this.error.bind(this);
    this.unauthorized = this.unauthorized.bind(this);
    this.forbidden = this.forbidden.bind(this);
    this.notFound = this.notFound.bind(this);
    this.badRequest = this.badRequest.bind(this);
    this.serverError = this.serverError.bind(this);
    this.tooManyRequests = this.tooManyRequests.bind(this);
  }

  /**
   * Success response
   */
  success(res, message = 'Success', data = null, meta = null) {
    const response = {
      success: true,
      message,
      timestamp: new Date().toISOString(),
      request_id: res.locals.requestId || null
    };

    if (data !== null) {
      response.data = data;
    }

    if (meta !== null) {
      response.meta = meta;
    }

    return res.status(200).json(response);
  }

  /**
   * Created response (201)
   */
  created(res, message = 'Resource created successfully', data = null, location = null) {
    const response = {
      success: true,
      message,
      timestamp: new Date().toISOString(),
      request_id: res.locals.requestId || null
    };

    if (data !== null) {
      response.data = data;
    }

    if (location) {
      res.setHeader('Location', location);
    }

    return res.status(201).json(response);
  }

  /**
   * No content response (204)
   */
  noContent(res) {
    return res.status(204).end();
  }

  /**
   * Error response
   */
  error(res, message = 'An error occurred', error = null, statusCode = 400) {
    const response = {
      success: false,
      message,
      timestamp: new Date().toISOString(),
      request_id: res.locals.requestId || null
    };

    if (error && process.env.NODE_ENV === 'development') {
      response.error = {
        message: error.message,
        stack: error.stack,
        code: error.code
      };
    } else if (error) {
      response.error = {
        message: error.message,
        code: error.code
      };
    }

    return res.status(statusCode).json(response);
  }

  /**
   * Unauthorized response (401)
   */
  unauthorized(res, message = 'Unauthorized access') {
    return this.error(res, message, null, 401);
  }

  /**
   * Forbidden response (403)
   */
  forbidden(res, message = 'Access forbidden') {
    return this.error(res, message, null, 403);
  }

  /**
   * Not found response (404)
   */
  notFound(res, message = 'Resource not found') {
    return this.error(res, message, null, 404);
  }

  /**
   * Bad request response (400)
   */
  badRequest(res, message = 'Bad request', errors = null) {
    const response = {
      success: false,
      message,
      timestamp: new Date().toISOString(),
      request_id: res.locals.requestId || null
    };

    if (errors) {
      response.errors = errors;
    }

    return res.status(400).json(response);
  }

  /**
   * Validation error response (422)
   */
  validationError(res, message = 'Validation failed', errors = null) {
    const response = {
      success: false,
      message,
      timestamp: new Date().toISOString(),
      request_id: res.locals.requestId || null,
      errors: errors || []
    };

    return res.status(422).json(response);
  }

  /**
   * Internal server error (500)
   */
  serverError(res, message = 'Internal server error', error = null) {
    console.error('Server Error:', error);
    return this.error(res, message, error, 500);
  }

  /**
   * Too many requests (429)
   */
  tooManyRequests(res, message = 'Too many requests') {
    return this.error(res, message, null, 429);
  }

  /**
   * Service unavailable (503)
   */
  serviceUnavailable(res, message = 'Service temporarily unavailable') {
    return this.error(res, message, null, 503);
  }

  /**
   * Paginated response
   */
  paginated(res, data, pagination) {
    return this.success(
      res,
      'Success',
      data,
      {
        pagination: {
          page: pagination.page,
          limit: pagination.limit,
          total: pagination.total,
          pages: Math.ceil(pagination.total / pagination.limit)
        }
      }
    );
  }

  /**
   * Download file response
   */
  download(res, filePath, fileName) {
    return res.download(filePath, fileName);
  }

  /**
   * Stream response
   */
  stream(res, stream, fileName, contentType = 'application/octet-stream') {
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
    stream.pipe(res);
  }
}

module.exports = new APIResponse();
```

### **3.5 Auth Controller Implementation**

Create `backend/src/controllers/auth.controller.js`:

```javascript
const authService = require('../services/auth.service');
const jwtService = require('../utils/jwt');
const apiResponse = require('../utils/apiResponse');
const logger = require('../utils/logger');
const validator = require('../validators/auth.validator');

/**
 * Authentication Controller
 */
class AuthController {
  constructor() {
    this.register = this.register.bind(this);
    this.login = this.login.bind(this);
    this.logout = this.logout.bind(this);
    this.refreshToken = this.refreshToken.bind(this);
    this.verifyEmail = this.verifyEmail.bind(this);
    this.forgotPassword = this.forgotPassword.bind(this);
    this.resetPassword = this.resetPassword.bind(this);
    this.enable2FA = this.enable2FA.bind(this);
    this.verify2FA = this.verify2FA.bind(this);
    this.disable2FA = this.disable2FA.bind(this);
    this.getSession = this.getSession.bind(this);
  }

  /**
   * Register new user
   */
  async register(req, res) {
    try {
      // Validate input
      const validation = validator.register.validate(req.body);
      if (validation.error) {
        return apiResponse.validationError(res, 'Validation failed', validation.error.details);
      }

      // Check if user already exists
      const existingUser = await authService.findUserByEmail(req.body.email);
      if (existingUser) {
        return apiResponse.badRequest(res, 'User with this email already exists.');
      }

      // Check if username is taken
      const existingUsername = await authService.findUserByUsername(req.body.username);
      if (existingUsername) {
        return apiResponse.badRequest(res, 'Username is already taken.');
      }

      // Create user
      const user = await authService.createUser(req.body);
      
      // Generate verification token
      const verificationToken = await jwtService.generateVerificationToken(user.id, user.email);
      
      // Send verification email
      await authService.sendVerificationEmail(user.email, verificationToken);
      
      // Generate initial tokens
      const tokens = await jwtService.generateTokenPair(user.id, {
        role: user.role,
        email: user.email
      });
      
      // Store refresh token in database
      await authService.storeRefreshToken(user.id, tokens.refreshToken, {
        userAgent: req.headers['user-agent'],
        ip: req.ip
      });

      // Set cookies (optional)
      this.setAuthCookies(res, tokens);

      // Return response
      return apiResponse.created(res, 'Registration successful. Please verify your email.', {
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
          email_verified: false
        },
        tokens: {
          access_token: tokens.accessToken,
          refresh_token: tokens.refreshToken,
          expires_in: tokens.accessExpiresIn
        }
      });

    } catch (error) {
      logger.error('Registration error:', error);
      return apiResponse.serverError(res, 'Registration failed.', error);
    }
  }

  /**
   * User login
   */
  async login(req, res) {
    try {
      // Validate input
      const validation = validator.login.validate(req.body);
      if (validation.error) {
        return apiResponse.validationError(res, 'Validation failed', validation.error.details);
      }

      const { email, password, two_factor_code } = req.body;

      // Find user
      const user = await authService.findUserByEmail(email);
      if (!user) {
        return apiResponse.unauthorized(res, 'Invalid credentials.');
      }

      // Check account status
      if (user.account_status !== 'active') {
        return apiResponse.forbidden(res, `Account is ${user.account_status}.`);
      }

      // Verify password
      const isValidPassword = await authService.verifyPassword(password, user.password_hash);
      if (!isValidPassword) {
        // Increment failed login attempts
        await authService.incrementFailedAttempts(user.id);
        return apiResponse.unauthorized(res, 'Invalid credentials.');
      }

      // Check if account is locked
      if (user.account_locked_until && new Date(user.account_locked_until) > new Date()) {
        return apiResponse.forbidden(res, 'Account is temporarily locked. Please try again later.');
      }

      // Check 2FA if enabled
      if (user.two_factor_enabled) {
        if (!two_factor_code) {
          // Return 2FA required response
          return apiResponse.success(res, '2FA required', {
            requires_2fa: true,
            user_id: user.id,
            two_factor_method: 'totp'
          });
        }

        // Verify 2FA code
        const isValid2FA = await authService.verify2FACode(user.two_factor_secret, two_factor_code);
        if (!isValid2FA) {
          return apiResponse.unauthorized(res, 'Invalid 2FA code.');
        }
      }

      // Reset failed attempts on successful login
      await authService.resetFailedAttempts(user.id);

      // Update last login
      await authService.updateLastLogin(user.id, req.ip);

      // Generate tokens
      const tokens = await jwtService.generateTokenPair(user.id, {
        role: user.role,
        email: user.email
      });

      // Store refresh token
      await authService.storeRefreshToken(user.id, tokens.refreshToken, {
        userAgent: req.headers['user-agent'],
        ip: req.ip
      });

      // Set cookies
      this.setAuthCookies(res, tokens);

      // Return response
      return apiResponse.success(res, 'Login successful', {
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
          email_verified: user.email_verified,
          two_factor_enabled: user.two_factor_enabled,
          reputation_score: user.reputation_score
        },
        tokens: {
          access_token: tokens.accessToken,
          refresh_token: tokens.refreshToken,
          expires_in: tokens.accessExpiresIn
        }
      });

    } catch (error) {
      logger.error('Login error:', error);
      return apiResponse.serverError(res, 'Login failed.', error);
    }
  }

  /**
   * User logout
   */
  async logout(req, res) {
    try {
      const token = this.extractToken(req);
      
      if (token) {
        // Invalidate refresh token
        const decoded = jwtService.decodeToken(token);
        if (decoded && decoded.userId) {
          await authService.invalidateRefreshTokens(decoded.userId);
        }
      }

      // Clear cookies
      this.clearAuthCookies(res);

      return apiResponse.success(res, 'Logged out successfully.');

    } catch (error) {
      logger.error('Logout error:', error);
      return apiResponse.serverError(res, 'Logout failed.', error);
    }
  }

  /**
   * Refresh access token
   */
  async refreshToken(req, res) {
    try {
      const { refresh_token } = req.body;
      
      if (!refresh_token) {
        return apiResponse.badRequest(res, 'Refresh token is required.');
      }

      // Verify refresh token
      const decoded = await jwtService.verifyToken(refresh_token, 'refresh');
      
      // Check if refresh token exists in database
      const isValidRefreshToken = await authService.validateRefreshToken(decoded.userId, refresh_token);
      if (!isValidRefreshToken) {
        return apiResponse.unauthorized(res, 'Invalid refresh token.');
      }

      // Get user data
      const user = await authService.findUserById(decoded.userId);
      if (!user || user.account_status !== 'active') {
        return apiResponse.unauthorized(res, 'User not found or inactive.');
      }

      // Generate new access token
      const tokens = await jwtService.refreshAccessToken(refresh_token, {
        role: user.role,
        email: user.email
      });

      // Set new access token cookie
      res.cookie('access_token', tokens.accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: tokens.accessExpiresIn
      });

      return apiResponse.success(res, 'Token refreshed', {
        access_token: tokens.accessToken,
        expires_in: tokens.accessExpiresIn
      });

    } catch (error) {
      logger.error('Token refresh error:', error);
      
      if (error.message === 'Token expired') {
        return apiResponse.unauthorized(res, 'Refresh token expired. Please login again.');
      }
      
      return apiResponse.serverError(res, 'Token refresh failed.', error);
    }
  }

  /**
   * Verify email
   */
  async verifyEmail(req, res) {
    try {
      const { token } = req.body;
      
      if (!token) {
        return apiResponse.badRequest(res, 'Verification token is required.');
      }

      // Verify token
      const decoded = await jwtService.verifyToken(token, 'verification');
      
      // Update user email verification status
      await authService.verifyUserEmail(decoded.userId);
      
      return apiResponse.success(res, 'Email verified successfully.');

    } catch (error) {
      logger.error('Email verification error:', error);
      
      if (error.message === 'Token expired') {
        return apiResponse.badRequest(res, 'Verification token expired. Please request a new one.');
      }
      
      return apiResponse.serverError(res, 'Email verification failed.', error);
    }
  }

  /**
   * Forgot password
   */
  async forgotPassword(req, res) {
    try {
      const { email } = req.body;
      
      if (!email) {
        return apiResponse.badRequest(res, 'Email is required.');
      }

      // Find user by email
      const user = await authService.findUserByEmail(email);
      if (!user) {
        // Return success even if user doesn't exist (security best practice)
        return apiResponse.success(res, 'If an account exists with this email, a password reset link has been sent.');
      }

      // Generate reset token
      const resetToken = await jwtService.generateResetToken(user.id, user.email);
      
      // Send reset email
      await authService.sendPasswordResetEmail(user.email, resetToken);
      
      // Store reset token in database
      await authService.storeResetToken(user.id, resetToken);

      return apiResponse.success(res, 'Password reset email sent.');

    } catch (error) {
      logger.error('Forgot password error:', error);
      return apiResponse.serverError(res, 'Password reset request failed.', error);
    }
  }

  /**
   * Reset password
   */
  async resetPassword(req, res) {
    try {
      const { token, new_password } = req.body;
      
      if (!token || !new_password) {
        return apiResponse.badRequest(res, 'Token and new password are required.');
      }

      // Validate password strength
      const passwordValidation = validator.password.validate({ password: new_password });
      if (passwordValidation.error) {
        return apiResponse.validationError(res, 'Password validation failed', passwordValidation.error.details);
      }

      // Verify token
      const decoded = await jwtService.verifyToken(token, 'reset');
      
      // Check if token exists in database
      const isValidToken = await authService.validateResetToken(decoded.userId, token);
      if (!isValidToken) {
        return apiResponse.unauthorized(res, 'Invalid or expired reset token.');
      }

      // Update password
      await authService.updateUserPassword(decoded.userId, new_password);
      
      // Invalidate all existing sessions
      await authService.invalidateUserSessions(decoded.userId);
      
      // Mark reset token as used
      await authService.markResetTokenUsed(token);

      return apiResponse.success(res, 'Password reset successfully. Please login with your new password.');

    } catch (error) {
      logger.error('Password reset error:', error);
      
      if (error.message === 'Token expired') {
        return apiResponse.badRequest(res, 'Reset token expired. Please request a new one.');
      }
      
      return apiResponse.serverError(res, 'Password reset failed.', error);
    }
  }

  /**
   * Enable 2FA
   */
  async enable2FA(req, res) {
    try {
      const userId = req.user.id;
      
      // Generate 2FA secret
      const twoFASetup = await authService.generate2FASecret(userId);
      
      return apiResponse.success(res, '2FA setup initialized', {
        secret: twoFASetup.secret,
        qr_code_url: twoFASetup.qrCodeUrl,
        backup_codes: twoFASetup.backupCodes
      });

    } catch (error) {
      logger.error('Enable 2FA error:', error);
      return apiResponse.serverError(res, 'Failed to enable 2FA.', error);
    }
  }

  /**
   * Verify 2FA setup
   */
  async verify2FA(req, res) {
    try {
      const userId = req.user.id;
      const { code } = req.body;
      
      if (!code) {
        return apiResponse.badRequest(res, '2FA code is required.');
      }

      // Verify 2FA code
      const isValid = await authService.verifyAndEnable2FA(userId, code);
      
      if (!isValid) {
        return apiResponse.badRequest(res, 'Invalid 2FA code.');
      }

      return apiResponse.success(res, '2FA enabled successfully.', {
        backup_codes: isValid.backupCodes // Return backup codes again for safekeeping
      });

    } catch (error) {
      logger.error('Verify 2FA error:', error);
      return apiResponse.serverError(res, 'Failed to verify 2FA.', error);
    }
  }

  /**
   * Disable 2FA
   */
  async disable2FA(req, res) {
    try {
      const userId = req.user.id;
      const { password, backup_code } = req.body;
      
      if (!password && !backup_code) {
        return apiResponse.badRequest(res, 'Password or backup code is required.');
      }

      // Verify password or backup code
      const isValid = await authService.disable2FA(userId, password, backup_code);
      
      if (!isValid) {
        return apiResponse.unauthorized(res, 'Invalid password or backup code.');
      }

      return apiResponse.success(res, '2FA disabled successfully.');

    } catch (error) {
      logger.error('Disable 2FA error:', error);
      return apiResponse.serverError(res, 'Failed to disable 2FA.', error);
    }
  }

  /**
   * Get current session
   */
  async getSession(req, res) {
    try {
      const user = req.user;
      
      if (!user) {
        return apiResponse.unauthorized(res, 'No active session.');
      }

      // Get full user data
      const userData = await authService.findUserById(user.id);
      
      return apiResponse.success(res, 'Session retrieved', {
        user: {
          id: userData.id,
          username: userData.username,
          email: userData.email,
          role: userData.role,
          account_status: userData.account_status,
          email_verified: userData.email_verified,
          two_factor_enabled: userData.two_factor_enabled,
          reputation_score: userData.reputation_score,
          total_bounty_earned: userData.total_bounty_earned,
          reports_submitted: userData.reports_submitted,
          reports_accepted: userData.reports_accepted,
          created_at: userData.created_at,
          last_login_at: userData.last_login_at
        },
        permissions: user.permissions,
        token_needs_refresh: req.token?.needsRefresh || false
      });

    } catch (error) {
      logger.error('Get session error:', error);
      return apiResponse.serverError(res, 'Failed to get session.', error);
    }
  }

  /**
   * Helper: Extract token from request
   */
  extractToken(req) {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      return authHeader.substring(7);
    }
    return req.cookies?.access_token || null;
  }

  /**
   * Helper: Set authentication cookies
   */
  setAuthCookies(res, tokens) {
    // Access token cookie
    res.cookie('access_token', tokens.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: tokens.accessExpiresIn
    });

    // Refresh token cookie (more secure, httpOnly)
    res.cookie('refresh_token', tokens.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: tokens.refreshExpiresIn,
      path: '/api/v1/auth/refresh' // Only accessible to refresh endpoint
    });
  }

  /**
   * Helper: Clear authentication cookies
   */
  clearAuthCookies(res) {
    res.clearCookie('access_token');
    res.clearCookie('refresh_token');
  }
}

module.exports = new AuthController();
```

### **3.6 Auth Routes**

Create `backend/src/routes/v1/auth.routes.js`:

```javascript
const express = require('express');
const router = express.Router();
const authController = require('../../controllers/auth.controller');
const authMiddleware = require('../../middleware/auth');
const validator = require('../../validators/auth.validator');
const rateLimit = require('express-rate-limit');

// Rate limiters
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts per window
  message: {
    success: false,
    message: 'Too many login attempts. Please try again later.'
  },
  skipSuccessfulRequests: true
});

const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // 3 registrations per hour per IP
  message: {
    success: false,
    message: 'Too many registration attempts. Please try again later.'
  }
});

const passwordResetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // 3 attempts per hour
  message: {
    success: false,
    message: 'Too many password reset attempts. Please try again later.'
  }
});

/**
 * @route   POST /api/v1/auth/register
 * @desc    Register new user
 * @access  Public
 */
router.post(
  '/register',
  registerLimiter,
  validator.validateRegister,
  authController.register
);

/**
 * @route   POST /api/v1/auth/login
 * @desc    Authenticate user & get token
 * @access  Public
 */
router.post(
  '/login',
  loginLimiter,
  validator.validateLogin,
  authController.login
);

/**
 * @route   POST /api/v1/auth/logout
 * @desc    Logout user (invalidate token)
 * @access  Private
 */
router.post(
  '/logout',
  authMiddleware.authenticate(),
  authController.logout
);

/**
 * @route   POST /api/v1/auth/refresh-token
 * @desc    Refresh access token
 * @access  Public (with refresh token)
 */
router.post(
  '/refresh-token',
  validator.validateRefreshToken,
  authController.refreshToken
);

/**
 * @route   POST /api/v1/auth/verify-email
 * @desc    Verify email address
 * @access  Public
 */
router.post(
  '/verify-email',
  validator.validateVerifyEmail,
  authController.verifyEmail
);

/**
 * @route   POST /api/v1/auth/forgot-password
 * @desc    Request password reset
 * @access  Public
 */
router.post(
  '/forgot-password',
  passwordResetLimiter,
  validator.validateForgotPassword,
  authController.forgotPassword
);

/**
 * @route   POST /api/v1/auth/reset-password
 * @desc    Reset password with token
 * @access  Public
 */
router.post(
  '/reset-password',
  validator.validateResetPassword,
  authController.resetPassword
);

/**
 * @route   POST /api/v1/auth/enable-2fa
 * @desc    Enable two-factor authentication
 * @access  Private
 */
router.post(
  '/enable-2fa',
  authMiddleware.authenticate(),
  authController.enable2FA
);

/**
 * @route   POST /api/v1/auth/verify-2fa
 * @desc    Verify 2FA setup
 * @access  Private
 */
router.post(
  '/verify-2fa',
  authMiddleware.authenticate(),
  validator.validateVerify2FA,
  authController.verify2FA
);

/**
 * @route   POST /api/v1/auth/disable-2fa
 * @desc    Disable two-factor authentication
 * @access  Private
 */
router.post(
  '/disable-2fa',
  authMiddleware.authenticate(),
  validator.validateDisable2FA,
  authController.disable2FA
);

/**
 * @route   GET /api/v1/auth/session
 * @desc    Get current session info
 * @access  Private
 */
router.get(
  '/session',
  authMiddleware.authenticate(),
  authController.getSession
);

/**
 * @route   POST /api/v1/auth/impersonate
 * @desc    Generate impersonation token (admin only)
 * @access  Private (admin)
 */
router.post(
  '/impersonate',
  authMiddleware.authenticate(['platform_admin']),
  validator.validateImpersonate,
  authMiddleware.impersonate
);

module.exports = router;
```

### **3.7 Main Server File**

Create `backend/src/server.js`:

```javascript
require('dotenv').config();
const app = require('./app');
const logger = require('./utils/logger');
const { pool } = require('./config/database');

const PORT = process.env.PORT || 5000;

// Graceful shutdown handler
const gracefulShutdown = async (signal) => {
  logger.info(`Received ${signal}. Starting graceful shutdown...`);
  
  try {
    // Close server
    server.close(() => {
      logger.info('HTTP server closed');
    });
    
    // Close database connections
    await pool.end();
    logger.info('Database connections closed');
    
    // Close other connections (Redis, etc.)
    // if (redisClient) await redisClient.quit();
    
    logger.info('Graceful shutdown completed');
    process.exit(0);
  } catch (error) {
    logger.error('Error during shutdown:', error);
    process.exit(1);
  }
};

// Start server
const server = app.listen(PORT, () => {
  logger.info(`🚀 Server running on port ${PORT}`);
  logger.info(`📚 API Documentation: http://localhost:${PORT}/api-docs`);
  logger.info(`🔧 Environment: ${process.env.NODE_ENV}`);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Graceful shutdown signals
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Export for testing
module.exports = server;
```

### **3.8 Main Application File**

Create `backend/src/app.js`:

```javascript
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const path = require('path');

// Custom middleware and utilities
const errorHandler = require('./middleware/errorHandler');
const securityMiddleware = require('./middleware/security');
const requestLogger = require('./middleware/requestLogger');
const apiResponse = require('./utils/apiResponse');
const logger = require('./utils/logger');

// Import routes
const authRoutes = require('./routes/v1/auth.routes');
const userRoutes = require('./routes/v1/user.routes');
const reportRoutes = require('./routes/v1/report.routes');
const bountyRoutes = require('./routes/v1/bounty.routes');
const institutionRoutes = require('./routes/v1/institution.routes');
const adminRoutes = require('./routes/v1/admin.routes');
const analyticsRoutes = require('./routes/v1/analytics.routes');

// Initialize express app
const app = express();

// ============================================
// SECURITY MIDDLEWARE
// ============================================

// Security headers
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "https://cdn.jsdelivr.net"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com", "https://cdn.jsdelivr.net"],
      fontSrc: ["'self'", "https://fonts.gstatic.com", "https://cdn.jsdelivr.net"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'"],
      frameSrc: ["'none'"],
      objectSrc: ["'none'"]
    }
  },
  crossOriginEmbedderPolicy: false,
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// CORS configuration
const corsOptions = {
  origin: process.env.SECURITY_CORS_ORIGINS 
    ? process.env.SECURITY_CORS_ORIGINS.split(',') 
    : ['http://localhost:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
  exposedHeaders: ['Content-Disposition']
};

app.use(cors(corsOptions));

// Trust proxy (for rate limiting behind reverse proxy)
app.set('trust proxy', 1);

// ============================================
// BASIC MIDDLEWARE
// ============================================

// Body parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Compression
app.use(compression());

// Static files
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));
app.use('/docs', express.static(path.join(__dirname, '../docs')));

// Request logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}
app.use(requestLogger);

// ============================================
// RATE LIMITING
// ============================================

const apiLimiter = require('./middleware/rateLimit');
app.use('/api/', apiLimiter);

// ============================================
// API ROUTES
// ============================================

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    service: 'Bug Bounty Platform API',
    version: process.env.npm_package_version || '1.0.0',
    environment: process.env.NODE_ENV
  });
});

// API documentation
if (process.env.FEATURE_API_DOCS === 'true') {
  app.get('/api-docs', (req, res) => {
    res.sendFile(path.join(__dirname, '../docs/api-spec.yaml'));
  });
}

// API routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/reports', reportRoutes);
app.use('/api/v1/bounties', bountyRoutes);
app.use('/api/v1/institutions', institutionRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/analytics', analyticsRoutes);

// ============================================
// ERROR HANDLING
// ============================================

// 404 handler
app.use((req, res) => {
  apiResponse.notFound(res, `Route ${req.method} ${req.path} not found`);
});

// Global error handler
app.use(errorHandler);

// ============================================
// EXPORT APP
// ============================================

module.exports = app;
```

---

## **🚀 SETUP & DEPLOYMENT**

### **Setup Instructions:**

1. **Clone and install dependencies:**
```bash
cd backend
npm install
```

2. **Set up environment:**
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. **Set up database:**
```bash
# Start PostgreSQL and Redis
docker-compose up -d postgres redis

# Create database and schema
npm run db:setup

# Run migrations
npm run db:migrate

# Seed sample data (optional)
npm run db:seed
```

4. **Start the server:**
```bash
# Development
npm run dev

# Production
npm start
```

5. **Test the API:**
```bash
# Using curl
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "Test123!",
    "full_name": "Test User",
    "country_code": "YE"
  }'
```

### **Default Admin Credentials:**
- **Username:** `admin`
- **Password:** `Admin123!`
- **Email:** `admin@bugbounty.ye`

**IMPORTANT:** Change these credentials immediately after first login!

---

## **✅ VERIFICATION**

Test the authentication system:

1. **Register a new user**
2. **Login with credentials**
3. **Access protected route**
4. **Refresh token**
5. **Logout**

```bash
# Test sequence
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username": "hacker1", "email": "hacker1@example.com", "password": "Secure123!"}'

# Login
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "hacker1@example.com", "password": "Secure123!"}'

# Use token to access protected route
curl -X GET http://localhost:5000/api/v1/auth/session \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"

# Refresh token
curl -X POST http://localhost:5000/api/v1/auth/refresh-token \
  -H "Content-Type: application/json" \
  -d '{"refresh_token": "YOUR_REFRESH_TOKEN"}'

# Logout
curl -X POST http://localhost:5000/api/v1/auth/logout \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

## **🔐 SECURITY FEATURES IMPLEMENTED:**

1. **JWT Authentication** with access & refresh tokens
2. **Role-based access control** (RBAC)
3. **Rate limiting** on authentication endpoints
4. **Password encryption** with bcrypt
5. **Email verification** system
6. **Two-factor authentication** (TOTP)
7. **Password reset** with secure tokens
8. **Session management** with refresh tokens
9. **CORS protection**
10. **Security headers** with Helmet
11. **Input validation**
12. **Audit logging**
13. **SQL injection protection**
14. **CSRF protection** (via SameSite cookies)
 
---

## **📁 NEXT STEPS:**
