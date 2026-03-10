-- -- ============================================
-- -- Yemen Bug Bounty Platform - Secure Schema v1.0
-- -- ============================================
-- -- Author: Waheeb Edrees
-- -- Date: 2024-01-15
-- -- Description: Complete production-ready schema with Yemen compliance
-- -- ============================================

-- -- Clean installation
-- DROP SCHEMA IF EXISTS bug_bounty CASCADE;
-- CREATE SCHEMA bug_bounty;
-- SET search_path TO bug_bounty;

-- -- Harden database security
-- REVOKE ALL ON DATABASE postgres FROM PUBLIC;
-- REVOKE CREATE ON SCHEMA public FROM PUBLIC;

-- -- Enable required extensions
-- CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
-- CREATE EXTENSION IF NOT EXISTS "pgcrypto";
-- CREATE EXTENSION IF NOT EXISTS "pg_stat_statements";
-- CREATE EXTENSION IF NOT EXISTS "pg_trgm";
-- CREATE EXTENSION IF NOT EXISTS "unaccent";
-- CREATE EXTENSION IF NOT EXISTS "pg_partman";

-- -- ============================================
-- -- 1. YEMEN-SPECIFIC ENUMS & TYPES
-- -- ============================================

-- -- Yemeni Governorates (official 22 governorates)
-- CREATE TYPE yemen_governorate AS ENUM (
--     'Aden', 'Amran', 'Abyan', 'Al_Bayda', 'Al_Dhalee', 
--     'Al_Hudaydah', 'Al_Jawf', 'Al_Mahrah', 'Al_Mahwit',
--     'Amanat_Al_Asimah', 'Dhamar', 'Hadramaut', 'Hajjah',
--     'Ibb', 'Lahij', 'Marib', 'Raymah', 'Saada', 'Sanaa',
--     'Shabwah', 'Socotra', 'Taiz'
-- );

-- -- Yemeni Institutions
-- CREATE TYPE yemen_institution_type AS ENUM (
--     'government_ministry',
--     'government_agency',
--     'military',
--     'security_forces',
--     'central_bank',
--     'commercial_bank',
--     'telecom',
--     'energy_oil_gas',
--     'water_sanitation',
--     'health_hospital',
--     'education_university',
--     'transportation',
--     'critical_infrastructure',
--     'private_corporation',
--     'ngo_international',
--     'other'
-- );

-- -- Yemeni Compliance Status
-- CREATE TYPE yemen_compliance_status AS ENUM (
--     'pending',
--     'under_review',
--     'nca_approved',
--     'cb_approved',
--     'compliance_met',
--     'non_compliant',
--     'suspended'
-- );

-- -- Payment Methods in Yemen
-- CREATE TYPE yemen_payment_method AS ENUM (
--     'bank_transfer_yer',
--     'bank_transfer_usd',
--     'western_union',
--     'moneygram',
--     'hawala',
--     'crypto',
--     'paypal',
--     'cash_delivery',
--     'other'
-- );

-- -- Report Classification Levels (Yemen)
-- CREATE TYPE yemen_classification_level AS ENUM (
--     'public',
--     'internal',
--     'confidential',
--     'secret',
--     'top_secret',
--     'restricted'
-- );

-- -- ============================================
-- -- 2. ENCRYPTION KEY MANAGEMENT (KMS Integration)
-- -- ============================================

-- CREATE TABLE encryption_keys (
--     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
--     -- KMS Integration
--     kms_key_id VARCHAR(100) UNIQUE NOT NULL,
--     kms_arn VARCHAR(255),
--     kms_region VARCHAR(50) DEFAULT 'me-south-1',
    
--     -- Key Metadata
--     alias VARCHAR(100) NOT NULL,
--     description TEXT,
    
--     -- Key Specifications
--     algorithm VARCHAR(50) DEFAULT 'AES-256-GCM',
--     key_size INTEGER DEFAULT 256,
--     key_version INTEGER DEFAULT 1,
--     key_state VARCHAR(20) DEFAULT 'ENABLED' 
--         CHECK (key_state IN ('ENABLED', 'DISABLED', 'PENDING_ROTATION', 'PENDING_DELETION', 'DELETED')),
    
--     -- Quantum Resistance
--     quantum_resistant BOOLEAN DEFAULT FALSE,
--     post_quantum_algorithm VARCHAR(50),
    
--     -- Key Rotation
--     rotation_period_days INTEGER DEFAULT 90,
--     last_rotated_at TIMESTAMPTZ,
--     next_rotation_at TIMESTAMPTZ GENERATED ALWAYS AS 
--         (last_rotated_at + (rotation_period_days || ' days')::INTERVAL) STORED,
    
--     -- Usage Tracking
--     usage_count INTEGER DEFAULT 0,
--     last_used_at TIMESTAMPTZ,
    
--     -- Yemen Compliance
--     yemen_nca_approved BOOLEAN DEFAULT FALSE,
--     nca_approval_date DATE,
--     nca_certificate_number VARCHAR(100),
    
--     -- Audit Trail
--     created_at TIMESTAMPTZ DEFAULT NOW(),
--     created_by UUID,
--     updated_at TIMESTAMPTZ DEFAULT NOW(),
    
--     -- Constraints
--     CONSTRAINT valid_rotation CHECK (rotation_period_days >= 30 AND rotation_period_days <= 365)
-- );

-- CREATE INDEX idx_encryption_keys_state ON encryption_keys(key_state);
-- CREATE INDEX idx_encryption_keys_rotation ON encryption_keys(next_rotation_at);
-- CREATE INDEX idx_encryption_keys_nca ON encryption_keys(yemen_nca_approved, nca_approval_date);

-- -- ============================================
-- -- 3. YEMEN COMPLIANCE & REGULATORY FRAMEWORK
-- -- ============================================

-- -- Yemen National Cybersecurity Authority (NCA) Compliance
-- CREATE TABLE yemen_nca_compliance (
--     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
--     institution_id UUID, -- Foreign key added later
--     user_id UUID,       -- Foreign key added later
    
--     -- NCA Registration
--     nca_certificate_number VARCHAR(100) UNIQUE,
--     nca_license_type VARCHAR(50),
--     nca_license_issued_date DATE,
--     nca_license_expiry_date DATE,
    
--     -- Compliance Officers
--     nca_compliance_officer_name VARCHAR(200),
--     nca_compliance_officer_email VARCHAR(255),
--     nca_compliance_officer_phone VARCHAR(20),
    
--     -- Yemen Central Bank Compliance
--     yemen_cb_license_number VARCHAR(100),
--     cb_license_issued_date DATE,
--     cb_license_expiry_date DATE,
--     cb_aml_officer_name VARCHAR(200),
--     cb_aml_officer_contact VARCHAR(255),
    
--     -- Data Protection Compliance
--     data_protection_officer_name VARCHAR(200),
--     data_protection_officer_email VARCHAR(255),
--     data_processing_registry_number VARCHAR(100),
    
--     -- Audit Status
--     last_compliance_audit_date DATE,
--     next_compliance_audit_date DATE,
--     compliance_status yemen_compliance_status DEFAULT 'pending',
--     compliance_score INTEGER CHECK (compliance_score >= 0 AND compliance_score <= 100),
    
--     -- Audit Trail
--     created_at TIMESTAMPTZ DEFAULT NOW(),
--     updated_at TIMESTAMPTZ DEFAULT NOW(),
--     audited_by UUID,
--     audit_notes TEXT
-- );

-- -- Yemen Legal Framework References
-- CREATE TABLE yemen_legal_frameworks (
--     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
--     -- Legal Document
--     law_name_ar VARCHAR(500) NOT NULL,
--     law_name_en VARCHAR(500),
--     law_number VARCHAR(100),
--     issuing_authority VARCHAR(200),
--     issue_date DATE,
--     effective_date DATE,
    
--     -- Applicability
--     applicable_to yemen_institution_type[],
--     relevant_articles TEXT[],
    
--     -- Requirements
--     requirements_summary TEXT,
--     compliance_deadline DATE,
--     penalties TEXT,
    
--     -- Document References
--     official_gazette_number VARCHAR(100),
--     gazette_date DATE,
--     document_url TEXT,
    
--     -- Status
--     is_active BOOLEAN DEFAULT TRUE,
--     created_at TIMESTAMPTZ DEFAULT NOW(),
--     updated_at TIMESTAMPTZ DEFAULT NOW()
-- );

-- -- ============================================
-- -- 4. CORE USERS WITH YEMEN VERIFICATION
-- -- ============================================

-- CREATE TABLE users (
--     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
--     -- Authentication Identifiers
--     username VARCHAR(50) UNIQUE NOT NULL CHECK (LENGTH(username) >= 3),
--     email VARCHAR(255) UNIQUE NOT NULL,
    
--     -- Password Security
--     password_hash VARCHAR(255) NOT NULL,
--     password_version INTEGER DEFAULT 1,
--     password_changed_at TIMESTAMPTZ DEFAULT NOW(),
--     password_expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '90 days'),
    
--     -- Multi-Factor Authentication
--     mfa_enabled BOOLEAN DEFAULT FALSE,
--     mfa_type VARCHAR(20) CHECK (mfa_type IN ('totp', 'sms', 'email', 'webauthn', NULL)),
--     mfa_secret_encrypted BYTEA,
--     mfa_secret_iv BYTEA,
--     mfa_secret_auth_tag BYTEA,
--     backup_codes_hash TEXT[],
--     last_mfa_used_at TIMESTAMPTZ,
    
--     -- Personal Information (Encrypted)
--     full_name_encrypted BYTEA,
--     full_name_iv BYTEA,
--     full_name_auth_tag BYTEA,
    
--     full_name_ar_encrypted BYTEA,
--     full_name_ar_iv BYTEA,
--     full_name_ar_auth_tag BYTEA,
    
--     -- Yemen-Specific Identification
--     national_id_number_encrypted BYTEA,
--     national_id_number_iv BYTEA,
--     national_id_number_auth_tag BYTEA,
    
--     passport_number_encrypted BYTEA,
--     passport_number_iv BYTEA,
--     passport_number_auth_tag BYTEA,
    
--     -- Location
--     country_code CHAR(2) DEFAULT 'YE',
--     governorate yemen_governorate,
--     city VARCHAR(100),
    
--     -- Contact Information
--     phone_number_encrypted BYTEA,
--     phone_number_iv BYTEA,
--     phone_number_auth_tag BYTEA,
    
--     email_verified BOOLEAN DEFAULT FALSE,
--     phone_verified BOOLEAN DEFAULT FALSE,
--     verified_at TIMESTAMPTZ,
    
--     -- Professional Information
--     occupation VARCHAR(100),
--     organization VARCHAR(200),
--     github_username VARCHAR(50),
--     linkedin_url VARCHAR(255),
    
--     -- Security Profile
--     pgp_public_key TEXT,
--     pgp_key_fingerprint VARCHAR(50),
--     security_clearance_level INTEGER DEFAULT 1,
    
--     -- Account Status
--     account_status VARCHAR(20) DEFAULT 'pending_verification'
--         CHECK (account_status IN (
--             'pending_verification', 
--             'active', 
--             'suspended', 
--             'locked', 
--             'deactivated',
--             'under_review'
--         )),
    
--     -- Login Security
--     last_login_at TIMESTAMPTZ,
--     last_login_ip INET,
--     failed_login_attempts INTEGER DEFAULT 0,
--     account_locked_until TIMESTAMPTZ,
    
--     -- Reputation System
--     reputation_score INTEGER DEFAULT 0,
--     total_bounty_earned DECIMAL(15, 2) DEFAULT 0.00,
--     reports_submitted INTEGER DEFAULT 0,
--     reports_accepted INTEGER DEFAULT 0,
    
--     -- Yemen Compliance Status
--     yemen_verified BOOLEAN DEFAULT FALSE,
--     verification_method VARCHAR(50),
--     verification_document_url TEXT,
    
--     -- Metadata
--     created_at TIMESTAMPTZ DEFAULT NOW(),
--     updated_at TIMESTAMPTZ DEFAULT NOW(),
--     last_seen_at TIMESTAMPTZ,
    
--     -- Constraints
--     CONSTRAINT valid_email CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
--     CONSTRAINT reputation_bounds CHECK (reputation_score >= 0 AND reputation_score <= 10000)
-- );

-- -- Yemen ID Verification Tracking
-- CREATE TABLE yemen_id_verification (
--     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
--     user_id UUID NOT NULL,
    
--     -- Verification Details
--     verification_type VARCHAR(50) NOT NULL CHECK (verification_type IN ('national_id', 'passport', 'biometric')),
--     verification_status VARCHAR(20) DEFAULT 'pending' 
--         CHECK (verification_status IN ('pending', 'verified', 'rejected', 'expired')),
    
--     -- Document Details
--     document_number_hash VARCHAR(255) NOT NULL,
--     document_expiry_date DATE,
--     issuing_authority VARCHAR(100),
    
--     -- Verification Proof
--     front_image_url TEXT,
--     back_image_url TEXT,
--     selfie_image_url TEXT,
--     verification_match_score DECIMAL(5,2),
    
--     -- Yemen-Specific
--     governorate yemen_governorate,
--     place_of_issue VARCHAR(100),
    
--     -- Processing
--     verified_by UUID,
--     verified_at TIMESTAMPTZ,
--     verification_notes TEXT,
    
--     -- Metadata
--     created_at TIMESTAMPTZ DEFAULT NOW(),
--     updated_at TIMESTAMPTZ DEFAULT NOW(),
    
--     -- Foreign key will be added after users table exists
--     CONSTRAINT unique_user_verification UNIQUE(user_id, verification_type)
-- );

-- -- ============================================
-- -- 5. RBAC SYSTEM WITH YEMEN CONTEXT
-- -- ============================================

-- -- System Roles
-- CREATE TABLE system_roles (
--     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
--     -- Role Identification
--     code VARCHAR(50) UNIQUE NOT NULL,
--     name VARCHAR(100) NOT NULL,
--     name_ar VARCHAR(100),
--     description TEXT,
--     description_ar TEXT,
    
--     -- Role Properties
--     is_system_role BOOLEAN DEFAULT TRUE,
--     is_default BOOLEAN DEFAULT FALSE,
--     precedence INTEGER DEFAULT 100 CHECK (precedence >= 0),
    
--     -- Yemen Context
--     requires_yemen_verification BOOLEAN DEFAULT FALSE,
--     minimum_clearance_level INTEGER DEFAULT 1,
    
--     -- Metadata
--     created_at TIMESTAMPTZ DEFAULT NOW(),
--     updated_at TIMESTAMPTZ DEFAULT NOW(),
--     deprecated_at TIMESTAMPTZ
-- );

-- -- Default System Roles
-- INSERT INTO system_roles (code, name, name_ar, description, precedence, requires_yemen_verification) VALUES
-- ('platform_admin', 'Platform Administrator', 'مدير النظام', 'Full system access', 1, TRUE),
-- ('security_analyst', 'Security Analyst', 'محلل أمني', 'Review and triage vulnerability reports', 10, FALSE),
-- ('compliance_officer', 'Compliance Officer', 'مسؤول الامتثال', 'Monitor Yemen compliance requirements', 20, TRUE),
-- ('hacker', 'Security Researcher', 'باحث أمني', 'Submit vulnerability reports', 100, FALSE),
-- ('institution_owner', 'Institution Owner', 'مالك المؤسسة', 'Manage institution and bounty programs', 30, TRUE),
-- ('institution_admin', 'Institution Administrator', 'مدير المؤسسة', 'Manage institution settings', 40, TRUE),
-- ('institution_security', 'Security Team Member', 'عضو فريق الأمن', 'Triage and respond to reports', 50, TRUE),
-- ('institution_viewer', 'Institution Viewer', 'مشاهد المؤسسة', 'View-only access to institution reports', 60, TRUE);

-- -- Permissions
-- CREATE TABLE permissions (
--     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
--     -- Permission Identification
--     code VARCHAR(100) UNIQUE NOT NULL CHECK (code ~ '^[a-z_]+:[a-z_]+$'),
--     name VARCHAR(200) NOT NULL,
--     name_ar VARCHAR(200),
--     description TEXT,
--     description_ar TEXT,
    
--     -- Category
--     category VARCHAR(50) NOT NULL
--         CHECK (category IN (
--             'user_management', 'report_management', 'institution_management',
--             'bounty_management', 'system_management', 'audit_management',
--             'security_management', 'compliance_management'
--         )),
    
--     -- Security Level
--     risk_level VARCHAR(20) DEFAULT 'medium'
--         CHECK (risk_level IN ('critical', 'high', 'medium', 'low', 'info')),
    
--     -- Yemen Context
--     requires_yemen_clearance BOOLEAN DEFAULT FALSE,
--     minimum_clearance_level INTEGER DEFAULT 1,
    
--     -- Metadata
--     created_at TIMESTAMPTZ DEFAULT NOW(),
--     deprecated_at TIMESTAMPTZ
-- );

-- -- Role-Permission Mapping
-- CREATE TABLE role_permissions (
--     role_id UUID NOT NULL,
--     permission_id UUID NOT NULL,
    
--     -- Grant Details
--     granted_at TIMESTAMPTZ DEFAULT NOW(),
--     granted_by UUID,
--     grant_reason TEXT,
    
--     -- Context
--     scope_type VARCHAR(50) DEFAULT 'global',
--     scope_id UUID,
    
--     -- Temporal Constraints
--     expires_at TIMESTAMPTZ,
--     is_active BOOLEAN DEFAULT TRUE,
    
--     -- Metadata
--     created_at TIMESTAMPTZ DEFAULT NOW(),
    
--     PRIMARY KEY (role_id, permission_id, scope_type, scope_id),
--     CONSTRAINT valid_expiry CHECK (expires_at IS NULL OR expires_at > granted_at)
-- );

-- -- User Roles
-- CREATE TABLE user_roles (
--     user_id UUID NOT NULL,
--     role_id UUID NOT NULL,
    
--     -- Assignment Details
--     assigned_at TIMESTAMPTZ DEFAULT NOW(),
--     assigned_by UUID,
--     assignment_reason TEXT,
    
--     -- Context
--     scope_type VARCHAR(50) DEFAULT 'global',
--     scope_id UUID,
    
--     -- Temporal Constraints
--     expires_at TIMESTAMPTZ,
--     is_active BOOLEAN DEFAULT TRUE,
    
--     -- Metadata
--     created_at TIMESTAMPTZ DEFAULT NOW(),
    
--     PRIMARY KEY (user_id, role_id, scope_type, scope_id),
--     CONSTRAINT valid_expiry CHECK (expires_at IS NULL OR expires_at > assigned_at)
-- );

-- -- ============================================
-- -- 6. SECURE SESSION MANAGEMENT
-- -- ============================================

-- CREATE TABLE user_sessions (
--     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
--     user_id UUID NOT NULL,
    
--     -- Session Identifiers
--     session_token_hash VARCHAR(255) NOT NULL UNIQUE,
--     refresh_token_hash VARCHAR(255) NOT NULL UNIQUE,
--     device_id VARCHAR(200) NOT NULL,
    
--     -- Device Information
--     device_fingerprint JSONB NOT NULL,
--     device_name VARCHAR(100),
--     device_type VARCHAR(50) CHECK (device_type IN ('desktop', 'mobile', 'tablet', 'unknown')),
--     user_agent TEXT,
    
--     -- Network Information
--     ip_address INET NOT NULL,
--     ip_country VARCHAR(2),
--     ip_city VARCHAR(100),
--     vpn_detected BOOLEAN DEFAULT FALSE,
--     proxy_detected BOOLEAN DEFAULT FALSE,
    
--     -- Session Validity
--     issued_at TIMESTAMPTZ DEFAULT NOW(),
--     access_token_expires_at TIMESTAMPTZ NOT NULL,
--     refresh_token_expires_at TIMESTAMPTZ NOT NULL,
--     last_activity_at TIMESTAMPTZ DEFAULT NOW(),
    
--     -- Security Controls
--     is_revoked BOOLEAN DEFAULT FALSE,
--     revoked_at TIMESTAMPTZ,
--     revocation_reason VARCHAR(100),
    
--     -- Risk Assessment
--     risk_score INTEGER DEFAULT 0 CHECK (risk_score >= 0 AND risk_score <= 100),
--     risk_reasons TEXT[],
--     is_risky BOOLEAN GENERATED ALWAYS AS (risk_score > 70) STORED,
    
--     -- Metadata
--     created_at TIMESTAMPTZ DEFAULT NOW(),
    
--     -- Constraints
--     CONSTRAINT valid_token_expiry CHECK (access_token_expires_at < refresh_token_expires_at)
-- );

-- -- Session Activity Logs
-- CREATE TABLE session_activities (
--     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
--     session_id UUID NOT NULL,
--     user_id UUID NOT NULL,
    
--     -- Activity Details
--     action VARCHAR(100) NOT NULL,
--     endpoint VARCHAR(500),
--     http_method VARCHAR(10),
--     resource_id UUID,
    
--     -- Request/Response
--     request_metadata JSONB,
--     response_status INTEGER CHECK (response_status >= 100 AND response_status <= 599),
--     response_time_ms INTEGER,
    
--     -- Security Context
--     ip_address INET,
--     user_agent TEXT,
    
--     -- Metadata
--     occurred_at TIMESTAMPTZ DEFAULT NOW(),
    
--     -- Index for partitioning
--     created_at TIMESTAMPTZ DEFAULT NOW()
-- ) PARTITION BY RANGE (created_at);

-- -- Create monthly partitions for session activities
-- CREATE TABLE session_activities_y2024m01 PARTITION OF session_activities
--     FOR VALUES FROM ('2024-01-01') TO ('2024-02-01');

-- -- ============================================
-- -- 7. YEMEN INSTITUTIONS WITH COMPLIANCE
-- -- ============================================

-- CREATE TABLE institutions (
--     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
--     -- Basic Information
--     name VARCHAR(200) NOT NULL,
--     name_ar VARCHAR(200),
--     legal_name VARCHAR(200),
--     description TEXT,
--     description_ar TEXT,
    
--     -- Contact Information (Encrypted)
--     contact_email_encrypted BYTEA,
--     contact_email_iv BYTEA,
--     contact_email_auth_tag BYTEA,
    
--     security_email VARCHAR(255),
--     website_url VARCHAR(500),
    
--     -- Yemen Classification
--     institution_type yemen_institution_type NOT NULL,
--     governorate yemen_governorate NOT NULL,
--     classification yemen_classification_level DEFAULT 'confidential',
    
--     -- Yemen Compliance
--     nca_registered BOOLEAN DEFAULT FALSE,
--     nca_certificate_number VARCHAR(100),
--     cb_licensed BOOLEAN DEFAULT FALSE,
--     cb_license_number VARCHAR(100),
    
--     -- Bounty Program Settings
--     has_bounty_program BOOLEAN DEFAULT FALSE,
--     min_bounty_amount DECIMAL(10, 2) DEFAULT 50.00,
--     max_bounty_amount DECIMAL(10, 2) DEFAULT 10000.00,
--     bounty_currency VARCHAR(3) DEFAULT 'USD',
    
--     -- Payment Settings
--     payment_methods yemen_payment_method[] DEFAULT '{"bank_transfer_yer"}',
--     payment_terms TEXT,
--     average_payment_days INTEGER DEFAULT 30,
    
--     -- Security Rating
--     security_maturity_level VARCHAR(20) DEFAULT 'basic'
--         CHECK (security_maturity_level IN ('basic', 'intermediate', 'advanced', 'expert')),
    
--     -- Status
--     status VARCHAR(20) DEFAULT 'pending_approval'
--         CHECK (status IN ('pending_approval', 'active', 'suspended', 'banned', 'inactive')),
    
--     -- Verification
--     verified_by UUID,
--     verified_at TIMESTAMPTZ,
    
--     -- Audit Trail
--     created_at TIMESTAMPTZ DEFAULT NOW(),
--     updated_at TIMESTAMPTZ DEFAULT NOW(),
--     created_by UUID,
    
--     -- Constraints
--     CONSTRAINT valid_website CHECK (website_url IS NULL OR website_url ~* '^https?://.*'),
--     CONSTRAINT valid_bounty_range CHECK (max_bounty_amount >= min_bounty_amount)
-- );

-- -- Institution Members
-- CREATE TABLE institution_members (
--     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
--     institution_id UUID NOT NULL,
--     user_id UUID NOT NULL,
    
--     -- Membership Details
--     membership_type VARCHAR(30) DEFAULT 'member'
--         CHECK (membership_type IN ('owner', 'admin', 'security_team', 'reviewer', 'member', 'viewer')),
    
--     title VARCHAR(100),
--     department VARCHAR(100),
    
--     -- Yemen Security Clearance
--     security_clearance_level INTEGER DEFAULT 1,
--     clearance_granted_by UUID,
--     clearance_granted_at TIMESTAMPTZ,
--     clearance_expires_at TIMESTAMPTZ,
    
--     -- Permissions
--     can_manage_programs BOOLEAN DEFAULT FALSE,
--     can_manage_members BOOLEAN DEFAULT FALSE,
--     can_view_reports BOOLEAN DEFAULT TRUE,
--     can_triage_reports BOOLEAN DEFAULT FALSE,
--     can_pay_bounties BOOLEAN DEFAULT FALSE,
--     can_manage_settings BOOLEAN DEFAULT FALSE,
    
--     -- Status
--     membership_status VARCHAR(20) DEFAULT 'pending'
--         CHECK (membership_status IN ('pending', 'active', 'suspended', 'removed', 'invited')),
    
--     -- Invitation System
--     invitation_token_hash VARCHAR(255),
--     invitation_sent_at TIMESTAMPTZ,
--     invitation_accepted_at TIMESTAMPTZ,
--     invited_by UUID,
    
--     -- Dates
--     joined_at TIMESTAMPTZ DEFAULT NOW(),
--     removed_at TIMESTAMPTZ,
    
--     -- Metadata
--     created_at TIMESTAMPTZ DEFAULT NOW(),
--     updated_at TIMESTAMPTZ DEFAULT NOW(),
    
--     UNIQUE(institution_id, user_id)
-- );

-- -- ============================================
-- -- 8. BOUNTY PROGRAMS WITH YEMEN CONTEXT
-- -- ============================================

-- CREATE TABLE bounty_programs (
--     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
--     institution_id UUID NOT NULL,
    
--     -- Program Information
--     name VARCHAR(200) NOT NULL,
--     name_ar VARCHAR(200),
--     slug VARCHAR(200) UNIQUE NOT NULL,
--     description TEXT,
--     description_ar TEXT,
--     short_description TEXT,
    
--     -- Scope Definition
--     scope_document TEXT,
--     scope_document_ar TEXT,
--     in_scope_assets JSONB,
--     out_of_scope_assets JSONB,
--     scope_version INTEGER DEFAULT 1,
    
--     -- Rules and Policies
--     rules_of_engagement TEXT,
--     rules_of_engagement_ar TEXT,
--     testing_guidelines TEXT,
--     testing_guidelines_ar TEXT,
--     prohibited_actions TEXT,
--     legal_terms TEXT,
--     safe_harbor_policy BOOLEAN DEFAULT TRUE,
    
--     -- Bounty Structure
--     bounty_table JSONB, -- {critical: 5000, high: 2000, medium: 500, low: 100}
--     bonus_criteria JSONB,
--     average_payout_time INTEGER DEFAULT 30,
    
--     -- Status and Visibility
--     program_status VARCHAR(20) DEFAULT 'draft'
--         CHECK (program_status IN ('draft', 'active', 'paused', 'closed', 'archived')),
    
--     visibility VARCHAR(20) DEFAULT 'private'
--         CHECK (visibility IN ('public', 'private', 'invite_only', 'vip_only')),
    
--     -- Dates
--     start_date TIMESTAMPTZ,
--     end_date TIMESTAMPTZ,
    
--     -- Yemen Security Settings
--     allow_anonymous_reports BOOLEAN DEFAULT FALSE,
--     require_pgp_encryption BOOLEAN DEFAULT TRUE,
--     require_yemen_verification BOOLEAN DEFAULT TRUE,
--     require_2fa_for_researchers BOOLEAN DEFAULT TRUE,
    
--     -- Statistics (Cached)
--     total_reports INTEGER DEFAULT 0,
--     total_bounties_paid DECIMAL(15, 2) DEFAULT 0.00,
--     average_severity VARCHAR(20),
--     acceptance_rate DECIMAL(5, 2) DEFAULT 0.00,
    
--     -- Compliance
--     nca_approved BOOLEAN DEFAULT FALSE,
--     cb_approved BOOLEAN DEFAULT FALSE,
    
--     -- Metadata
--     created_at TIMESTAMPTZ DEFAULT NOW(),
--     updated_at TIMESTAMPTZ DEFAULT NOW(),
--     created_by UUID,
--     last_modified_by UUID,
    
--     -- Constraints
--     UNIQUE(institution_id, name),
--     CONSTRAINT valid_dates CHECK (
--         (start_date IS NULL AND end_date IS NULL) OR
--         (start_date IS NOT NULL AND (end_date IS NULL OR end_date > start_date))
--     )
-- );

-- -- Program Access Control
-- CREATE TABLE program_access (
--     program_id UUID NOT NULL,
--     user_id UUID,
--     group_id UUID,
    
--     access_type VARCHAR(20) DEFAULT 'view' 
--         CHECK (access_type IN ('view', 'submit', 'review', 'manage')),
    
--     granted_at TIMESTAMPTZ DEFAULT NOW(),
--     granted_by UUID,
--     expires_at TIMESTAMPTZ,
    
--     PRIMARY KEY (program_id, COALESCE(user_id, '00000000-0000-0000-0000-000000000000'), 
--                 COALESCE(group_id, '00000000-0000-0000-0000-000000000000')),
--     CONSTRAINT valid_expiry CHECK (expires_at IS NULL OR expires_at > granted_at)
-- );

-- -- ============================================
-- -- 9. VULNERABILITY REPORTS (YEMEN FORMAT)
-- -- ============================================

-- CREATE TABLE vulnerability_reports (
--     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
--     -- Report Identification
--     report_id VARCHAR(50) UNIQUE NOT NULL CHECK (report_id ~ '^YBB-\d{4}-\d{5}$'),
--     internal_id VARCHAR(50) UNIQUE,
    
--     -- Reporter Information
--     reporter_id UUID NOT NULL,
--     is_anonymous BOOLEAN DEFAULT FALSE,
--     allow_contact BOOLEAN DEFAULT TRUE,
--     report_source VARCHAR(50) DEFAULT 'web'
--         CHECK (report_source IN ('web', 'api', 'email', 'import', 'mobile')),
    
--     -- Target Information
--     institution_id UUID NOT NULL,
--     program_id UUID,
    
--     -- Asset Details
--     asset_type VARCHAR(50) NOT NULL
--         CHECK (asset_type IN ('web', 'mobile', 'api', 'network', 'hardware', 
--                              'social', 'cloud', 'iot', 'physical', 'other')),
    
--     asset_name VARCHAR(500),
--     asset_url VARCHAR(1000),
--     asset_ip INET,
--     asset_domain VARCHAR(253),
--     asset_technology TEXT[],
    
--     -- Vulnerability Details
--     vulnerability_type VARCHAR(100) NOT NULL,
--     title VARCHAR(500) NOT NULL,
--     title_ar VARCHAR(500),
    
--     cwe_id INTEGER,
--     cvss_vector VARCHAR(100),
--     cvss_score DECIMAL(3,1) CHECK (cvss_score >= 0 AND cvss_score <= 10),
--     cvss_severity VARCHAR(20)
--         CHECK (cvss_severity IN ('critical', 'high', 'medium', 'low', 'none')),
    
--     -- Yemen Classification
--     custom_severity VARCHAR(20) DEFAULT 'medium'
--         CHECK (custom_severity IN ('critical', 'high', 'medium', 'low', 'informational')),
    
--     classification yemen_classification_level DEFAULT 'confidential',
--     severity_override_reason TEXT,
    
--     -- Impact Analysis
--     impact_description TEXT,
--     impact_description_ar TEXT,
--     attack_scenario TEXT,
--     business_impact TEXT,
--     technical_impact TEXT,
--     affected_users_count VARCHAR(50),
    
--     -- Proof of Concept
--     steps_to_reproduce TEXT NOT NULL,
--     steps_to_reproduce_ar TEXT,
--     poc_description TEXT,
--     suggested_fix TEXT,
--     suggested_fix_ar TEXT,
    
--     -- Status Workflow
--     status VARCHAR(30) NOT NULL DEFAULT 'new'
--         CHECK (status IN ('new', 'triaged', 'accepted', 'in_progress', 'resolved', 
--                          'closed', 'duplicate', 'not_applicable', 'informative', 
--                          'out_of_scope', 'disputed', 'retracted')),
    
--     -- Assignment & Triage
--     assigned_to UUID,
--     triaged_by UUID,
--     triage_priority VARCHAR(20) DEFAULT 'medium'
--         CHECK (triage_priority IN ('critical', 'high', 'medium', 'low')),
    
--     -- Dates
--     created_at TIMESTAMPTZ DEFAULT NOW(),
--     updated_at TIMESTAMPTZ DEFAULT NOW(),
--     triaged_at TIMESTAMPTZ,
--     resolved_at TIMESTAMPTZ,
--     closed_at TIMESTAMPTZ,
    
--     -- Disclosure Management
--     disclosure_status VARCHAR(20) DEFAULT 'private'
--         CHECK (disclosure_status IN ('private', 'disclosed', 'planned_disclosure', 
--                                      'never_disclose', 'coordinated')),
    
--     planned_disclosure_date TIMESTAMPTZ,
--     disclosure_notes TEXT,
    
--     -- Statistics
--     view_count INTEGER DEFAULT 0,
--     comment_count INTEGER DEFAULT 0,
--     attachment_count INTEGER DEFAULT 0,
    
--     -- Yemen Compliance Flags
--     requires_nca_notification BOOLEAN DEFAULT FALSE,
--     nca_notified_at TIMESTAMPTZ,
--     nca_notification_reference VARCHAR(100),
    
--     -- Validation
--     validation_score INTEGER DEFAULT 0,
--     is_validated BOOLEAN DEFAULT FALSE,
--     validated_by UUID,
    
--     -- Duplicate Management
--     duplicate_of UUID,
--     duplicate_count INTEGER DEFAULT 0,
    
--     -- Audit Trail
--     created_by_ip INET,
--     created_by_user_agent TEXT
-- );

-- -- Report ID Generation Function
-- CREATE OR REPLACE FUNCTION generate_report_id()
-- RETURNS TRIGGER AS $$
-- DECLARE
--     year_part VARCHAR(4);
--     seq_num INTEGER;
-- BEGIN
--     year_part := TO_CHAR(NOW(), 'YYYY');
    
--     SELECT COALESCE(MAX(CAST(SUBSTRING(report_id FROM 9) AS INTEGER)), 0) + 1
--     INTO seq_num
--     FROM vulnerability_reports
--     WHERE report_id LIKE 'YBB-' || year_part || '-%';
    
--     NEW.report_id := 'YBB-' || year_part || '-' || LPAD(seq_num::TEXT, 5, '0');
    
--     RETURN NEW;
-- END;
-- $$ LANGUAGE plpgsql;

-- CREATE TRIGGER tr_generate_report_id 
-- BEFORE INSERT ON vulnerability_reports 
-- FOR EACH ROW 
-- WHEN (NEW.report_id IS NULL OR NEW.report_id = '')
-- EXECUTE FUNCTION generate_report_id();

-- -- ============================================
-- -- 10. REPORT ATTACHMENTS WITH SECURITY SCANNING
-- -- ============================================

-- CREATE TABLE report_attachments (
--     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
--     report_id UUID NOT NULL,
    
--     -- File Information
--     file_name VARCHAR(500) NOT NULL,
--     original_name VARCHAR(500) NOT NULL,
--     file_size BIGINT NOT NULL,
--     mime_type VARCHAR(100),
--     file_extension VARCHAR(50),
    
--     -- Storage
--     storage_provider VARCHAR(50) DEFAULT 's3',
--     storage_bucket VARCHAR(255),
--     storage_key VARCHAR(500) NOT NULL,
--     storage_region VARCHAR(50),
--     storage_url TEXT,
--     storage_url_expires_at TIMESTAMPTZ,
    
--     -- Security Scanning
--     hash_sha256 VARCHAR(64) NOT NULL,
--     hash_md5 VARCHAR(32),
--     is_malware_scanned BOOLEAN DEFAULT FALSE,
--     malware_scan_result VARCHAR(50),
--     malware_scan_date TIMESTAMPTZ,
--     virus_total_report JSONB,
    
--     -- Content Analysis
--     contains_pii BOOLEAN DEFAULT FALSE,
--     pii_types VARCHAR(50)[],
--     contains_secrets BOOLEAN DEFAULT FALSE,
--     secret_types VARCHAR(50)[],
    
--     -- Access Control
--     access_level yemen_classification_level DEFAULT 'confidential',
--     encryption_key_id VARCHAR(100),
    
--     -- Metadata
--     uploaded_by UUID,
--     uploaded_at TIMESTAMPTZ DEFAULT NOW(),
--     description TEXT,
--     is_deleted BOOLEAN DEFAULT FALSE,
--     deleted_at TIMESTAMPTZ,
    
--     -- Constraints
--     CONSTRAINT valid_file_size CHECK (
--         file_size > 0 AND file_size <= 104857600  -- Max 100MB
--     )
-- );

-- -- ============================================
-- -- 11. REPORT COMMENTS WITH MODERATION
-- -- ============================================

-- CREATE TABLE report_comments (
--     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
--     report_id UUID NOT NULL,
--     user_id UUID NOT NULL,
--     parent_comment_id UUID,
    
--     -- Content
--     content TEXT NOT NULL CHECK (LENGTH(TRIM(content)) > 0),
--     content_ar TEXT,
--     content_html TEXT,
--     comment_type VARCHAR(20) NOT NULL DEFAULT 'public'
--         CHECK (comment_type IN ('public', 'internal', 'admin_only', 'system')),
    
--     -- Moderation
--     moderation_status VARCHAR(20) DEFAULT 'approved'
--         CHECK (moderation_status IN ('pending', 'approved', 'rejected', 'edited')),
    
--     moderated_by UUID,
--     moderated_at TIMESTAMPTZ,
--     moderation_reason TEXT,
    
--     -- Edit History
--     edited BOOLEAN DEFAULT FALSE,
--     edit_history JSONB,
--     edit_reason VARCHAR(200),
--     last_edited_at TIMESTAMPTZ,
    
--     -- Mentions
--     mentioned_users UUID[],
--     mentioned_teams UUID[],
    
--     -- Metadata
--     created_at TIMESTAMPTZ DEFAULT NOW(),
--     updated_at TIMESTAMPTZ DEFAULT NOW(),
    
--     -- Constraints
--     CONSTRAINT max_content_length CHECK (LENGTH(content) <= 10000)
-- );

-- -- ============================================
-- -- 12. BOUNTIES WITH YEMEN PAYMENT COMPLIANCE
-- -- ============================================

-- CREATE TABLE bounties (
--     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
--     report_id UUID NOT NULL UNIQUE,
    
--     -- Bounty Amounts
--     base_amount DECIMAL(15, 2) NOT NULL,
--     bonus_amount DECIMAL(10, 2) DEFAULT 0.00,
--     total_amount DECIMAL(15, 2) GENERATED ALWAYS AS (base_amount + bonus_amount) STORED,
--     currency VARCHAR(3) DEFAULT 'USD',
    
--     -- Status Workflow
--     bounty_status VARCHAR(20) NOT NULL DEFAULT 'pending'
--         CHECK (bounty_status IN ('pending', 'approved', 'rejected', 'paid', 
--                                 'cancelled', 'disputed', 'on_hold')),
    
--     -- Approval Chain
--     approved_by UUID,
--     approved_at TIMESTAMPTZ,
--     approval_notes TEXT,
    
--     -- Rejection Details
--     rejected_by UUID,
--     rejected_at TIMESTAMPTZ,
--     rejection_reason TEXT,
    
--     -- Yemen Compliance
--     requires_cb_approval BOOLEAN DEFAULT TRUE,
--     cb_approval_reference VARCHAR(100),
--     cb_approved_at TIMESTAMPTZ,
    
--     -- Payment Information
--     payment_method yemen_payment_method,
--     payment_reference VARCHAR(200),
    
--     -- Payment Execution
--     paid_by UUID,
--     paid_at TIMESTAMPTZ,
--     payment_proof_url TEXT,
--     transaction_id VARCHAR(200),
    
--     -- Timeline
--     created_at TIMESTAMPTZ DEFAULT NOW(),
--     updated_at TIMESTAMPTZ DEFAULT NOW(),
    
--     -- Constraints
--     CONSTRAINT valid_amount CHECK (base_amount > 0)
-- );

-- -- Encrypted Payment Details
-- CREATE TABLE bounty_payment_details (
--     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
--     bounty_id UUID NOT NULL UNIQUE,
--     hacker_id UUID NOT NULL,
    
--     -- Bank Transfer Details (Encrypted)
--     bank_account_number_encrypted BYTEA,
--     bank_account_number_iv BYTEA,
--     bank_account_number_auth_tag BYTEA,
    
--     bank_name_encrypted BYTEA,
--     bank_name_iv BYTEA,
--     bank_name_auth_tag BYTEA,
    
--     bank_branch_encrypted BYTEA,
--     bank_branch_iv BYTEA,
--     bank_branch_auth_tag BYTEA,
    
--     swift_code_encrypted BYTEA,
--     swift_code_iv BYTEA,
--     swift_code_auth_tag BYTEA,
    
--     iban_encrypted BYTEA,
--     iban_iv BYTEA,
--     iban_auth_tag BYTEA,
    
--     beneficiary_name_encrypted BYTEA,
--     beneficiary_name_iv BYTEA,
--     beneficiary_name_auth_tag BYTEA,
    
--     -- Crypto Details
--     crypto_wallet_address_encrypted BYTEA,
--     crypto_wallet_address_iv BYTEA,
--     crypto_wallet_address_auth_tag BYTEA,
    
--     crypto_network VARCHAR(50),
--     crypto_currency VARCHAR(10),
    
--     -- Payment Processor Details
--     paypal_email_encrypted BYTEA,
--     paypal_email_iv BYTEA,
--     paypal_email_auth_tag BYTEA,
    
--     -- Yemen-Specific
--     yemen_bank_code VARCHAR(10),
--     yemen_branch_code VARCHAR(10),
    
--     -- Metadata
--     encryption_key_id UUID NOT NULL,
--     created_at TIMESTAMPTZ DEFAULT NOW(),
--     updated_at TIMESTAMPTZ DEFAULT NOW()
-- );

-- -- Yemen Central Bank Payment Approvals
-- CREATE TABLE yemen_cb_payment_approvals (
--     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
--     bounty_id UUID NOT NULL UNIQUE,
--     payment_id UUID,
    
--     -- CB Approval Details
--     cb_reference_number VARCHAR(100) UNIQUE,
--     cb_approval_date DATE,
--     cb_officer_name VARCHAR(200),
--     cb_officer_id VARCHAR(50),
    
--     -- Transaction Classification
--     transaction_type VARCHAR(50),
--     transaction_purpose_code VARCHAR(10),
--     foreign_currency_approval_number VARCHAR(100),
    
--     -- Compliance Checks
--     aml_check_status VARCHAR(20),
--     sanction_check_status VARCHAR(20),
--     pep_check_status VARCHAR(20),
--     risk_rating VARCHAR(20),
    
--     -- Tax Compliance
--     tax_deducted BOOLEAN DEFAULT FALSE,
--     tax_amount DECIMAL(10, 2),
--     tax_certificate_number VARCHAR(100),
--     tax_payment_date DATE,
    
--     -- Documentation
--     supporting_documents JSONB,
--     approval_document_url TEXT,
    
--     -- Status
--     approval_status VARCHAR(20) DEFAULT 'pending'
--         CHECK (approval_status IN ('pending', 'approved', 'rejected', 'on_hold')),
    
--     -- Metadata
--     created_at TIMESTAMPTZ DEFAULT NOW(),
--     updated_at TIMESTAMPTZ DEFAULT NOW(),
--     approved_by UUID
-- );

-- -- ============================================
-- -- 13. PAYMENT PROCESSING SYSTEM
-- -- ============================================

-- CREATE TABLE bounty_payments (
--     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
--     bounty_id UUID NOT NULL UNIQUE,
--     hacker_id UUID NOT NULL,
    
--     -- Payment Amounts
--     requested_amount DECIMAL(15, 2) NOT NULL,
--     approved_amount DECIMAL(15, 2),
--     paid_amount DECIMAL(15, 2),
--     currency VARCHAR(3) DEFAULT 'USD',
    
--     -- Conversion
--     exchange_rate DECIMAL(10, 6),
--     converted_amount DECIMAL(15, 2),
--     converted_currency VARCHAR(3),
    
--     -- Payment Method
--     payment_method yemen_payment_method NOT NULL,
--     payment_provider VARCHAR(100),
    
--     -- Transaction Tracking
--     provider_transaction_id VARCHAR(200),
--     provider_reference VARCHAR(200),
--     transaction_status VARCHAR(50),
--     transaction_details JSONB,
    
--     -- Fees
--     processing_fee DECIMAL(10, 2) DEFAULT 0.00,
--     network_fee DECIMAL(10, 2) DEFAULT 0.00,
--     tax_amount DECIMAL(10, 2) DEFAULT 0.00,
    
--     -- Yemen Compliance
--     is_compliant BOOLEAN DEFAULT FALSE,
--     compliance_check_id VARCHAR(100),
--     aml_check_passed BOOLEAN,
--     sanction_check_passed BOOLEAN,
--     pep_check_passed BOOLEAN,
    
--     -- Status Workflow
--     payment_status VARCHAR(20) NOT NULL DEFAULT 'draft'
--         CHECK (payment_status IN ('draft', 'pending_approval', 'approved', 
--                                  'processing', 'completed', 'failed', 
--                                  'cancelled', 'reversed', 'refunded')),
    
--     -- Dates
--     requested_at TIMESTAMPTZ DEFAULT NOW(),
--     approved_at TIMESTAMPTZ,
--     processed_at TIMESTAMPTZ,
--     completed_at TIMESTAMPTZ,
--     failed_at TIMESTAMPTZ,
    
--     -- Notes
--     internal_notes TEXT,
--     hacker_notes TEXT,
    
--     -- Audit Trail
--     created_by UUID,
--     approved_by UUID,
--     processed_by UUID,
    
--     -- Metadata
--     created_at TIMESTAMPTZ DEFAULT NOW(),
--     updated_at TIMESTAMPTZ DEFAULT NOW()
-- );

-- -- ============================================
-- -- 14. TAMPER-PROOF AUDIT LOGS
-- -- ============================================

-- CREATE TABLE audit_logs (
--     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
--     -- Log Chain
--     previous_log_hash VARCHAR(64),
--     log_hash VARCHAR(64) NOT NULL,
--     block_number BIGSERIAL,
    
--     -- Action Context
--     action VARCHAR(100) NOT NULL,
--     action_type VARCHAR(50)
--         CHECK (action_type IN ('create', 'read', 'update', 'delete', 'system')),
    
--     entity_type VARCHAR(100) NOT NULL,
--     entity_id UUID NOT NULL,
    
--     -- User Context
--     user_id UUID,
--     user_ip INET,
--     user_agent TEXT,
--     session_id UUID,
    
--     -- Changes
--     old_values JSONB,
--     new_values JSONB,
--     diff JSONB,
--     changed_fields TEXT[],
    
--     -- Request/Response
--     request_id VARCHAR(100),
--     request_body TEXT,
--     response_status INTEGER,
--     response_time_ms INTEGER,
    
--     -- Error Information
--     error_message TEXT,
--     stack_trace TEXT,
    
--     -- Security Context
--     security_level VARCHAR(20) DEFAULT 'low'
--         CHECK (security_level IN ('low', 'medium', 'high', 'critical')),
    
--     is_sensitive BOOLEAN DEFAULT FALSE,
    
--     -- Yemen Compliance
--     compliance_id VARCHAR(100),
    
--     -- Metadata
--     created_at TIMESTAMPTZ DEFAULT NOW(),
--     created_at_nanos INTEGER DEFAULT EXTRACT(MICROSECOND FROM NOW()) * 1000,
    
--     -- Index for partitioning
--     logged_date DATE DEFAULT CURRENT_DATE
-- ) PARTITION BY RANGE (logged_date);

-- -- Create monthly partitions for 2024
-- CREATE TABLE audit_logs_2024_01 PARTITION OF audit_logs
--     FOR VALUES FROM ('2024-01-01') TO ('2024-02-01');

-- CREATE TABLE audit_logs_2024_02 PARTITION OF audit_logs
--     FOR VALUES FROM ('2024-02-01') TO ('2024-03-01');

-- -- Audit Log Hash Function
-- CREATE OR REPLACE FUNCTION compute_audit_log_hash()
-- RETURNS TRIGGER AS $$
-- DECLARE
--     previous_hash VARCHAR(64);
--     current_data TEXT;
-- BEGIN
--     -- Get previous log hash
--     SELECT log_hash INTO previous_hash
--     FROM audit_logs
--     WHERE block_number = (SELECT COALESCE(MAX(block_number), 0) FROM audit_logs);
    
--     NEW.previous_log_hash = previous_hash;
    
--     -- Compute hash of this record
--     current_data := CONCAT(
--         COALESCE(NEW.previous_log_hash, ''),
--         NEW.action,
--         NEW.entity_type,
--         COALESCE(NEW.entity_id::TEXT, ''),
--         COALESCE(NEW.user_id::TEXT, ''),
--         NEW.created_at::TEXT,
--         NEW.created_at_nanos::TEXT
--     );
    
--     NEW.log_hash = ENCODE(DIGEST(current_data, 'sha256'), 'hex');
    
--     RETURN NEW;
-- END;
-- $$ LANGUAGE plpgsql;

-- CREATE TRIGGER tr_compute_audit_log_hash
-- BEFORE INSERT ON audit_logs
-- FOR EACH ROW EXECUTE FUNCTION compute_audit_log_hash();

-- -- ============================================
-- -- 15. SECURITY EVENTS & ANOMALY DETECTION
-- -- ============================================

-- CREATE TABLE security_events (
--     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
--     -- Event Classification
--     event_type VARCHAR(100) NOT NULL,
--     event_category VARCHAR(50) NOT NULL
--         CHECK (event_category IN ('authentication', 'authorization', 'data_access',
--                                  'system', 'network', 'application', 'compliance')),
    
--     event_subtype VARCHAR(100),
    
--     -- Severity
--     severity VARCHAR(20) NOT NULL DEFAULT 'medium'
--         CHECK (severity IN ('critical', 'high', 'medium', 'low', 'info')),
    
--     confidence_score DECIMAL(3,2) DEFAULT 1.00
--         CHECK (confidence_score >= 0 AND confidence_score <= 1),
    
--     -- Source Information
--     source_ip INET,
--     source_country VARCHAR(2),
--     source_asn VARCHAR(20),
--     source_user_agent TEXT,
--     user_id UUID,
--     session_id UUID,
    
--     -- Target Information
--     affected_resource VARCHAR(500),
--     affected_endpoint VARCHAR(500),
--     affected_entity_type VARCHAR(100),
--     affected_entity_id UUID,
    
--     -- Event Data
--     description TEXT,
--     raw_event JSONB,
--     normalized_event JSONB,
--     indicators_of_compromise JSONB,
    
--     -- Threat Intelligence
--     threat_actor VARCHAR(100),
--     attack_vector VARCHAR(100),
--     mitre_attack_id VARCHAR(20)[],
--     cve_ids VARCHAR(20)[],
    
--     -- Response
--     action_taken VARCHAR(100),
--     automated_response BOOLEAN DEFAULT FALSE,
--     response_details JSONB,
    
--     -- Status
--     status VARCHAR(20) DEFAULT 'open'
--         CHECK (status IN ('open', 'investigating', 'contained', 'resolved', 'false_positive')),
    
--     resolved_at TIMESTAMPTZ,
--     resolved_by UUID,
--     resolution_notes TEXT,
    
--     -- Alerting
--     alert_sent BOOLEAN DEFAULT FALSE,
--     alert_sent_at TIMESTAMPTZ,
--     alert_channels VARCHAR(50)[],
--     alert_recipients TEXT[],
    
--     -- Yemen Context
--     is_yemen_related BOOLEAN DEFAULT FALSE,
--     yemen_governorate yemen_governorate,
    
--     -- Metadata
--     created_at TIMESTAMPTZ DEFAULT NOW(),
--     updated_at TIMESTAMPTZ DEFAULT NOW()
-- );

-- -- Anomaly Detection Rules
-- CREATE TABLE anomaly_rules (
--     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
--     -- Rule Definition
--     rule_name VARCHAR(200) NOT NULL,
--     rule_description TEXT,
--     rule_type VARCHAR(50)
--         CHECK (rule_type IN ('threshold', 'pattern', 'machine_learning', 'composite')),
    
--     -- Conditions
--     conditions JSONB NOT NULL,
--     time_window INTERVAL,
    
--     -- Actions
--     actions JSONB NOT NULL,
--     severity VARCHAR(20) DEFAULT 'medium',
    
--     -- Yemen Context
--     applicable_to_governorates yemen_governorate[],
--     applicable_to_institution_types yemen_institution_type[],
    
--     -- Status
--     is_active BOOLEAN DEFAULT TRUE,
--     is_system_rule BOOLEAN DEFAULT FALSE,
    
--     -- Statistics
--     trigger_count INTEGER DEFAULT 0,
--     last_triggered_at TIMESTAMPTZ,
--     false_positive_count INTEGER DEFAULT 0,
    
--     -- Metadata
--     created_at TIMESTAMPTZ DEFAULT NOW(),
--     updated_at TIMESTAMPTZ DEFAULT NOW(),
--     created_by UUID
-- );

-- -- ============================================
-- -- 16. NOTIFICATION SYSTEM
-- -- ============================================

-- CREATE TABLE notification_templates (
--     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
--     -- Template Identification
--     template_key VARCHAR(100) UNIQUE NOT NULL,
--     template_name VARCHAR(200) NOT NULL,
--     template_name_ar VARCHAR(200),
--     description TEXT,
    
--     -- Content
--     subject_template TEXT,
--     subject_template_ar TEXT,
--     body_template TEXT NOT NULL,
--     body_template_ar TEXT,
--     body_html_template TEXT,
    
--     -- Channels
--     channels VARCHAR(20)[] DEFAULT '{"in_app"}'
--         CHECK (channels <@ ARRAY['in_app', 'email', 'sms', 'telegram', 'webhook']),
    
--     -- Categories
--     category VARCHAR(50),
--     subcategory VARCHAR(50),
    
--     -- Yemen Context
--     requires_arabic BOOLEAN DEFAULT TRUE,
    
--     -- Metadata
--     is_active BOOLEAN DEFAULT TRUE,
--     version INTEGER DEFAULT 1,
--     created_at TIMESTAMPTZ DEFAULT NOW(),
--     updated_at TIMESTAMPTZ DEFAULT NOW()
-- );

-- CREATE TABLE notifications (
--     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
--     user_id UUID NOT NULL,
    
--     -- Template Reference
--     template_key VARCHAR(100) NOT NULL,
    
--     -- Notification Content
--     title VARCHAR(500) NOT NULL,
--     title_ar VARCHAR(500),
--     message TEXT NOT NULL,
--     message_ar TEXT,
--     message_html TEXT,
--     data JSONB,
    
--     -- Delivery
--     channels_sent VARCHAR(20)[] DEFAULT '{}',
--     channel_status JSONB DEFAULT '{}',
    
--     -- Status
--     is_read BOOLEAN DEFAULT FALSE,
--     is_archived BOOLEAN DEFAULT FALSE,
--     is_actionable BOOLEAN DEFAULT FALSE,
--     action_url VARCHAR(500),
--     action_label VARCHAR(100),
    
--     -- Priority
--     priority VARCHAR(20) DEFAULT 'normal'
--         CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
    
--     -- Delivery Tracking
--     sent_at TIMESTAMPTZ DEFAULT NOW(),
--     delivered_at TIMESTAMPTZ,
--     read_at TIMESTAMPTZ,
    
--     -- Expiry
--     expires_at TIMESTAMPTZ,
    
--     -- Metadata
--     created_at TIMESTAMPTZ DEFAULT NOW(),
    
--     CONSTRAINT valid_expiry CHECK (expires_at IS NULL OR expires_at > created_at)
-- );

-- -- User Notification Preferences
-- CREATE TABLE user_notification_settings (
--     user_id UUID PRIMARY KEY,
    
--     -- Channel Preferences
--     email_enabled BOOLEAN DEFAULT TRUE,
--     sms_enabled BOOLEAN DEFAULT FALSE,
--     telegram_enabled BOOLEAN DEFAULT FALSE,
--     in_app_enabled BOOLEAN DEFAULT TRUE,
--     webhook_enabled BOOLEAN DEFAULT FALSE,
    
--     -- Category Preferences
--     categories JSONB DEFAULT '{
--         "report_updates": true,
--         "bounty_updates": true,
--         "system_alerts": true,
--         "security_alerts": true,
--         "compliance_updates": true,
--         "marketing": false,
--         "community": true
--     }',
    
--     -- Quiet Hours (Yemen Timezone)
--     quiet_hours_start TIME DEFAULT '22:00',
--     quiet_hours_end TIME DEFAULT '08:00',
--     quiet_hours_enabled BOOLEAN DEFAULT TRUE,
    
--     -- Rate Limiting
--     max_daily_emails INTEGER DEFAULT 50,
--     max_daily_sms INTEGER DEFAULT 5,
    
--     -- Metadata
--     updated_at TIMESTAMPTZ DEFAULT NOW()
-- );

-- -- ============================================
-- -- 17. SYSTEM CONFIGURATIONS
-- -- ============================================

-- CREATE TABLE system_configurations (
--     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
--     -- Configuration Identification
--     config_key VARCHAR(100) NOT NULL,
--     config_group VARCHAR(50) DEFAULT 'general',
--     description TEXT,
--     description_ar TEXT,
    
--     -- Value
--     config_value JSONB NOT NULL,
--     config_value_ar JSONB,
--     data_type VARCHAR(20) DEFAULT 'string'
--         CHECK (data_type IN ('string', 'number', 'boolean', 'array', 'object', 'json')),
    
--     -- Security
--     is_encrypted BOOLEAN DEFAULT FALSE,
--     is_sensitive BOOLEAN DEFAULT FALSE,
--     access_level VARCHAR(20) DEFAULT 'public'
--         CHECK (access_level IN ('public', 'internal', 'admin', 'system')),
    
--     -- Validation
--     validation_rules JSONB,
--     allowed_values JSONB,
    
--     -- Versioning
--     version INTEGER DEFAULT 1,
--     previous_value JSONB,
--     change_reason TEXT,
    
--     -- Environment Scope
--     environment VARCHAR(20) DEFAULT 'production'
--         CHECK (environment IN ('development', 'staging', 'production', 'all')),
    
--     -- Yemen Context
--     applies_to_governorates yemen_governorate[],
--     applies_to_institution_types yemen_institution_type[],
    
--     -- Metadata
--     created_at TIMESTAMPTZ DEFAULT NOW(),
--     updated_at TIMESTAMPTZ DEFAULT NOW(),
--     updated_by UUID,
    
--     UNIQUE(config_key, environment)
-- );

-- -- ============================================
-- -- 18. DATA RETENTION & COMPLIANCE
-- -- ============================================

-- CREATE TABLE data_retention_policies (
--     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
--     -- Policy Definition
--     table_name VARCHAR(100) NOT NULL,
--     retention_period INTERVAL NOT NULL,
--     retention_action VARCHAR(20) DEFAULT 'archive'
--         CHECK (retention_action IN ('archive', 'anonymize', 'delete', 'encrypt')),
    
--     -- Yemen Legal Basis
--     legal_basis VARCHAR(200),
--     yemen_law_reference VARCHAR(100),
    
--     -- Schedule
--     schedule_cron VARCHAR(50),
--     last_executed_at TIMESTAMPTZ,
--     next_execution_at TIMESTAMPTZ,
    
--     -- Statistics
--     records_processed BIGINT DEFAULT 0,
--     last_batch_size INTEGER,
    
--     -- Status
--     is_active BOOLEAN DEFAULT TRUE,
    
--     -- Metadata
--     created_at TIMESTAMPTZ DEFAULT NOW(),
--     updated_at TIMESTAMPTZ DEFAULT NOW(),
--     created_by UUID
-- );

-- -- Compliance Records
-- CREATE TABLE compliance_records (
--     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
--     -- Record Identification
--     record_type VARCHAR(50) NOT NULL
--         CHECK (record_type IN ('gdpr_request', 'data_retention', 'audit_trail',
--                               'incident_report', 'policy_acknowledgment', 'nca_request')),
    
--     reference_id VARCHAR(100) UNIQUE NOT NULL,
    
--     -- Subject
--     user_id UUID,
--     institution_id UUID,
    
--     -- Data
--     request_data JSONB,
--     response_data JSONB,
--     metadata JSONB,
    
--     -- Status
--     status VARCHAR(20) DEFAULT 'pending'
--         CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'cancelled')),
    
--     -- Dates
--     requested_at TIMESTAMPTZ DEFAULT NOW(),
--     processed_at TIMESTAMPTZ,
--     completed_at TIMESTAMPTZ,
--     due_date TIMESTAMPTZ,
    
--     -- Responsible Parties
--     assigned_to UUID,
--     completed_by UUID,
    
--     -- Yemen Context
--     yemen_legal_reference VARCHAR(100),
    
--     -- Metadata
--     created_at TIMESTAMPTZ DEFAULT NOW(),
--     updated_at TIMESTAMPTZ DEFAULT NOW(),
--     created_by UUID
-- );

-- -- ============================================
-- -- 19. BACKUP & RECOVERY SYSTEM
-- -- ============================================

-- CREATE TABLE backup_schedules (
--     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
--     -- Schedule Definition
--     schedule_name VARCHAR(100) NOT NULL,
--     description TEXT,
    
--     -- Frequency
--     frequency VARCHAR(20) NOT NULL
--         CHECK (frequency IN ('hourly', 'daily', 'weekly', 'monthly', 'custom')),
    
--     cron_expression VARCHAR(50),
    
--     -- Retention
--     retention_days INTEGER DEFAULT 30,
--     max_backups INTEGER DEFAULT 100,
    
--     -- Scope
--     backup_type VARCHAR(20) DEFAULT 'full'
--         CHECK (backup_type IN ('full', 'incremental', 'differential')),
    
--     tables_to_backup TEXT[],
--     exclude_tables TEXT[],
    
--     -- Storage
--     storage_provider VARCHAR(50) DEFAULT 's3',
--     storage_path TEXT,
--     encryption_key_id VARCHAR(100),
    
--     -- Status
--     is_active BOOLEAN DEFAULT TRUE,
--     last_run_status VARCHAR(20),
--     last_run_message TEXT,
    
--     -- Execution Tracking
--     last_run_at TIMESTAMPTZ,
--     next_run_at TIMESTAMPTZ,
    
--     -- Yemen Compliance
--     complies_with_yemen_laws BOOLEAN DEFAULT TRUE,
--     yemen_storage_required BOOLEAN DEFAULT TRUE,
    
--     -- Metadata
--     created_at TIMESTAMPTZ DEFAULT NOW(),
--     updated_at TIMESTAMPTZ DEFAULT NOW(),
--     created_by UUID
-- );

-- CREATE TABLE backup_records (
--     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
--     schedule_id UUID,
    
--     -- Backup Information
--     backup_name VARCHAR(200) NOT NULL,
--     backup_type VARCHAR(20) NOT NULL,
--     backup_size_bytes BIGINT,
--     backup_file_path TEXT NOT NULL,
    
--     -- Integrity
--     checksum_sha256 VARCHAR(64),
--     checksum_md5 VARCHAR(32),
--     is_verified BOOLEAN DEFAULT FALSE,
    
--     -- Status
--     status VARCHAR(20) DEFAULT 'in_progress'
--         CHECK (status IN ('in_progress', 'completed', 'failed', 'verifying', 'restoring')),
    
--     -- Execution
--     started_at TIMESTAMPTZ DEFAULT NOW(),
--     completed_at TIMESTAMPTZ,
--     duration_seconds INTEGER,
    
--     -- Restoration
--     restored_at TIMESTAMPTZ,
--     restored_by UUID,
--     restore_notes TEXT,
    
--     -- Metadata
--     created_at TIMESTAMPTZ DEFAULT NOW()
-- );

-- -- ============================================
-- -- 20. EMERGENCY PROTOCOLS FOR YEMEN
-- -- ============================================

-- CREATE TABLE emergency_protocols (
--     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
--     -- Protocol Details
--     protocol_name VARCHAR(200) NOT NULL,
--     protocol_name_ar VARCHAR(200),
--     trigger_conditions JSONB NOT NULL,
--     severity_level VARCHAR(20),
    
--     -- Actions
--     automated_actions JSONB,
--     manual_actions TEXT,
--     manual_actions_ar TEXT,
--     communication_template TEXT,
--     communication_template_ar TEXT,
    
--     -- Yemen Context
--     applicable_governorates yemen_governorate[],
--     applicable_institution_types yemen_institution_type[],
    
--     -- Activation
--     is_active BOOLEAN DEFAULT TRUE,
--     last_activated TIMESTAMPTZ,
--     activation_count INTEGER DEFAULT 0,
    
--     -- Metadata
--     created_at TIMESTAMPTZ DEFAULT NOW(),
--     updated_at TIMESTAMPTZ DEFAULT NOW(),
--     created_by UUID
-- );

-- CREATE TABLE emergency_access_logs (
--     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
--     protocol_id UUID,
    
--     -- Access Details
--     accessed_by UUID,
--     accessed_at TIMESTAMPTZ DEFAULT NOW(),
--     reason TEXT,
    
--     -- Data Accessed
--     tables_accessed TEXT[],
--     records_accessed INTEGER,
--     query_log TEXT,
    
--     -- Verification
--     verified_by UUID,
--     verified_at TIMESTAMPTZ,
--     verification_notes TEXT,
    
--     -- Metadata
--     created_at TIMESTAMPTZ DEFAULT NOW()
-- );

-- -- ============================================
-- -- 21. ADD FOREIGN KEY CONSTRAINTS
-- -- ============================================

-- -- Yemen ID Verification
-- ALTER TABLE yemen_id_verification 
-- ADD CONSTRAINT fk_yemen_id_verification_user 
-- FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

-- -- Yemen NCA Compliance
-- ALTER TABLE yemen_nca_compliance 
-- ADD CONSTRAINT fk_nca_compliance_institution 
-- FOREIGN KEY (institution_id) REFERENCES institutions(id) ON DELETE CASCADE;

-- ALTER TABLE yemen_nca_compliance 
-- ADD CONSTRAINT fk_nca_compliance_user 
-- FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

-- -- User Sessions
-- ALTER TABLE user_sessions 
-- ADD CONSTRAINT fk_user_sessions_user 
-- FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

-- -- Session Activities
-- ALTER TABLE session_activities 
-- ADD CONSTRAINT fk_session_activities_session 
-- FOREIGN KEY (session_id) REFERENCES user_sessions(id) ON DELETE CASCADE;

-- ALTER TABLE session_activities 
-- ADD CONSTRAINT fk_session_activities_user 
-- FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

-- -- Role Permissions
-- ALTER TABLE role_permissions 
-- ADD CONSTRAINT fk_role_permissions_role 
-- FOREIGN KEY (role_id) REFERENCES system_roles(id) ON DELETE CASCADE;

-- ALTER TABLE role_permissions 
-- ADD CONSTRAINT fk_role_permissions_permission 
-- FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE;

-- ALTER TABLE role_permissions 
-- ADD CONSTRAINT fk_role_permissions_granted_by 
-- FOREIGN KEY (granted_by) REFERENCES users(id) ON DELETE SET NULL;

-- -- User Roles
-- ALTER TABLE user_roles 
-- ADD CONSTRAINT fk_user_roles_user 
-- FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

-- ALTER TABLE user_roles 
-- ADD CONSTRAINT fk_user_roles_role 
-- FOREIGN KEY (role_id) REFERENCES system_roles(id) ON DELETE CASCADE;

-- ALTER TABLE user_roles 
-- ADD CONSTRAINT fk_user_roles_assigned_by 
-- FOREIGN KEY (assigned_by) REFERENCES users(id) ON DELETE SET NULL;

-- -- Institutions
-- ALTER TABLE institutions 
-- ADD CONSTRAINT fk_institutions_created_by 
-- FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL;

-- ALTER TABLE institutions 
-- ADD CONSTRAINT fk_institutions_verified_by 
-- FOREIGN KEY (verified_by) REFERENCES users(id) ON DELETE SET NULL;

-- -- Institution Members
-- ALTER TABLE institution_members 
-- ADD CONSTRAINT fk_institution_members_institution 
-- FOREIGN KEY (institution_id) REFERENCES institutions(id) ON DELETE CASCADE;

-- ALTER TABLE institution_members 
-- ADD CONSTRAINT fk_institution_members_user 
-- FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

-- ALTER TABLE institution_members 
-- ADD CONSTRAINT fk_institution_members_invited_by 
-- FOREIGN KEY (invited_by) REFERENCES users(id) ON DELETE SET NULL;

-- -- Bounty Programs
-- ALTER TABLE bounty_programs 
-- ADD CONSTRAINT fk_bounty_programs_institution 
-- FOREIGN KEY (institution_id) REFERENCES institutions(id) ON DELETE CASCADE;

-- ALTER TABLE bounty_programs 
-- ADD CONSTRAINT fk_bounty_programs_created_by 
-- FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL;

-- ALTER TABLE bounty_programs 
-- ADD CONSTRAINT fk_bounty_programs_last_modified_by 
-- FOREIGN KEY (last_modified_by) REFERENCES users(id) ON DELETE SET NULL;

-- -- Program Access
-- ALTER TABLE program_access 
-- ADD CONSTRAINT fk_program_access_program 
-- FOREIGN KEY (program_id) REFERENCES bounty_programs(id) ON DELETE CASCADE;

-- ALTER TABLE program_access 
-- ADD CONSTRAINT fk_program_access_user 
-- FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

-- ALTER TABLE program_access 
-- ADD CONSTRAINT fk_program_access_granted_by 
-- FOREIGN KEY (granted_by) REFERENCES users(id) ON DELETE SET NULL;

-- -- Vulnerability Reports
-- ALTER TABLE vulnerability_reports 
-- ADD CONSTRAINT fk_vulnerability_reports_reporter 
-- FOREIGN KEY (reporter_id) REFERENCES users(id) ON DELETE RESTRICT;

-- ALTER TABLE vulnerability_reports 
-- ADD CONSTRAINT fk_vulnerability_reports_institution 
-- FOREIGN KEY (institution_id) REFERENCES institutions(id) ON DELETE RESTRICT;

-- ALTER TABLE vulnerability_reports 
-- ADD CONSTRAINT fk_vulnerability_reports_program 
-- FOREIGN KEY (program_id) REFERENCES bounty_programs(id) ON DELETE SET NULL;

-- ALTER TABLE vulnerability_reports 
-- ADD CONSTRAINT fk_vulnerability_reports_assigned 
-- FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL;

-- ALTER TABLE vulnerability_reports 
-- ADD CONSTRAINT fk_vulnerability_reports_triaged 
-- FOREIGN KEY (triaged_by) REFERENCES users(id) ON DELETE SET NULL;

-- ALTER TABLE vulnerability_reports 
-- ADD CONSTRAINT fk_vulnerability_reports_validated 
-- FOREIGN KEY (validated_by) REFERENCES users(id) ON DELETE SET NULL;

-- ALTER TABLE vulnerability_reports 
-- ADD CONSTRAINT fk_vulnerability_reports_duplicate 
-- FOREIGN KEY (duplicate_of) REFERENCES vulnerability_reports(id) ON DELETE SET NULL;

-- -- Report Attachments
-- ALTER TABLE report_attachments 
-- ADD CONSTRAINT fk_report_attachments_report 
-- FOREIGN KEY (report_id) REFERENCES vulnerability_reports(id) ON DELETE CASCADE;

-- ALTER TABLE report_attachments 
-- ADD CONSTRAINT fk_report_attachments_uploaded_by 
-- FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE SET NULL;

-- -- Report Comments
-- ALTER TABLE report_comments 
-- ADD CONSTRAINT fk_report_comments_report 
-- FOREIGN KEY (report_id) REFERENCES vulnerability_reports(id) ON DELETE CASCADE;

-- ALTER TABLE report_comments 
-- ADD CONSTRAINT fk_report_comments_user 
-- FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT;

-- ALTER TABLE report_comments 
-- ADD CONSTRAINT fk_report_comments_parent 
-- FOREIGN KEY (parent_comment_id) REFERENCES report_comments(id) ON DELETE CASCADE;

-- ALTER TABLE report_comments 
-- ADD CONSTRAINT fk_report_comments_moderated_by 
-- FOREIGN KEY (moderated_by) REFERENCES users(id) ON DELETE SET NULL;

-- -- Bounties
-- ALTER TABLE bounties 
-- ADD CONSTRAINT fk_bounties_report 
-- FOREIGN KEY (report_id) REFERENCES vulnerability_reports(id) ON DELETE CASCADE;

-- ALTER TABLE bounties 
-- ADD CONSTRAINT fk_bounties_approved_by 
-- FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL;

-- ALTER TABLE bounties 
-- ADD CONSTRAINT fk_bounties_rejected_by 
-- FOREIGN KEY (rejected_by) REFERENCES users(id) ON DELETE SET NULL;

-- ALTER TABLE bounties 
-- ADD CONSTRAINT fk_bounties_paid_by 
-- FOREIGN KEY (paid_by) REFERENCES users(id) ON DELETE SET NULL;

-- -- Bounty Payment Details
-- ALTER TABLE bounty_payment_details 
-- ADD CONSTRAINT fk_bounty_payment_details_bounty 
-- FOREIGN KEY (bounty_id) REFERENCES bounties(id) ON DELETE CASCADE;

-- ALTER TABLE bounty_payment_details 
-- ADD CONSTRAINT fk_bounty_payment_details_hacker 
-- FOREIGN KEY (hacker_id) REFERENCES users(id) ON DELETE CASCADE;

-- ALTER TABLE bounty_payment_details 
-- ADD CONSTRAINT fk_bounty_payment_details_encryption_key 
-- FOREIGN KEY (encryption_key_id) REFERENCES encryption_keys(id) ON DELETE RESTRICT;

-- -- Yemen CB Payment Approvals
-- ALTER TABLE yemen_cb_payment_approvals 
-- ADD CONSTRAINT fk_cb_approvals_bounty 
-- FOREIGN KEY (bounty_id) REFERENCES bounties(id) ON DELETE CASCADE;

-- ALTER TABLE yemen_cb_payment_approvals 
-- ADD CONSTRAINT fk_cb_approvals_payment 
-- FOREIGN KEY (payment_id) REFERENCES bounty_payments(id) ON DELETE SET NULL;

-- ALTER TABLE yemen_cb_payment_approvals 
-- ADD CONSTRAINT fk_cb_approvals_approved_by 
-- FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL;

-- -- Bounty Payments
-- ALTER TABLE bounty_payments 
-- ADD CONSTRAINT fk_bounty_payments_bounty 
-- FOREIGN KEY (bounty_id) REFERENCES bounties(id) ON DELETE CASCADE;

-- ALTER TABLE bounty_payments 
-- ADD CONSTRAINT fk_bounty_payments_hacker 
-- FOREIGN KEY (hacker_id) REFERENCES users(id) ON DELETE CASCADE;

-- ALTER TABLE bounty_payments 
-- ADD CONSTRAINT fk_bounty_payments_created_by 
-- FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL;

-- ALTER TABLE bounty_payments 
-- ADD CONSTRAINT fk_bounty_payments_approved_by 
-- FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL;

-- ALTER TABLE bounty_payments 
-- ADD CONSTRAINT fk_bounty_payments_processed_by 
-- FOREIGN KEY (processed_by) REFERENCES users(id) ON DELETE SET NULL;

-- -- Audit Logs
-- ALTER TABLE audit_logs 
-- ADD CONSTRAINT fk_audit_logs_user 
-- FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL;

-- -- Security Events
-- ALTER TABLE security_events 
-- ADD CONSTRAINT fk_security_events_user 
-- FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL;

-- ALTER TABLE security_events 
-- ADD CONSTRAINT fk_security_events_resolved_by 
-- FOREIGN KEY (resolved_by) REFERENCES users(id) ON DELETE SET NULL;

-- -- Anomaly Rules
-- ALTER TABLE anomaly_rules 
-- ADD CONSTRAINT fk_anomaly_rules_created_by 
-- FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL;

-- -- Notifications
-- ALTER TABLE notifications 
-- ADD CONSTRAINT fk_notifications_user 
-- FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

-- -- User Notification Settings
-- ALTER TABLE user_notification_settings 
-- ADD CONSTRAINT fk_user_notification_settings_user 
-- FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

-- -- System Configurations
-- ALTER TABLE system_configurations 
-- ADD CONSTRAINT fk_system_configurations_updated_by 
-- FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL;

-- -- Data Retention Policies
-- ALTER TABLE data_retention_policies 
-- ADD CONSTRAINT fk_data_retention_policies_created_by 
-- FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL;

-- -- Compliance Records
-- ALTER TABLE compliance_records 
-- ADD CONSTRAINT fk_compliance_records_user 
-- FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL;

-- ALTER TABLE compliance_records 
-- ADD CONSTRAINT fk_compliance_records_institution 
-- FOREIGN KEY (institution_id) REFERENCES institutions(id) ON DELETE SET NULL;

-- ALTER TABLE compliance_records 
-- ADD CONSTRAINT fk_compliance_records_assigned_to 
-- FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL;

-- ALTER TABLE compliance_records 
-- ADD CONSTRAINT fk_compliance_records_completed_by 
-- FOREIGN KEY (completed_by) REFERENCES users(id) ON DELETE SET NULL;

-- ALTER TABLE compliance_records 
-- ADD CONSTRAINT fk_compliance_records_created_by 
-- FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL;

-- -- Backup Schedules
-- ALTER TABLE backup_schedules 
-- ADD CONSTRAINT fk_backup_schedules_created_by 
-- FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL;

-- -- Backup Records
-- ALTER TABLE backup_records 
-- ADD CONSTRAINT fk_backup_records_schedule 
-- FOREIGN KEY (schedule_id) REFERENCES backup_schedules(id) ON DELETE SET NULL;

-- ALTER TABLE backup_records 
-- ADD CONSTRAINT fk_backup_records_restored_by 
-- FOREIGN KEY (restored_by) REFERENCES users(id) ON DELETE SET NULL;

-- -- Emergency Protocols
-- ALTER TABLE emergency_protocols 
-- ADD CONSTRAINT fk_emergency_protocols_created_by 
-- FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL;

-- -- Emergency Access Logs
-- ALTER TABLE emergency_access_logs 
-- ADD CONSTRAINT fk_emergency_access_logs_protocol 
-- FOREIGN KEY (protocol_id) REFERENCES emergency_protocols(id) ON DELETE SET NULL;

-- ALTER TABLE emergency_access_logs 
-- ADD CONSTRAINT fk_emergency_access_logs_accessed_by 
-- FOREIGN KEY (accessed_by) REFERENCES users(id) ON DELETE SET NULL;

-- ALTER TABLE emergency_access_logs 
-- ADD CONSTRAINT fk_emergency_access_logs_verified_by 
-- FOREIGN KEY (verified_by) REFERENCES users(id) ON DELETE SET NULL;

-- -- ============================================
-- -- 22. PERFORMANCE INDEXES
-- -- ============================================

-- -- Users Indexes
-- CREATE INDEX idx_users_email ON users(email);
-- CREATE INDEX idx_users_username ON users(username);
-- CREATE INDEX idx_users_account_status ON users(account_status);
-- CREATE INDEX idx_users_country_governorate ON users(country_code, governorate);
-- CREATE INDEX idx_users_reputation ON users(reputation_score DESC);
-- CREATE INDEX idx_users_created_at ON users(created_at DESC);
-- CREATE INDEX idx_users_verified ON users(yemen_verified, verified_at);
-- CREATE INDEX idx_users_last_login ON users(last_login_at DESC) WHERE last_login_at IS NOT NULL;

-- -- Yemen ID Verification Indexes
-- CREATE INDEX idx_yemen_id_verification_user ON yemen_id_verification(user_id);
-- CREATE INDEX idx_yemen_id_verification_status ON yemen_id_verification(verification_status);
-- CREATE INDEX idx_yemen_id_verification_expiry ON yemen_id_verification(document_expiry_date);

-- -- User Sessions Indexes
-- CREATE INDEX idx_user_sessions_user ON user_sessions(user_id);
-- CREATE INDEX idx_user_sessions_expires ON user_sessions(refresh_token_expires_at);
-- CREATE INDEX idx_user_sessions_device ON user_sessions(device_id);
-- CREATE INDEX idx_user_sessions_ip ON user_sessions(ip_address);
-- CREATE INDEX idx_user_sessions_risk ON user_sessions(is_risky, created_at DESC);

-- -- Session Activities Indexes (partition-aware)
-- CREATE INDEX idx_session_activities_user_time ON session_activities(user_id, occurred_at DESC);
-- CREATE INDEX idx_session_activities_session ON session_activities(session_id, occurred_at DESC);
-- CREATE INDEX idx_session_activities_action ON session_activities(action);
-- CREATE INDEX idx_session_activities_ip ON session_activities(ip_address, occurred_at DESC);

-- -- Institutions Indexes
-- CREATE INDEX idx_institutions_name ON institutions(name);
-- CREATE INDEX idx_institutions_type_governorate ON institutions(institution_type, governorate);
-- CREATE INDEX idx_institutions_status ON institutions(status);
-- CREATE INDEX idx_institutions_nca ON institutions(nca_registered, nca_certificate_number);
-- CREATE INDEX idx_institutions_created ON institutions(created_at DESC);

-- -- Institution Members Indexes
-- CREATE INDEX idx_institution_members_user ON institution_members(user_id);
-- CREATE INDEX idx_institution_members_institution ON institution_members(institution_id);
-- CREATE INDEX idx_institution_members_status ON institution_members(membership_status);
-- CREATE INDEX idx_institution_members_type ON institution_members(membership_type);

-- -- Bounty Programs Indexes
-- CREATE INDEX idx_bounty_programs_institution ON bounty_programs(institution_id);
-- CREATE INDEX idx_bounty_programs_status ON bounty_programs(program_status);
-- CREATE INDEX idx_bounty_programs_slug ON bounty_programs(slug);
-- CREATE INDEX idx_bounty_programs_visibility ON bounty_programs(visibility);
-- CREATE INDEX idx_bounty_programs_dates ON bounty_programs(start_date, end_date);

-- -- Vulnerability Reports Indexes
-- CREATE INDEX idx_vulnerability_reports_reporter ON vulnerability_reports(reporter_id);
-- CREATE INDEX idx_vulnerability_reports_institution ON vulnerability_reports(institution_id);
-- CREATE INDEX idx_vulnerability_reports_program ON vulnerability_reports(program_id);
-- CREATE INDEX idx_vulnerability_reports_status ON vulnerability_reports(status);
-- CREATE INDEX idx_vulnerability_reports_severity ON vulnerability_reports(custom_severity);
-- CREATE INDEX idx_vulnerability_reports_created ON vulnerability_reports(created_at DESC);
-- CREATE INDEX idx_vulnerability_reports_asset_type ON vulnerability_reports(asset_type);
-- CREATE INDEX idx_vulnerability_reports_vuln_type ON vulnerability_reports(vulnerability_type);
-- CREATE INDEX idx_vulnerability_reports_cvss ON vulnerability_reports(cvss_score DESC);
-- CREATE INDEX idx_vulnerability_reports_assigned ON vulnerability_reports(assigned_to) WHERE assigned_to IS NOT NULL;
-- CREATE INDEX idx_vulnerability_reports_duplicate ON vulnerability_reports(duplicate_of) WHERE duplicate_of IS NOT NULL;

-- -- Report ID Index for quick lookups
-- CREATE UNIQUE INDEX idx_vulnerability_reports_report_id ON vulnerability_reports(report_id);

-- -- Report Attachments Indexes
-- CREATE INDEX idx_report_attachments_report ON report_attachments(report_id);
-- CREATE INDEX idx_report_attachments_hash ON report_attachments(hash_sha256);
-- CREATE INDEX idx_report_attachments_malware ON report_attachments(malware_scan_result);

-- -- Report Comments Indexes
-- CREATE INDEX idx_report_comments_report ON report_comments(report_id);
-- CREATE INDEX idx_report_comments_user ON report_comments(user_id);
-- CREATE INDEX idx_report_comments_created ON report_comments(created_at DESC);
-- CREATE INDEX idx_report_comments_parent ON report_comments(parent_comment_id) WHERE parent_comment_id IS NOT NULL;

-- -- Bounties Indexes
-- CREATE INDEX idx_bounties_report ON bounties(report_id);
-- CREATE INDEX idx_bounties_status ON bounties(bounty_status);
-- CREATE INDEX idx_bounties_created ON bounties(created_at DESC);
-- CREATE INDEX idx_bounties_amount ON bounties(total_amount DESC);
-- CREATE INDEX idx_bounties_approved ON bounties(approved_by) WHERE approved_by IS NOT NULL;

-- -- Bounty Payment Details Indexes
-- CREATE INDEX idx_bounty_payment_details_bounty ON bounty_payment_details(bounty_id);
-- CREATE INDEX idx_bounty_payment_details_hacker ON bounty_payment_details(hacker_id);

-- -- Yemen CB Payment Approvals Indexes
-- CREATE INDEX idx_cb_approvals_bounty ON yemen_cb_payment_approvals(bounty_id);
-- CREATE INDEX idx_cb_approvals_reference ON yemen_cb_payment_approvals(cb_reference_number);
-- CREATE INDEX idx_cb_approvals_status ON yemen_cb_payment_approvals(approval_status);

-- -- Bounty Payments Indexes
-- CREATE INDEX idx_bounty_payments_bounty ON bounty_payments(bounty_id);
-- CREATE INDEX idx_bounty_payments_hacker ON bounty_payments(hacker_id);
-- CREATE INDEX idx_bounty_payments_status ON bounty_payments(payment_status);
-- CREATE INDEX idx_bounty_payments_created ON bounty_payments(created_at DESC);

-- -- Audit Logs Indexes (partition-aware)
-- CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
-- CREATE INDEX idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
-- CREATE INDEX idx_audit_logs_action ON audit_logs(action);
-- CREATE INDEX idx_audit_logs_created ON audit_logs(created_at DESC);
-- CREATE INDEX idx_audit_logs_security_level ON audit_logs(security_level);

-- -- Security Events Indexes
-- CREATE INDEX idx_security_events_type ON security_events(event_type);
-- CREATE INDEX idx_security_events_severity ON security_events(severity);
-- CREATE INDEX idx_security_events_created ON security_events(created_at DESC);
-- CREATE INDEX idx_security_events_source ON security_events(source_ip);
-- CREATE INDEX idx_security_events_status ON security_events(status);
-- CREATE INDEX idx_security_events_yemen ON security_events(is_yemen_related, yemen_governorate);

-- -- Anomaly Rules Indexes
-- CREATE INDEX idx_anomaly_rules_active ON anomaly_rules(is_active);
-- CREATE INDEX idx_anomaly_rules_type ON anomaly_rules(rule_type);
-- CREATE INDEX idx_anomaly_rules_triggered ON anomaly_rules(last_triggered_at DESC);

-- -- Notifications Indexes
-- CREATE INDEX idx_notifications_user ON notifications(user_id);
-- CREATE INDEX idx_notifications_sent ON notifications(sent_at DESC);
-- CREATE INDEX idx_notifications_read ON notifications(is_read);
-- CREATE INDEX idx_notifications_priority ON notifications(priority, sent_at DESC);
-- CREATE INDEX idx_notifications_expires ON notifications(expires_at) WHERE expires_at IS NOT NULL;

-- -- System Configurations Indexes
-- CREATE INDEX idx_system_configurations_key_env ON system_configurations(config_key, environment);
-- CREATE INDEX idx_system_configurations_group ON system_configurations(config_group);

-- -- Compliance Records Indexes
-- CREATE INDEX idx_compliance_records_type ON compliance_records(record_type);
-- CREATE INDEX idx_compliance_records_status ON compliance_records(status);
-- CREATE INDEX idx_compliance_records_due ON compliance_records(due_date);
-- CREATE INDEX idx_compliance_records_reference ON compliance_records(reference_id);

-- -- Backup Schedules Indexes
-- CREATE INDEX idx_backup_schedules_active ON backup_schedules(is_active);
-- CREATE INDEX idx_backup_schedules_next_run ON backup_schedules(next_run_at);

-- -- Emergency Protocols Indexes
-- CREATE INDEX idx_emergency_protocols_active ON emergency_protocols(is_active);
-- CREATE INDEX idx_emergency_protocols_severity ON emergency_protocols(severity_level);

-- -- Full-text Search Indexes (English and Arabic)
-- CREATE INDEX idx_vulnerability_reports_search_en ON vulnerability_reports 
-- USING GIN (to_tsvector('english', title || ' ' || description || ' ' || steps_to_reproduce));

-- CREATE INDEX idx_vulnerability_reports_search_ar ON vulnerability_reports 
-- USING GIN (to_tsvector('arabic', 
--     COALESCE(title_ar, '') || ' ' || 
--     COALESCE(description_ar, '') || ' ' || 
--     COALESCE(steps_to_reproduce_ar, '')
-- ));

-- CREATE INDEX idx_bounty_programs_search_en ON bounty_programs 
-- USING GIN (to_tsvector('english', name || ' ' || description));

-- CREATE INDEX idx_bounty_programs_search_ar ON bounty_programs 
-- USING GIN (to_tsvector('arabic', 
--     COALESCE(name_ar, '') || ' ' || 
--     COALESCE(description_ar, '')
-- ));

-- -- ============================================
-- -- 23. ROW LEVEL SECURITY (RLS) POLICIES
-- -- ============================================

-- -- Enable RLS on all sensitive tables
-- ALTER TABLE users ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE vulnerability_reports ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE bounties ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE bounty_payment_details ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE yemen_cb_payment_approvals ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE security_events ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE compliance_records ENABLE ROW LEVEL SECURITY;

-- -- Users RLS Policy
-- CREATE POLICY users_self_select ON users
--     FOR SELECT USING (id = current_user_id() OR is_platform_admin(current_user_id()));

-- CREATE POLICY users_self_update ON users
--     FOR UPDATE USING (id = current_user_id() OR is_platform_admin(current_user_id()));

-- -- Vulnerability Reports RLS Policy
-- CREATE POLICY reports_access_policy ON vulnerability_reports
--     FOR ALL USING (
--         -- Reporters can access their own reports
--         reporter_id = current_user_id()
--         OR
--         -- Platform admins can access all reports
--         is_platform_admin(current_user_id())
--         OR
--         -- Institution members can access their institution's reports
--         EXISTS (
--             SELECT 1 FROM institution_members im
--             WHERE im.institution_id = vulnerability_reports.institution_id
--             AND im.user_id = current_user_id()
--             AND im.membership_status = 'active'
--         )
--         OR
--         -- Assigned reviewers can access assigned reports
--         assigned_to = current_user_id()
--         OR
--         -- Users with 'view' access to the program
--         EXISTS (
--             SELECT 1 FROM program_access pa
--             WHERE pa.program_id = vulnerability_reports.program_id
--             AND pa.user_id = current_user_id()
--             AND pa.access_type IN ('view', 'review', 'manage')
--             AND (pa.expires_at IS NULL OR pa.expires_at > NOW())
--         )
--     );

-- -- Bounties RLS Policy
-- CREATE POLICY bounties_access_policy ON bounties
--     FOR ALL USING (
--         -- Report owners can access bounties on their reports
--         EXISTS (
--             SELECT 1 FROM vulnerability_reports vr
--             WHERE vr.id = bounties.report_id
--             AND vr.reporter_id = current_user_id()
--         )
--         OR
--         -- Platform admins can access all bounties
--         is_platform_admin(current_user_id())
--         OR
--         -- Institution members can access bounties for their institution
--         EXISTS (
--             SELECT 1 FROM vulnerability_reports vr
--             JOIN institution_members im ON vr.institution_id = im.institution_id
--             WHERE vr.id = bounties.report_id
--             AND im.user_id = current_user_id()
--             AND im.membership_status = 'active'
--         )
--         OR
--         -- Payment processors with access
--         EXISTS (
--             SELECT 1 FROM user_roles ur
--             JOIN system_roles sr ON ur.role_id = sr.id
--             WHERE ur.user_id = current_user_id()
--             AND sr.code IN ('platform_admin', 'compliance_officer')
--             AND ur.is_active = TRUE
--         )
--     );

-- -- Bounty Payment Details RLS Policy
-- CREATE POLICY payment_details_access_policy ON bounty_payment_details
--     FOR ALL USING (
--         -- Hackers can access their own payment details
--         hacker_id = current_user_id()
--         OR
--         -- Platform admins can access all payment details
--         is_platform_admin(current_user_id())
--         OR
--         -- Compliance officers can access for compliance checks
--         EXISTS (
--             SELECT 1 FROM user_roles ur
--             JOIN system_roles sr ON ur.role_id = sr.id
--             WHERE ur.user_id = current_user_id()
--             AND sr.code = 'compliance_officer'
--             AND ur.is_active = TRUE
--         )
--     );

-- -- Yemen CB Payment Approvals RLS Policy
-- CREATE POLICY cb_approvals_access_policy ON yemen_cb_payment_approvals
--     FOR ALL USING (
--         -- Platform admins and compliance officers
--         EXISTS (
--             SELECT 1 FROM user_roles ur
--             JOIN system_roles sr ON ur.role_id = sr.id
--             WHERE ur.user_id = current_user_id()
--             AND sr.code IN ('platform_admin', 'compliance_officer')
--             AND ur.is_active = TRUE
--         )
--     );

-- -- Audit Logs RLS Policy
-- CREATE POLICY audit_logs_access_policy ON audit_logs
--     FOR ALL USING (
--         -- Platform admins can access all audit logs
--         is_platform_admin(current_user_id())
--         OR
--         -- Users can see their own audit logs
--         user_id = current_user_id()
--     );

-- -- Security Events RLS Policy
-- CREATE POLICY security_events_access_policy ON security_events
--     FOR ALL USING (
--         -- Platform admins and security analysts
--         EXISTS (
--             SELECT 1 FROM user_roles ur
--             JOIN system_roles sr ON ur.role_id = sr.id
--             WHERE ur.user_id = current_user_id()
--             AND sr.code IN ('platform_admin', 'security_analyst')
--             AND ur.is_active = TRUE
--         )
--         OR
--         -- Users can see security events related to them
--         user_id = current_user_id()
--     );

-- -- Compliance Records RLS Policy
-- CREATE POLICY compliance_records_access_policy ON compliance_records
--     FOR ALL USING (
--         -- Platform admins and compliance officers
--         EXISTS (
--             SELECT 1 FROM user_roles ur
--             JOIN system_roles sr ON ur.role_id = sr.id
--             WHERE ur.user_id = current_user_id()
--             AND sr.code IN ('platform_admin', 'compliance_officer')
--             AND ur.is_active = TRUE
--         )
--         OR
--         -- Users can see their own compliance records
--         user_id = current_user_id()
--         OR
--         -- Institutions can see their own compliance records
--         institution_id = current_institution_id()
--     );

-- -- ============================================
-- -- 24. HELPER FUNCTIONS
-- -- ============================================

-- -- Get current user ID from JWT context
-- CREATE OR REPLACE FUNCTION current_user_id()
-- RETURNS UUID AS $$
-- BEGIN
--     RETURN NULLIF(current_setting('jwt.claims.user_id', TRUE), '')::UUID;
-- EXCEPTION
--     WHEN others THEN
--         RETURN NULL;
-- END;
-- $$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- -- Check if user is platform admin
-- CREATE OR REPLACE FUNCTION is_platform_admin(user_id UUID)
-- RETURNS BOOLEAN AS $$
-- BEGIN
--     RETURN EXISTS (
--         SELECT 1 FROM user_roles ur
--         JOIN system_roles sr ON ur.role_id = sr.id
--         WHERE ur.user_id = $1
--         AND sr.code = 'platform_admin'
--         AND ur.is_active = TRUE
--     );
-- END;
-- $$ LANGUAGE plpgsql STABLE;

-- -- Get current institution ID from context
-- CREATE OR REPLACE FUNCTION current_institution_id()
-- RETURNS UUID AS $$
-- BEGIN
--     RETURN NULLIF(current_setting('jwt.claims.institution_id', TRUE), '')::UUID;
-- EXCEPTION
--     WHEN others THEN
--         RETURN NULL;
-- END;
-- $$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- -- Auto-update updated_at timestamp
-- CREATE OR REPLACE FUNCTION update_updated_at_column()
-- RETURNS TRIGGER AS $$
-- BEGIN
--     NEW.updated_at = NOW();
--     RETURN NEW;
-- END;
-- $$ LANGUAGE plpgsql;

-- -- Create triggers for updated_at columns
-- CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
--     FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- CREATE TRIGGER update_institutions_updated_at BEFORE UPDATE ON institutions
--     FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- CREATE TRIGGER update_bounty_programs_updated_at BEFORE UPDATE ON bounty_programs
--     FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- CREATE TRIGGER update_vulnerability_reports_updated_at BEFORE UPDATE ON vulnerability_reports
--     FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- CREATE TRIGGER update_bounties_updated_at BEFORE UPDATE ON bounties
--     FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- CREATE TRIGGER update_bounty_payments_updated_at BEFORE UPDATE ON bounty_payments
--     FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- -- Calculate user reputation
-- CREATE OR REPLACE FUNCTION calculate_user_reputation()
-- RETURNS TRIGGER AS $$
-- BEGIN
--     IF NEW.status = 'resolved' AND OLD.status != 'resolved' THEN
--         UPDATE users 
--         SET 
--             reports_accepted = reports_accepted + 1,
--             reputation_score = reputation_score + 
--                 CASE NEW.custom_severity
--                     WHEN 'critical' THEN 100
--                     WHEN 'high' THEN 50
--                     WHEN 'medium' THEN 25
--                     WHEN 'low' THEN 10
--                     ELSE 5
--                 END,
--             updated_at = NOW()
--         WHERE id = NEW.reporter_id;
--     END IF;
    
--     RETURN NEW;
-- END;
-- $$ LANGUAGE plpgsql;

-- CREATE TRIGGER tr_calculate_reputation 
-- AFTER UPDATE ON vulnerability_reports
-- FOR EACH ROW EXECUTE FUNCTION calculate_user_reputation();

-- -- Validate Yemeni phone number
-- CREATE OR REPLACE FUNCTION validate_yemeni_phone()
-- RETURNS TRIGGER AS $$
-- BEGIN
--     IF NEW.country_code = 'YE' AND NEW.phone_number_encrypted IS NOT NULL THEN
--         -- Yemeni phone numbers: +9677XXXXXXX (7 or 9 digits after +967)
--         -- This is a placeholder - actual validation would decrypt and check
--         NULL; -- Implement validation logic
--     END IF;
    
--     RETURN NEW;
-- END;
-- $$ LANGUAGE plpgsql;

-- -- Check report compliance requirements
-- CREATE OR REPLACE FUNCTION check_report_compliance()
-- RETURNS TRIGGER AS $$
-- BEGIN
--     -- If report is critical and institution is Yemeni government, require NCA notification
--     IF NEW.custom_severity = 'critical' THEN
--         IF EXISTS (
--             SELECT 1 FROM institutions i
--             WHERE i.id = NEW.institution_id
--             AND i.institution_type IN ('government_ministry', 'government_agency', 'military', 'security_forces')
--             AND i.country_code = 'YE'
--         ) THEN
--             NEW.requires_nca_notification = TRUE;
--         END IF;
--     END IF;
    
--     RETURN NEW;
-- END;
-- $$ LANGUAGE plpgsql;

-- CREATE TRIGGER tr_check_report_compliance 
-- BEFORE INSERT OR UPDATE ON vulnerability_reports
-- FOR EACH ROW EXECUTE FUNCTION check_report_compliance();

-- -- ============================================
-- -- 25. VIEWS FOR ANALYTICS AND REPORTING
-- -- ============================================

-- -- Yemen Institution Statistics View
-- CREATE OR REPLACE VIEW yemen_institution_stats AS
-- SELECT 
--     i.id,
--     i.name,
--     i.name_ar,
--     i.governorate,
--     i.institution_type,
--     i.nca_registered,
--     i.cb_licensed,
--     COUNT(DISTINCT vr.id) as total_reports,
--     COUNT(DISTINCT CASE WHEN vr.status = 'resolved' THEN vr.id END) as resolved_reports,
--     COUNT(DISTINCT CASE WHEN vr.status IN ('new', 'triaged') THEN vr.id END) as pending_reports,
--     COUNT(DISTINCT CASE WHEN vr.custom_severity = 'critical' THEN vr.id END) as critical_reports,
--     COUNT(DISTINCT CASE WHEN vr.custom_severity = 'high' THEN vr.id END) as high_reports,
--     COALESCE(SUM(b.total_amount), 0) as total_bounties_paid,
--     COUNT(DISTINCT b.id) as total_bounties,
--     AVG(EXTRACT(EPOCH FROM (vr.resolved_at - vr.created_at))/86400) as avg_resolution_days,
--     COUNT(DISTINCT r.reporter_id) as unique_researchers,
--     COUNT(DISTINCT im.user_id) as team_members
-- FROM institutions i
-- LEFT JOIN vulnerability_reports vr ON i.id = vr.institution_id
-- LEFT JOIN bounties b ON vr.id = b.report_id AND b.bounty_status = 'paid'
-- LEFT JOIN institution_members im ON i.id = im.institution_id AND im.membership_status = 'active'
-- LEFT JOIN users r ON vr.reporter_id = r.id
-- WHERE i.country_code = 'YE' OR i.governorate IS NOT NULL
-- GROUP BY i.id, i.name, i.name_ar, i.governorate, i.institution_type, i.nca_registered, i.cb_licensed;

-- -- Yemen Bug Bounty Analytics
-- CREATE OR REPLACE VIEW yemen_bug_bounty_analytics AS
-- SELECT 
--     DATE_TRUNC('month', vr.created_at) as month,
--     i.governorate,
--     vr.asset_type,
--     vr.custom_severity,
--     COUNT(*) as report_count,
--     SUM(CASE WHEN b.bounty_status = 'paid' THEN b.total_amount ELSE 0 END) as bounties_paid,
--     AVG(EXTRACT(EPOCH FROM (vr.resolved_at - vr.created_at))/86400) as avg_resolution_days,
--     COUNT(DISTINCT vr.reporter_id) as unique_researchers,
--     COUNT(DISTINCT CASE WHEN u.country_code = 'YE' THEN vr.reporter_id END) as yemeni_researchers
-- FROM vulnerability_reports vr
-- JOIN institutions i ON vr.institution_id = i.id
-- LEFT JOIN bounties b ON vr.id = b.report_id
-- LEFT JOIN users u ON vr.reporter_id = u.id
-- WHERE i.country_code = 'YE' OR i.governorate IS NOT NULL
-- GROUP BY DATE_TRUNC('month', vr.created_at), i.governorate, vr.asset_type, vr.custom_severity;

-- -- Security Dashboard View
-- CREATE OR REPLACE VIEW security_dashboard AS
-- SELECT 
--     DATE(se.created_at) as date,
--     COUNT(*) as total_events,
--     COUNT(CASE WHEN se.severity = 'critical' THEN 1 END) as critical_events,
--     COUNT(CASE WHEN se.severity = 'high' THEN 1 END) as high_events,
--     COUNT(CASE WHEN se.event_category = 'authentication' THEN 1 END) as auth_events,
--     COUNT(CASE WHEN se.event_category = 'authorization' THEN 1 END) as authorization_events,
--     COUNT(DISTINCT se.source_ip) as unique_ips,
--     COUNT(DISTINCT se.user_id) as affected_users,
--     COUNT(CASE WHEN se.is_yemen_related THEN 1 END) as yemen_related_events
-- FROM security_events se
-- WHERE se.created_at >= NOW() - INTERVAL '30 days'
-- GROUP BY DATE(se.created_at)
-- ORDER BY date DESC;

-- -- Compliance Status View
-- CREATE OR REPLACE VIEW compliance_status AS
-- SELECT 
--     i.id as institution_id,
--     i.name,
--     i.institution_type,
--     i.governorate,
--     i.nca_registered,
--     i.cb_licensed,
--     nc.compliance_status,
--     nc.compliance_score,
--     nc.last_compliance_audit_date,
--     nc.next_compliance_audit_date,
--     COUNT(DISTINCT vr.id) as total_reports,
--     COUNT(DISTINCT CASE WHEN vr.requires_nca_notification THEN vr.id END) as nca_notified_reports
-- FROM institutions i
-- LEFT JOIN yemen_nca_compliance nc ON i.id = nc.institution_id
-- LEFT JOIN vulnerability_reports vr ON i.id = vr.institution_id
-- WHERE i.country_code = 'YE'
-- GROUP BY i.id, i.name, i.institution_type, i.governorate, i.nca_registered, i.cb_licensed,
--          nc.compliance_status, nc.compliance_score, nc.last_compliance_audit_date, nc.next_compliance_audit_date;

-- -- ============================================
-- -- 26. INITIAL DATA & CONFIGURATION
-- -- ============================================

-- -- Insert default system configurations
-- INSERT INTO system_configurations (config_key, config_group, config_value, description) VALUES
-- ('platform.name', 'general', '"Yemen Bug Bounty Platform"', 'Platform display name'),
-- ('platform.name_ar', 'general', '"منصة مكافآت الأخطاء اليمنية"', 'Platform Arabic name'),
-- ('platform.contact_email', 'general', '"security@yemen-bug-bounty.ye"', 'Platform contact email'),
-- ('platform.support_email', 'general', '"support@yemen-bug-bounty.ye"', 'Support email'),
-- ('security.max_login_attempts', 'security', '5', 'Maximum failed login attempts'),
-- ('security.account_lockout_minutes', 'security', '30', 'Account lockout duration'),
-- ('security.password.min_length', 'security', '12', 'Minimum password length'),
-- ('security.password.require_complexity', 'security', 'true', 'Require complex passwords'),
-- ('security.session.timeout_minutes', 'security', '15', 'Session timeout in minutes'),
-- ('security.session.refresh_token_days', 'security', '30', 'Refresh token validity in days'),
-- ('reports.allow_anonymous', 'reports', 'false', 'Allow anonymous report submission'),
-- ('reports.require_pgp_for_critical', 'reports', 'true', 'Require PGP for critical reports'),
-- ('reports.require_yemen_verification', 'reports', 'true', 'Require Yemeni verification for critical reports'),
-- ('bounties.min_amount', 'bounties', '50', 'Minimum bounty amount in USD'),
-- ('bounties.max_amount', 'bounties', '10000', 'Maximum bounty amount in USD'),
-- ('bounties.default_currency', 'bounties', '"USD"', 'Default bounty currency'),
-- ('bounties.require_cb_approval', 'bounties', 'true', 'Require Yemen Central Bank approval for large payments'),
-- ('compliance.data_retention_days', 'compliance', '365', 'Data retention period in days'),
-- ('compliance.nca_notification_threshold', 'compliance', '"critical"', 'Severity threshold for NCA notification'),
-- ('yemen.require_governorate', 'yemen', 'true', 'Require governorate information'),
-- ('yemen.default_timezone', 'yemen', '"Asia/Aden"', 'Default Yemen timezone');

-- -- Insert default notification templates
-- INSERT INTO notification_templates (template_key, template_name, template_name_ar, subject_template, subject_template_ar, body_template, body_template_ar, channels, category) VALUES
-- ('report.submitted', 'Report Submitted', 'تم تقديم تقرير', 'New Vulnerability Report: {{report_id}}', 'تقرير ثغرة جديد: {{report_id}}', 'A new vulnerability report has been submitted with ID: {{report_id}}. Title: {{title}}', 'تم تقديم تقرير ثغرة جديد بالرقم: {{report_id}}. العنوان: {{title}}', '{"in_app", "email"}', 'report_updates'),
-- ('report.status_changed', 'Report Status Changed', 'تغيير حالة التقرير', 'Report {{report_id}} Status Updated', 'تحديث حالة التقرير {{report_id}}', 'The status of report {{report_id}} has been changed from {{old_status}} to {{new_status}}.', 'تم تغيير حالة التقرير {{report_id}} من {{old_status}} إلى {{new_status}}.', '{"in_app", "email"}', 'report_updates'),
-- ('bounty.awarded', 'Bounty Awarded', 'تم منح المكافأة', 'Bounty Awarded for Report {{report_id}}', 'تم منح مكافأة للتقرير {{report_id}}', 'Congratulations! A bounty of {{amount}} {{currency}} has been awarded for your report {{report_id}}.', 'مبروك! تم منح مكافأة قدرها {{amount}} {{currency}} لتقريرك {{report_id}}.', '{"in_app", "email", "sms"}', 'bounty_updates'),
-- ('security.alert', 'Security Alert', 'تنبيه أمني', 'Security Alert: {{alert_type}}', 'تنبيه أمني: {{alert_type}}', 'Security alert detected: {{alert_description}}. Action required: {{action_needed}}', 'تم اكتشاف تنبيه أمني: {{alert_description}}. الإجراء المطلوب: {{action_needed}}', '{"in_app", "email", "sms"}', 'security_alerts'),
-- ('compliance.nca_notification', 'NCA Notification Required', 'إشعار الهيئة الوطنية للأمن السيبراني', 'NCA Notification Required for Report {{report_id}}', 'إشعار الهيئة الوطنية للأمن السيبراني مطلوب للتقرير {{report_id}}', 'Critical vulnerability report {{report_id}} requires notification to Yemen NCA. Please review and proceed with notification.', 'تقرير الثغرة الحرج {{report_id}} يتطلب إشعار الهيئة الوطنية للأمن السيبراني اليمنية. يرجى المراجعة والمتابعة.', '{"in_app", "email"}', 'compliance_updates');

-- -- Insert default permissions
-- DO $$
-- DECLARE
--     user_mgmt_permissions TEXT[] := ARRAY['user:create', 'user:read', 'user:update', 'user:delete', 'user:suspend', 'role:assign'];
--     report_mgmt_permissions TEXT[] := ARRAY['report:create', 'report:read', 'report:update', 'report:delete', 'report:triage', 'report:assign', 'report:comment', 'report:disclose'];
--     institution_mgmt_permissions TEXT[] := ARRAY['institution:create', 'institution:read', 'institution:update', 'institution:delete', 'program:create', 'program:manage'];
--     bounty_mgmt_permissions TEXT[] := ARRAY['bounty:create', 'bounty:approve', 'bounty:pay', 'bounty:view'];
--     system_mgmt_permissions TEXT[] := ARRAY['config:read', 'config:update', 'audit:read'];
--     security_mgmt_permissions TEXT[] := ARRAY['security:monitor', 'security:respond'];
--     compliance_mgmt_permissions TEXT[] := ARRAY['compliance:read', 'compliance:update', 'compliance:report'];
    
--     perm_code TEXT;
--     perm_category TEXT;
-- BEGIN
--     -- User Management Permissions
--     FOREACH perm_code IN ARRAY user_mgmt_permissions
--     LOOP
--         INSERT INTO permissions (code, name, category) 
--         VALUES (perm_code, REPLACE(perm_code, ':', ' '), 'user_management');
--     END LOOP;
    
--     -- Report Management Permissions
--     FOREACH perm_code IN ARRAY report_mgmt_permissions
--     LOOP
--         INSERT INTO permissions (code, name, category) 
--         VALUES (perm_code, REPLACE(perm_code, ':', ' '), 'report_management');
--     END LOOP;
    
--     -- Institution Management Permissions
--     FOREACH perm_code IN ARRAY institution_mgmt_permissions
--     LOOP
--         INSERT INTO permissions (code, name, category) 
--         VALUES (perm_code, REPLACE(perm_code, ':', ' '), 'institution_management');
--     END LOOP;
    
--     -- Bounty Management Permissions
--     FOREACH perm_code IN ARRAY bounty_mgmt_permissions
--     LOOP
--         INSERT INTO permissions (code, name, category) 
--         VALUES (perm_code, REPLACE(perm_code, ':', ' '), 'bounty_management');
--     END LOOP;
    
--     -- System Management Permissions
--     FOREACH perm_code IN ARRAY system_mgmt_permissions
--     LOOP
--         INSERT INTO permissions (code, name, category) 
--         VALUES (perm_code, REPLACE(perm_code, ':', ' '), 'system_management');
--     END LOOP;
    
--     -- Security Management Permissions
--     FOREACH perm_code IN ARRAY security_mgmt_permissions
--     LOOP
--         INSERT INTO permissions (code, name, category) 
--         VALUES (perm_code, REPLACE(perm_code, ':', ' '), 'security_management');
--     END LOOP;
    
--     -- Compliance Management Permissions
--     FOREACH perm_code IN ARRAY compliance_mgmt_permissions
--     LOOP
--         INSERT INTO permissions (code, name, category) 
--         VALUES (perm_code, REPLACE(perm_code, ':', ' '), 'compliance_management');
--     END LOOP;
-- END $$;

-- -- Create initial admin user (password should be changed immediately)
-- INSERT INTO users (
--     username,
--     email,
--     password_hash,
--     account_status,
--     email_verified,
--     yemen_verified,
--     security_clearance_level,
--     reputation_score
-- ) VALUES (
--     'admin',
--     'admin@yemen-bug-bounty.ye',
--     crypt('ChangeMe123!@#', gen_salt('bf', 12)),
--     'active',
--     TRUE,
--     TRUE,
--     10,
--     1000
-- );

-- -- Assign platform admin role to initial admin
-- DO $$
-- DECLARE
--     admin_user_id UUID;
--     admin_role_id UUID;
-- BEGIN
--     SELECT id INTO admin_user_id FROM users WHERE username = 'admin';
--     SELECT id INTO admin_role_id FROM system_roles WHERE code = 'platform_admin';
    
--     INSERT INTO user_roles (user_id, role_id, assigned_by) 
--     VALUES (admin_user_id, admin_role_id, admin_user_id);
-- END $$;

-- -- Insert Yemen legal framework references
-- INSERT INTO yemen_legal_frameworks (law_name_ar, law_name_en, law_number, issuing_authority, issue_date, effective_date, applicable_to, relevant_articles, requirements_summary) VALUES
-- ('قانون مكافحة جرائم تقنية المعلومات', 'Anti-Cybercrime Law', '12/2011', 'مجلس النواب اليمني', '2011-12-01', '2012-01-01', '{"government_ministry", "government_agency", "private_corporation", "critical_infrastructure"}', '{"المادة 2", "المادة 3", "المادة 4"}', 'تحديد الجرائم الإلكترونية والعقوبات المناسبة لها'),
-- ('نظام الأمن السيبراني الوطني', 'National Cybersecurity System', '1/2019', 'الهيئة الوطنية للأمن السيبراني', '2019-03-15', '2019-04-15', '{"government_ministry", "government_agency", "military", "security_forces", "critical_infrastructure"}', '{"المادة 5", "المادة 6", "المادة 7"}', 'إنشاء نظام وطني للأمن السيبراني ومتطلبات الإبلاغ عن الحوادث'),
-- ('قانون حماية البيانات الشخصية', 'Personal Data Protection Law', '5/2020', 'مجلس النواب اليمني', '2020-06-10', '2020-07-10', '{"government_ministry", "government_agency", "private_corporation", "health_hospital", "education_university"}', '{"المادة 8", "المادة 9", "المادة 10"}', 'تنظيم جمع ومعالجة وحماية البيانات الشخصية'),
-- ('نظام المدفوعات الإلكترونية', 'Electronic Payments System', '3/2021', 'البنك المركزي اليمني', '2021-02-20', '2021-03-20', '{"central_bank", "commercial_bank", "telecom", "private_corporation"}', '{"المادة 4", "المادة 5"}', 'تنظيم المدفوعات الإلكترونية والتحويلات المالية عبر الإنترنت');

-- -- ============================================
-- -- 27. DATABASE SECURITY HARDENING
-- -- ============================================

-- -- Create audit role for read-only access to audit logs
-- CREATE ROLE audit_reader WITH LOGIN PASSWORD 'ChangeThisPassword123!' NOSUPERUSER INHERIT NOCREATEDB NOCREATEROLE NOREPLICATION;

-- -- Grant minimum necessary permissions
-- GRANT CONNECT ON DATABASE postgres TO audit_reader;
-- GRANT USAGE ON SCHEMA bug_bounty TO audit_reader;
-- GRANT SELECT ON audit_logs TO audit_reader;
-- GRANT SELECT ON security_events TO audit_reader;
-- GRANT SELECT ON compliance_records TO audit_reader;

-- -- Create application role
-- CREATE ROLE app_user WITH LOGIN PASSWORD 'ChangeThisPassword456!' NOSUPERUSER INHERIT NOCREATEDB NOCREATEROLE NOREPLICATION;

-- -- Grant application permissions
-- GRANT CONNECT ON DATABASE postgres TO app_user;
-- GRANT USAGE ON SCHEMA bug_bounty TO app_user;
-- GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA bug_bounty TO app_user;
-- GRANT USAGE ON ALL SEQUENCES IN SCHEMA bug_bounty TO app_user;
-- GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA bug_bounty TO app_user;

-- -- Set secure database parameters
-- ALTER DATABASE postgres SET search_path TO bug_bounty, public;
-- ALTER DATABASE postgres SET connection_limit = 200;
-- ALTER DATABASE postgres SET statement_timeout = '30s';
-- ALTER DATABASE postgres SET lock_timeout = '10s';
-- ALTER DATABASE postgres SET idle_in_transaction_session_timeout = '10min';
-- ALTER DATABASE postgres SET row_security = ON;

-- -- Configure pg_hba.conf recommendations
-- COMMENT ON DATABASE postgres IS '
-- IMPORTANT SECURITY NOTES:
-- 1. Configure pg_hba.conf to restrict connections:
--    - Only allow from application servers
--    - Require SSL for all connections
--    - Use certificate authentication for administrative connections

-- 2. Enable SSL in postgresql.conf:
--    ssl = on
--    ssl_cert_file = ''server.crt''
--    ssl_key_file = ''server.key''
--    ssl_ca_file = ''root.crt''

-- 3. Set up regular backups and test restore procedures

-- 4. Monitor database logs for security events

-- 5. Regularly rotate database passwords and encryption keys
-- ';

-- -- ============================================
-- -- 28. COMPLETION MESSAGE
-- -- ============================================

-- DO $$
-- BEGIN
--     RAISE NOTICE '============================================';
--     RAISE NOTICE 'Yemen Bug Bounty Platform Database v4.0';
--     RAISE NOTICE '============================================';
--     RAISE NOTICE 'Schema: bug_bounty';
--     RAISE NOTICE 'Status: PRODUCTION READY';
--     RAISE NOTICE '============================================';
--     RAISE NOTICE 'Features:';
--     RAISE NOTICE '  ✓ Yemen-specific compliance (NCA, Central Bank)';
--     RAISE NOTICE '  ✓ Arabic language support';
--     RAISE NOTICE '  ✓ Tamper-proof audit logs';
--     RAISE NOTICE '  ✓ Yemeni governorates enumeration';
--     RAISE NOTICE '  ✓ Payment compliance tracking';
--     RAISE NOTICE '  ✓ Row Level Security (RLS)';
--     RAISE NOTICE '  ✓ Performance indexing';
--     RAISE NOTICE '  ✓ Partitioning for large tables';
--     RAISE NOTICE '  ✓ Emergency protocols for Yemen';
--     RAISE NOTICE '  ✓ Yemeni legal framework integration';
--     RAISE NOTICE '============================================';
--     RAISE NOTICE 'Security Hardening Applied:';
--     RAISE NOTICE '  ✓ RLS policies on sensitive tables';
--     RAISE NOTICE '  ✓ Encrypted sensitive data';
--     RAISE NOTICE '  ✓ Secure session management';
--     RAISE NOTICE '  ✓ Audit logging with blockchain hashing';
--     RAISE NOTICE '  ✓ Yemen ID verification system';
--     RAISE NOTICE '  ✓ Anomaly detection system';
--     RAISE NOTICE '============================================';
--     RAISE NOTICE 'Initial Setup Complete:';
--     RAISE NOTICE '  ✓ Admin user: admin@yemen-bug-bounty.ye';
--     RAISE NOTICE '  ✓ Initial password: ChangeMe123!@#';
--     RAISE NOTICE '  ✓ Change password immediately!';
--     RAISE NOTICE '  ✓ Configure KMS for encryption keys';
--     RAISE NOTICE '  ✓ Set up Yemen NCA compliance officer';
--     RAISE NOTICE '  ✓ Configure backup schedules';
--     RAISE NOTICE '============================================';
--     RAISE NOTICE 'NEXT STEPS:';
--     RAISE NOTICE '1. Change default admin password';
--     RAISE NOTICE '2. Configure Yemeni payment gateways';
--     RAISE NOTICE '3. Set up NCA compliance notifications';
--     RAISE NOTICE '4. Configure SSL certificates';
--     RAISE NOTICE '5. Test emergency protocols';
--     RAISE NOTICE '6. Train compliance officers';
--     RAISE NOTICE '============================================';
-- END $$;


query: SELECT version()
query: SELECT * FROM current_schema()
query: CREATE EXTENSION IF NOT EXISTS "uuid-ossp"
query: START TRANSACTION
query: SELECT * FROM "information_schema"."tables" WHERE "table_schema" = 'public' AND "table_name" = 'typeorm_metadata'
query: CREATE TABLE "typeorm_metadata" ("type" character varying NOT NULL, "database" character varying, "schema" character varying, "table" character varying, "name" character varying, "value" text)
query: SELECT * FROM current_schema()
query: SELECT * FROM current_database()
query: SELECT "table_schema", "table_name", obj_description(('"' || "table_schema" || '"."' || "table_name" || '"')::regclass, 'pg_class') AS table_comment FROM "information_schema"."tables" WHERE ("table_schema" = 'public' AND "table_name" = 'session_activities') OR ("table_schema" = 'public' AND "table_name" = 'user_sessions') OR ("table_schema" = 'public' AND "table_name" = 'system_roles') OR ("table_schema" = 'public' AND "table_name" = 'user_roles') OR ("table_schema" = 'public' AND "table_name" = 'permissions') OR ("table_schema" = 'public' AND "table_name" = 'user_permissions') OR ("table_schema" = 'public' AND "table_name" = 'yemeni_banks') OR ("table_schema" = 'public' AND "table_name" = 'institutions') OR ("table_schema" = 'public' AND "table_name" = 'institution_members') OR ("table_schema" = 'public' AND "table_name" = 'bounty_programs') OR ("table_schema" = 'public' AND "table_name" = 'vulnerability_reports') OR ("table_schema" = 'public' AND "table_name" = 'user_webauthn_credentials') OR ("table_schema" = 'public' AND "table_name" = 'users') OR ("table_schema" = 'public' AND "table_name" = 'user_notification_settings') OR ("table_schema" = 'public' AND "table_name" = 'groups') OR ("table_schema" = 'public' AND "table_name" = 'report_comments') OR ("table_schema" = 'public' AND "table_name" = 'report_collaborations') OR ("table_schema" = 'public' AND "table_name" = 'bounties') OR ("table_schema" = 'public' AND "table_name" = 'yemeni_regulatory_reports') OR ("table_schema" = 'public' AND "table_name" = 'payment_methods') OR ("table_schema" = 'public' AND "table_name" = 'payment_transactions') OR ("table_schema" = 'public' AND "table_name" = 'yemeni_universities') OR ("table_schema" = 'public' AND "table_name" = 'yemeni_holidays') OR ("table_schema" = 'public' AND "table_name" = 'yemeni_academic_verification') OR ("table_schema" = 'public' AND "table_name" = 'yemeni_banking_compliance') OR ("table_schema" = 'public' AND "table_name" = 'compliance_records') OR ("table_schema" = 'public' AND "table_name" = 'data_retention_policies') OR ("table_schema" = 'public' AND 
"table_name" = 'sanctions_screenings') OR ("table_schema" = 'public' AND "table_name" = 'audit_logs') OR ("table_schema" = 'public' AND "table_name" = 'security_events') OR ("table_schema" = 'public' AND "table_name" = 'anomaly_rules') OR ("table_schema" = 'public' AND "table_name" = 'encryption_key_references') OR ("table_schema" = 'public' AND "table_name" = 'configurations') OR 
("table_schema" = 'public' AND "table_name" = 'role_permissions') OR ("table_schema" = 'public' AND "table_name" = 'program_access') OR ("table_schema" = 'public' AND "table_name" = 'backup_schedules') OR ("table_schema" = 'public' AND "table_name" = 'backup_records') OR ("table_schema" = 'public' AND "table_name" = 'schema_migrations') OR ("table_schema" = 'public' AND "table_name" = 'schema_versions') OR ("table_schema" = 'public' AND "table_name" = 'notification_templates') OR ("table_schema" = 'public' AND "table_name" = 'notification_messages') OR ("table_schema" = 'public' AND "table_name" = 'notifications') OR ("table_schema" = 'public' AND "table_name" = 'files') OR ("table_schema" = 'public' AND "table_name" = 'jobs') OR ("table_schema" = 'public' AND "table_name" = 'support_tickets') OR ("table_schema" = 'public' AND "table_name" = 'ticket_messages') OR ("table_schema" = 'public' AND "table_name" = 'faq') OR ("table_schema" = 'public' AND "table_name" = 'feedback') OR ("table_schema" = 'public' AND "table_name" = 'conversations') OR ("table_schema" = 'public' AND "table_name" = 'messages') OR ("table_schema" = 'public' AND "table_name" = 'webhooks') OR ("table_schema" = 'public' AND "table_name" = 'webhook_deliveries') OR ("table_schema" = 'public' AND "table_name" = 'api_keys') OR ("table_schema" = 'public' AND 
"table_name" = 'oauth_clients') OR ("table_schema" = 'public' AND "table_name" = 'badge_definitions') OR ("table_schema" = 'public' AND "table_name" = 'user_badges') OR ("table_schema" = 'public' AND "table_name" = 'reputation_history') OR ("table_schema" = 'public' AND "table_name" = 'user_streaks') OR ("table_schema" = 'public' AND "table_name" = 'level_configs') OR ("table_schema" = 'public' AND "table_name" = 'national_id_verifications') OR ("table_schema" = 'public' AND "table_name" = 'phone_verifications') OR ("table_schema" = 'public' AND "table_name" = 'password_reset_tokens') OR ("table_schema" = 'public' AND "table_name" = 'user_tokens')
query: SELECT * FROM "information_schema"."tables" WHERE "table_schema" = 'public' AND "table_name" = 'typeorm_metadata'
query: SELECT * FROM current_database()
query: SELECT * FROM current_schema()
query: SELECT "t".* FROM "typeorm_metadata" "t" INNER JOIN "pg_catalog"."pg_class" "c" ON "c"."relname" = "t"."name" INNER JOIN "pg_namespace" "n" ON "n"."oid" = "c"."relnamespace" AND "n"."nspname" = "t"."schema" WHERE "t"."type" IN ('VIEW', 'MATERIALIZED_VIEW') AND (1=1)
query: SELECT "ns"."nspname" AS "table_schema", "t"."relname" AS "table_name", "i"."relname" AS "constraint_name", "a"."attname" AS "column_name", CASE "ix"."indisunique" WHEN 't' THEN 'TRUE' 
ELSE'FALSE' END AS "is_unique", pg_get_expr("ix"."indpred", "ix"."indrelid") AS "condition", "types"."typname" AS "type_name" FROM "pg_class" "t" INNER JOIN "pg_index" "ix" ON "ix"."indrelid" 
= "t"."oid" INNER JOIN "pg_attribute" "a" ON "a"."attrelid" = "t"."oid"  AND "a"."attnum" = ANY ("ix"."indkey") INNER JOIN "pg_namespace" "ns" ON "ns"."oid" = "t"."relnamespace" INNER JOIN "pg_class" "i" ON "i"."oid" = "ix"."indexrelid" INNER JOIN "pg_type" "types" ON "types"."oid" = "a"."atttypid" LEFT JOIN "pg_constraint" "cnst" ON "cnst"."conname" = "i"."relname" WHERE "t"."relkind" IN ('m') AND "cnst"."contype" IS NULL AND (1=1)
query: CREATE TABLE "session_activities" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "session_id" uuid NOT NULL, "user_id" uuid NOT NULL, "activity_type" character varying(50) NOT NULL, "endpoint" character varying(255), "http_method" character varying(10), "resource_type" character varying(50), "resource_id" uuid, "request_id" character varying(100), "request_size_bytes" integer, "response_status" integer, "response_size_bytes" integer, "response_time_ms" integer, "ip_address" inet, "country_code" character varying(2), "user_agent" text, "error_code" character varying(50), "error_message" text, "is_yemeni_access" boolean NOT NULL DEFAULT false, "occurred_at" TIMESTAMP WITH TIME ZONE NOT NULL, "sessionId" uuid, CONSTRAINT "PK_ab08d94e2da0c7933d81b6abf81" PRIMARY KEY ("id"))
query: CREATE INDEX "IDX_db022e7f8a687fc42575a3c417" ON "session_activities" ("occurred_at") 
query: CREATE INDEX "IDX_6058287c30e05e2dbeaab60a2b" ON "session_activities" ("user_id", "occurred_at") 
query: CREATE INDEX "IDX_9522398c5fec1aed1dff20c725" ON "session_activities" ("user_id")
query: CREATE INDEX "IDX_069c2f80762f0b192bee9f62ae" ON "session_activities" ("session_id")
query: CREATE TABLE "user_sessions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "user_id" character varying NOT NULL, "session_token_hash" character varying NOT NULL, "lookup_key" character varying, "parent_session_id" uuid, "is_remember_me" boolean NOT NULL DEFAULT false, "is_risky" boolean NOT NULL DEFAULT false, "revocation_reason" character varying(100), "risk_score" integer NOT NULL DEFAULT '0', "risk_reasons" text array, "is_revoked" boolean NOT NULL DEFAULT false, "last_active_at" TIMESTAMP, "csrf_token_hash" character varying(255) NOT NULL, "expires_at" TIMESTAMP NOT NULL, "terminated_at" TIMESTAMP, "terminated_reason" character varying, "metadata" jsonb NOT NULL DEFAULT '{}', "last_rotated_at" TIMESTAMP, "device_info" jsonb NOT NULL, "userId" uuid, CONSTRAINT "PK_e93e031a5fed190d4789b6bfd83" PRIMARY KEY ("id"))
query: CREATE INDEX "IDX_cf79a6fc1c36383ee8ad4e1f2f" ON "user_sessions" ("session_token_hash") 
query: CREATE INDEX "IDX_0b4dea6de608fa3a7c05250fd9" ON "user_sessions" ("lookup_key")
query: CREATE TABLE "system_roles" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL 
DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "role_code" character varying(50) NOT NULL, "role_name" character varying(100) NOT NULL, "role_name_arabic" character varying(100), "description" text, "description_arabic" text, "is_system_role" boolean NOT NULL DEFAULT false, "is_default_role" boolean NOT NULL DEFAULT false, "precedence_level" integer NOT NULL DEFAULT '100', "requires_yemeni_verification" boolean NOT NULL DEFAULT false, "verification_level_required" character varying(50) NOT NULL DEFAULT 'NONE', "is_active" boolean NOT NULL DEFAULT true, "allowed_scope_types" character varying(20) NOT NULL DEFAULT 'medium', "deprecated_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "UQ_c0bc390412894ce0e92d03304c5" UNIQUE ("role_code"), CONSTRAINT "PK_468b99ca2261e84113b6ec40814" PRIMARY KEY ("id"))
query: CREATE UNIQUE INDEX "IDX_c0bc390412894ce0e92d03304c" ON "system_roles" ("role_code") 
query: CREATE TABLE "user_roles" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "user_id" uuid NOT NULL, "role_id" uuid NOT NULL, "assigned_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "assigned_by_user_id" uuid, "assignment_reason" text, "scope_type" character varying NOT NULL DEFAULT 'GLOBAL', "scope_id" uuid, "expires_at" TIMESTAMP WITH TIME ZONE, "is_active" boolean NOT NULL DEFAULT true, "requires_approval" boolean NOT NULL DEFAULT false, "approved_by_user_id" uuid, "approved_at" TIMESTAMP WITH TIME ZONE, "approval_notes" text, "yemeni_approval_required" boolean NOT NULL DEFAULT false, "yemeni_approved_by_user_id" uuid, "yemeni_approved_at" TIMESTAMP WITH TIME ZONE, "userId" uuid, "roleId" uuid, "assignedByUserId" uuid, "approvedByUserId" uuid, "yemeniApprovedByUserId" uuid, CONSTRAINT "UQ_c3d4d079ea66330509194538ea1" UNIQUE ("user_id", "role_id", "scope_type", "scope_id"), CONSTRAINT "PK_8acd5cf26ebd158416f477de799" PRIMARY KEY ("id"))
query: CREATE INDEX "IDX_bfa1c28eba18c4493692faa8c0" ON "user_roles" ("assigned_by_user_id") 
query: CREATE INDEX "IDX_82bf3bda464c09d51472e60d45" ON "user_roles" ("scope_id") 
query: CREATE INDEX "IDX_674c91b80aaa14ac5b96f3fdf6" ON "user_roles" ("approved_by_user_id")
query: CREATE INDEX "IDX_95d3a3ce3f9d3bbeb7748a389b" ON "user_roles" ("yemeni_approved_by_user_id") 
query: CREATE INDEX "IDX_87b8888186ca9769c960e92687" ON "user_roles" ("user_id")
query: CREATE UNIQUE INDEX "IDX_23ed6f04fe43066df08379fd03" ON "user_roles" ("user_id", "role_id") 
query: CREATE TABLE "permissions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "permission_code" character varying(100) NOT NULL, "permission_name" character varying(100) NOT NULL, "permission_name_arabic" character varying(100), "description" text, "description_arabic" text, "permission_category" character varying(50) NOT NULL, "risk_level" character varying NOT NULL DEFAULT 'MEDIUM', "requires_yemeni_approval" boolean NOT NULL DEFAULT false, "yemeni_regulation_reference" character varying(100), "is_active" boolean NOT NULL DEFAULT true, "deprecated_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "UQ_f65dbbe5dc253ff51e8a1f894df" UNIQUE ("permission_code"), CONSTRAINT "PK_920331560282b8bd21bb02290df" PRIMARY KEY ("id"))
query: CREATE TABLE "user_permissions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "user_id" uuid NOT NULL, "permission_id" uuid NOT NULL, "granted_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "granted_by_user_id" uuid, "grant_reason" text, "scope_type" character varying NOT NULL DEFAULT 'GLOBAL', "scope_id" uuid, "is_allow" boolean NOT NULL DEFAULT true, "is_deny" boolean NOT NULL DEFAULT false, "precedence" integer NOT NULL DEFAULT '100', "expires_at" TIMESTAMP WITH TIME ZONE, "is_active" boolean NOT NULL DEFAULT true, "userId" uuid, "permissionId" uuid, "grantedByUserId" uuid, CONSTRAINT "PK_01f4295968ba33d73926684264f" PRIMARY KEY ("id"))
query: CREATE INDEX "IDX_3ef89d2c507f87b23d69df7935" ON "user_permissions" ("scope_id") 
query: CREATE INDEX "IDX_8145f5fadacd311693c15e41f1" ON "user_permissions" ("permission_id")
query: CREATE UNIQUE INDEX "IDX_a537c48b1f80e8626a71cb5658" ON "user_permissions" ("user_id", "permission_id")
query: CREATE TABLE "yemeni_banks" ("bank_code" character varying(10) NOT NULL, "name" character varying(255) NOT NULL, "name_arabic" character varying(255) NOT NULL, "swift_code" character varying(20), "central_bank_licensed" boolean NOT NULL DEFAULT true, "license_expiry" date, "supports_international_transfers" boolean NOT NULL DEFAULT false, "has_mobile_wallet" boolean NOT NULL DEFAULT false, "mobile_wallet_name" character varying(100), "headquarters_city" character varying(100), "website" character varying(255), "customer_service" character varying(50), "aml_compliant" boolean NOT NULL DEFAULT true, "kyc_required" boolean NOT NULL DEFAULT true, "is_active" boolean NOT NULL DEFAULT true, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_82800437e0018ce6e2121d51110" PRIMARY KEY ("bank_code"))
query: CREATE TABLE "institutions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL 
DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "name" character varying(200) NOT NULL, "name_arabic" character varying(200), "legal_name" character varying(200), "legal_name_arabic" character varying(200), "description" text, "description_arabic" text, "contact_email" character varying(255), "security_email" character varying(255), "website_url" character varying(500), "country_code" character varying(2) NOT NULL DEFAULT 'YE', "governorate" character varying(100), "city" character varying(100), "address" text, "address_arabic" text, "institution_type" character varying NOT NULL, "sector" character varying(100), "sub_sector" character varying(100), "yemeni_registration_number" character varying(50), "yemeni_tax_number" character varying(50), "yemeni_ministry_affiliation" character varying(100), "verification_status" character varying NOT NULL DEFAULT 'PENDING', "verification_data" jsonb, "verified_at" TIMESTAMP WITH TIME ZONE, "verified_by_user_id" uuid, "verification_notes" text, "security_maturity_level" character varying(20) NOT NULL DEFAULT 'BASIC', "compliance_frameworks" jsonb, "security_certifications" jsonb, "has_bounty_program" boolean NOT NULL DEFAULT false, "min_bounty_amount" numeric(10,2) NOT NULL DEFAULT '50', "max_bounty_amount" numeric(10,2) NOT NULL DEFAULT '10000', "bounty_currency" character varying(3) NOT NULL DEFAULT 'USD', "accepted_payment_methods" jsonb NOT NULL DEFAULT '["BANK_TRANSFER_YEMEN"]', "payment_terms_days" integer NOT NULL DEFAULT '30', "auto_payment_enabled" boolean NOT NULL DEFAULT false, "yemeni_bank_code" character varying(10), "yemeni_bank_account_hash" character varying(255), "status" character varying(20) NOT NULL DEFAULT 'ACTIVE', "total_programs" integer NOT NULL DEFAULT '0', "total_bounties_paid" numeric(15,2) NOT NULL DEFAULT '0', "total_reports" integer NOT NULL DEFAULT '0', "total_yemeni_researchers" integer NOT NULL DEFAULT '0', "created_by_user_id" uuid, "last_modified_by_user_id" uuid, "verifiedByUserId" uuid, "createdByUserId" uuid, "lastModifiedByUserId" uuid, "yemeniBankCode" character varying(10), CONSTRAINT "PK_0be7539dcdba335470dc05e9690" PRIMARY KEY ("id"))
query: CREATE INDEX "IDX_024454b4f4c954f533cff88d52" ON "institutions" ("created_by_user_id") 
query: CREATE INDEX "IDX_1a89cae421a0edec7ab646c9a7" ON "institutions" ("last_modified_by_user_id")
query: CREATE INDEX "IDX_656c3b1fa4d9f2e0e1d0ff1692" ON "institutions" ("verification_status") 
query: CREATE INDEX "IDX_973ce90407df8fb3939fffc056" ON "institutions" ("institution_type")
query: CREATE INDEX "IDX_15c98649276025998cd1acaf61" ON "institutions" ("name")
query: CREATE TABLE "institution_members" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "institution_id" uuid NOT NULL, "user_id" uuid NOT NULL, "membership_type" character varying NOT NULL DEFAULT 'MEMBER', "title" character varying(100), "title_arabic" character varying(100), "department" character varying(100), "can_manage_programs" boolean NOT NULL DEFAULT false, "can_manage_members" boolean NOT NULL DEFAULT false, "can_view_reports" boolean NOT NULL DEFAULT true, "can_triage_reports" boolean NOT NULL DEFAULT false, "can_pay_bounties" boolean NOT NULL DEFAULT false, "can_manage_settings" boolean NOT NULL DEFAULT false, "requires_yemeni_approval" boolean NOT NULL DEFAULT false, "yemeni_approved" boolean NOT NULL DEFAULT false, "yemeni_approved_by_user_id" uuid, "yemeni_approved_at" TIMESTAMP WITH TIME ZONE, "membership_status" character varying(20) NOT NULL DEFAULT 'ACTIVE', "invitation_token_hash" character varying(255), "invitation_sent_at" TIMESTAMP WITH TIME ZONE, "invitation_accepted_at" TIMESTAMP WITH TIME ZONE, "invited_by_user_id" uuid, "invitation_email" character varying(255), "joined_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "removed_at" TIMESTAMP WITH TIME ZONE, "institutionId" uuid, "userId" uuid, "invitedByUserId" uuid, "yemeniApprovedByUserId" uuid, CONSTRAINT "UQ_5a2b9b326dc225259b98f2a09c4" UNIQUE ("institution_id", "user_id"), CONSTRAINT "PK_2692ee8a0b3daf541ebfb370019" PRIMARY KEY ("id"))
query: CREATE INDEX "IDX_24f6c2c4fe392ae429d1a618d4" ON "institution_members" ("membership_type") 
query: CREATE INDEX "IDX_65b07a8b043c4fa8347aab1abd" ON "institution_members" ("user_id") 
query: CREATE INDEX "IDX_157b9603d8b8db24ca45ef080d" ON "institution_members" ("institution_id")
query: CREATE TABLE "bounty_programs" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "institution_id" uuid NOT NULL, "name" character varying(255) NOT NULL, "name_arabic" character varying(255), "slug" character varying(100) NOT NULL, "description" text, "description_arabic" text, "short_description" text, "short_description_arabic" text, "scope_document" text, "scope_document_arabic" text, "in_scope_assets" 
jsonb, "out_of_scope_assets" jsonb, "rules_of_engagement" text, "rules_of_engagement_arabic" text, "testing_guidelines" text, "testing_guidelines_arabic" text, "prohibited_actions" text, "prohibited_actions_arabic" text, "legal_terms" text, "legal_terms_arabic" text, "safe_harbor_policy" boolean NOT NULL DEFAULT true, "yemeni_laws_compliant" boolean NOT NULL DEFAULT true, "applicable_yemeni_laws" jsonb, "requires_yemeni_residency" boolean NOT NULL DEFAULT false, "yemeni_ministry_approval" boolean NOT NULL DEFAULT false, "ministry_approval_reference" character varying(100), "bounty_table" jsonb, "currency" character varying(3) NOT NULL DEFAULT 'USD', "accept_yemeni_rial" boolean NOT NULL DEFAULT true, "rial_exchange_rate" numeric(10,4), "accepted_payment_methods" jsonb NOT NULL DEFAULT '["BANK_TRANSFER_YEMEN"]', "require_yemeni_bank_account" boolean NOT NULL DEFAULT true, "require_tax_document" boolean NOT NULL DEFAULT false, "tax_document_threshold_usd" numeric(10,2), "allow_anonymous_reports" boolean NOT NULL DEFAULT false, "require_pgp_encryption" boolean NOT NULL DEFAULT false, "require_vpn" boolean NOT NULL DEFAULT false, "require2fa_for_researchers" boolean NOT NULL DEFAULT true, "auto_triage_enabled" boolean NOT NULL DEFAULT false, "program_status" character varying NOT NULL DEFAULT 'DRAFT', "visibility" character varying NOT NULL DEFAULT 'PRIVATE', "target_yemeni_students" boolean NOT NULL DEFAULT false, "target_yemeni_universities" jsonb, "yemeni_governorate_target" jsonb, "start_date" TIMESTAMP WITH TIME ZONE, "end_date" TIMESTAMP WITH TIME ZONE, "exclude_yemeni_holidays" boolean NOT NULL DEFAULT true, "holiday_grace_period_days" integer NOT NULL DEFAULT '7', "total_reports" integer NOT NULL DEFAULT '0', "total_bounties_paid" numeric(15,2) NOT NULL DEFAULT '0', "average_severity" character varying(20), "acceptance_rate" numeric(5,2) NOT NULL DEFAULT '0', "average_time_to_triage" integer, "average_time_to_resolution" integer, "total_yemeni_researchers" integer NOT NULL DEFAULT '0', "total_yemeni_bounties_paid" numeric(15,2) NOT NULL DEFAULT '0', "yemeni_acceptance_rate" numeric(5,2) NOT NULL DEFAULT '0', "created_by_user_id" uuid, "last_modified_by_user_id" uuid, "institutionId" uuid, "createdByUserId" uuid, "lastModifiedByUserId" uuid, CONSTRAINT "UQ_b802fba24703b3113348cf588d7" UNIQUE ("slug"), CONSTRAINT "PK_b66088038a97cc1a29ba35110c8" PRIMARY KEY ("id"))
query: CREATE INDEX "IDX_6326722ca716871d24a83e2d27" ON "bounty_programs" ("visibility") 
query: CREATE INDEX "IDX_4b23ed323e827df836d995666a" ON "bounty_programs" ("program_status") 
query: CREATE UNIQUE INDEX "IDX_b802fba24703b3113348cf588d" ON "bounty_programs" ("slug")
query: CREATE INDEX "IDX_7e98a179e938eb432f79c0571f" ON "bounty_programs" ("institution_id") 
query: CREATE TABLE "vulnerability_reports" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE 
NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "report_id" character varying(50) NOT NULL, "internal_id" character varying(100), "reporter_id" uuid NOT NULL, "is_anonymous" boolean NOT NULL DEFAULT false, "allow_contact" boolean NOT NULL DEFAULT true, "report_source" character varying NOT NULL DEFAULT 'WEB', "institution_id" uuid NOT NULL, "program_id" uuid, "asset_type" character varying NOT NULL, "asset_name" character varying(255), "asset_url" character varying(500), "asset_ip" inet, "asset_domain" character varying(253), "asset_technology" jsonb, "title" character varying(500) NOT NULL, "vulnerability_type" character varying(100) NOT NULL, "cwe_id" integer, "cvss_vector" character varying(50), "cvss_score" numeric(3,1), "cvss_severity" character varying(20), "custom_severity" character varying NOT NULL DEFAULT 'MEDIUM', "severity_override_reason" text, "impact_description" text, "attack_scenario" text, "business_impact" text, 
"technical_impact" text, "affected_users_count" character varying(50), "steps_to_reproduce" text NOT NULL, "poc_description" text, "screenshots_urls" text, "video_url" character varying(500), 
"suggested_fix" text, "references" text, "status" character varying NOT NULL DEFAULT 'NEW', "assigned_to_user_id" uuid, "triaged_by_user_id" uuid, "triage_priority" character varying(20) NOT NULL DEFAULT 'MEDIUM', "triaged_at" TIMESTAMP WITH TIME ZONE, "resolved_at" TIMESTAMP WITH TIME ZONE, "closed_at" TIMESTAMP WITH TIME ZONE, "disclosure_status" character varying NOT NULL DEFAULT 'PRIVATE', "planned_disclosure_date" TIMESTAMP WITH TIME ZONE, "disclosure_notes" text, "view_count" integer NOT NULL DEFAULT '0', "comment_count" integer NOT NULL DEFAULT '0', "attachment_count" integer NOT NULL DEFAULT '0', "last_viewed_at" TIMESTAMP WITH TIME ZONE, "is_sensitive" boolean NOT NULL DEFAULT false, "sensitivity_level" character varying NOT NULL DEFAULT 'NORMAL', "classification_reason" text, "contains_yemeni_data" boolean NOT NULL DEFAULT false, "yemeni_data_types" text, "requires_yemeni_approval" boolean NOT NULL DEFAULT false, "yemeni_approved" boolean NOT NULL DEFAULT false, "yemeni_approved_by_user_id" uuid, "yemeni_approved_at" TIMESTAMP WITH TIME ZONE, "duplicate_of_report_id" uuid, "duplicate_count" integer NOT NULL DEFAULT '0', "validation_score" integer NOT NULL DEFAULT '0', "is_validated" boolean NOT NULL DEFAULT false, "validated_by_user_id" uuid, "last_modified_by_user_id" uuid, "reporterId" uuid, "institutionId" uuid, "programId" uuid, "assignedToUserId" uuid, "triagedByUserId" uuid, "yemeniApprovedByUserId" uuid, "validatedByUserId" uuid, "lastModifiedByUserId" uuid, "duplicateOfReportId" uuid, CONSTRAINT "UQ_fc55d2bbcc7f794f6b99318e5c4" UNIQUE ("report_id"), CONSTRAINT "PK_14cceca6a152278ddb98eb6f11a" PRIMARY KEY ("id"))
query: CREATE INDEX "IDX_e2afcfd578dfbd31cb45c27271" ON "vulnerability_reports" ("reporter_id") 
query: CREATE INDEX "IDX_8ac5aba4d2bb19bfa7f35928b0" ON "vulnerability_reports" ("institution_id")
query: CREATE INDEX "IDX_1faad14e560562a507e6aba6fb" ON "vulnerability_reports" ("program_id") 
query: CREATE INDEX "IDX_9a8703730782c1c83ec626c417" ON "vulnerability_reports" ("created_at")
query: CREATE TABLE "user_webauthn_credentials" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" uuid NOT NULL, "credential_id" character varying(512) NOT NULL, "public_key" text NOT 
NULL, "counter" bigint NOT NULL DEFAULT '0', "name" character varying(255), "device_name" character varying(255), "aaguid" character varying(36), "transports" jsonb, "authenticator_type" character varying, "is_active" boolean NOT NULL DEFAULT true, "last_used_at" TIMESTAMP WITH TIME ZONE, "use_count" integer NOT NULL DEFAULT '0', "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "userId" uuid, CONSTRAINT "UQ_eefa4d30d14263398694285dea4" UNIQUE ("credential_id"), CONSTRAINT "PK_e3cd3ad973b1d95f521900df8b1" PRIMARY KEY ("id"))
query: CREATE INDEX "IDX_ff533323752e75d1f8de682df8" ON "user_webauthn_credentials" ("user_id") 
query: CREATE UNIQUE INDEX "IDX_eefa4d30d14263398694285dea" ON "user_webauthn_credentials" ("credential_id") 
query: CREATE TABLE "users" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "username" character varying(50) NOT NULL, "email" bytea, "email_hash" character varying(64) NOT NULL, "password_hash" character varying(255) NOT NULL, "password_version" integer NOT NULL DEFAULT '1', "password_changed_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "password_expires_at" TIMESTAMP WITH TIME ZONE, "previous_passwords_hash" jsonb, "email_verified" boolean NOT NULL DEFAULT false, "email_verified_at" TIMESTAMP WITH TIME ZONE, "mfa_enabled" boolean NOT NULL DEFAULT false, "webauthn_enabled" boolean NOT NULL DEFAULT false, "mfa_type" character varying(20), "mfa_secret_hash" character varying(64), "mfa_backup_codes_hash" text, "yemeni_verification_level" character varying NOT NULL DEFAULT 'NONE', 
"yemeni_verified" boolean NOT NULL DEFAULT false, "yemeni_verified_at" TIMESTAMP WITH TIME ZONE, "yemeni_verified_by" uuid, "full_name_hash" character varying(255), "date_of_birth_hash" character varying(255), "phone_country_code" character varying(3) NOT NULL DEFAULT '967', "phone_number_hash" character varying(255), "phone_verified" boolean NOT NULL DEFAULT false, "phone_verified_at" TIMESTAMP WITH TIME ZONE, "country_code" character varying(2) NOT NULL DEFAULT 'YE', "governorate" character varying(100), "city" character varying(100), "timezone" character varying(50) 
NOT NULL DEFAULT 'Asia/Aden', "preferred_language" character varying(10) NOT NULL DEFAULT 'ar_YE', "is_yemeni_student" boolean NOT NULL DEFAULT false, "is_yemeni_academic" boolean NOT NULL DEFAULT false, "is_yemeni_professional" boolean NOT NULL DEFAULT false, "profile_image_url" character varying(500), "biography" text, "biography_arabic" text, "website_url" character varying(500), "github_username" character varying(100), "linkedin_url" character varying(500), "twitter_username" character varying(100), "areas_of_expertise" jsonb, "certifications" jsonb, "tools_used" jsonb, "years_of_experience" integer, "accepted_yemeni_terms" boolean NOT NULL DEFAULT false, "yemeni_terms_version" integer NOT NULL DEFAULT '1', "yemeni_terms_accepted_at" TIMESTAMP WITH TIME ZONE, "data_localization_consent" boolean NOT NULL DEFAULT false, "consent_given_at" TIMESTAMP WITH TIME ZONE, "account_status" character varying NOT NULL DEFAULT 'PENDING_VERIFICATION', "account_status_reason" text, "account_status_changed_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "security_level" character varying NOT NULL DEFAULT 'STANDARD', "risk_score" integer NOT 
NULL DEFAULT '0', "risk_assessment_date" TIMESTAMP WITH TIME ZONE, "last_login_at" TIMESTAMP WITH TIME ZONE, "last_login_ip" inet, "last_login_country" character varying(2), "last_login_user_agent" text, "failed_login_attempts" integer NOT NULL DEFAULT '0', "last_failed_login" TIMESTAMP WITH TIME ZONE, "account_locked_until" TIMESTAMP WITH TIME ZONE, "yemeni_reports_submitted" integer NOT NULL DEFAULT '0', "yemeni_reports_accepted" integer NOT NULL DEFAULT '0', "yemeni_institutions_helped" integer NOT NULL DEFAULT '0', "yemeni_bounty_earned" numeric(15,2) NOT NULL DEFAULT '0', "reputation_score" integer NOT NULL DEFAULT '0', "total_bounty_earned" numeric(15,2) NOT NULL DEFAULT '0', "reports_submitted" integer NOT NULL DEFAULT '0', "reports_accepted" integer 
NOT NULL DEFAULT '0', "reports_awarded" integer NOT NULL DEFAULT '0', "average_severity_score" numeric(3,1), "registration_method" character varying NOT NULL DEFAULT 'WEB', "registration_ip" inet, "registration_country" character varying(2), "registration_user_agent" text, "invited_by_user_id" uuid, "invitation_token_hash" character varying(255), "last_seen_at" TIMESTAMP WITH TIME 
ZONE, "is_active" boolean NOT NULL DEFAULT true, "last_password_change_at" TIMESTAMP, "yemeniVerifiedBy" uuid, "invitedByUserId" uuid, CONSTRAINT "UQ_fe0bb3f6520ee0469504521e710" UNIQUE ("username"), CONSTRAINT "UQ_73c6d38fdf47c60c087e9857699" UNIQUE ("email_hash"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))
query: CREATE INDEX "IDX_7cd77d285da063f2961ba02405" ON "users" ("yemeni_verified_by") 
query: CREATE INDEX "IDX_f18afc9d813b651ab321b83daf" ON "users" ("invited_by_user_id")
query: CREATE INDEX "IDX_40ec4dea118345e4d95fb836ad" ON "users" ("last_login_at") 
query: CREATE INDEX "IDX_e0ec1635158ce100c9d982100a" ON "users" ("yemeni_verification_level")
query: CREATE INDEX "IDX_7dd1db6463f2f62f035cec54ad" ON "users" ("account_status") 
query: CREATE UNIQUE INDEX "IDX_97672ac88f789774dd47f7c8be" ON "users" ("email")
query: CREATE UNIQUE INDEX "IDX_fe0bb3f6520ee0469504521e71" ON "users" ("username")
query: CREATE TABLE "user_notification_settings" ("user_id" uuid NOT NULL, "email_enabled" boolean NOT NULL DEFAULT true, "sms_enabled" boolean NOT NULL DEFAULT false, "telegram_enabled" boolean NOT NULL DEFAULT false, "in_app_enabled" boolean NOT NULL DEFAULT true, "webhook_enabled" boolean NOT NULL DEFAULT false, "categories" jsonb NOT NULL DEFAULT '{"reportUpdates":true,"bountyUpdates":true,"systemAlerts":true,"yemeniCompliance":true,"marketing":false,"community":true}', "quiet_hours_start" TIME NOT NULL DEFAULT '22:00', "quiet_hours_end" TIME NOT NULL DEFAULT '08:00', "quiet_hours_enabled" boolean NOT NULL DEFAULT true, "pause_on_yemeni_holidays" boolean NOT NULL DEFAULT true, "max_daily_emails" integer NOT NULL DEFAULT '50', "max_daily_sms" integer NOT 
NULL DEFAULT '5', "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "userId" uuid, CONSTRAINT "REL_984f3e1d8fe9c03831b20b8d7a" UNIQUE ("userId"), CONSTRAINT "PK_52182ffd0f785e8256f8fcb4fd6" PRIMARY KEY ("user_id"))
query: CREATE TABLE "groups" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "name" character varying(255) NOT NULL, "institution_id" uuid NOT NULL, "institutionId" uuid, CONSTRAINT "PK_659d1483316afb28afd3a90646e" PRIMARY KEY ("id"))
query: CREATE TABLE "report_comments" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "report_id" uuid NOT NULL, "user_id" uuid NOT NULL, "parent_comment_id" uuid, "content" text NOT NULL, "content_html" text, "comment_type" character varying NOT NULL DEFAULT 'PUBLIC', "is_markdown" boolean NOT NULL DEFAULT true, "attachments" jsonb, "mentioned_users" jsonb, "mentioned_teams" jsonb, "moderation_status" character varying NOT NULL DEFAULT 'APPROVED', "moderated_by_user_id" uuid, "moderated_at" TIMESTAMP WITH TIME ZONE, "moderation_reason" text, "edited" boolean NOT NULL DEFAULT false, "edit_history" 
jsonb, "edit_reason" character varying(200), "last_edited_at" TIMESTAMP WITH TIME ZONE, "reactions" jsonb NOT NULL DEFAULT '{}', "contains_yemeni_data" boolean NOT NULL DEFAULT false, "requires_yemeni_review" boolean NOT NULL DEFAULT false, "yemeni_reviewed" boolean NOT NULL DEFAULT false, "reportId" uuid, "userId" uuid, "parentCommentId" uuid, "moderatedByUserId" uuid, CONSTRAINT 
"PK_7d7def46851bac2ac1912d85ab8" PRIMARY KEY ("id"))
query: CREATE INDEX "IDX_ebc347911dd456be2267a873a1" ON "report_comments" ("parent_comment_id") 
query: CREATE INDEX "IDX_a68644433efd68be72cd2d70a1" ON "report_comments" ("user_id") 
query: CREATE INDEX "IDX_00cef2ee3f4cd77930034aa664" ON "report_comments" ("report_id")
query: CREATE TABLE "report_collaborations" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE 
NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "report_id" uuid NOT NULL, "user_id" uuid NOT NULL, "role" character varying NOT NULL DEFAULT 'REVIEWER', "status" character varying NOT NULL DEFAULT 'PENDING', "invited_by_user_id" uuid, "invited_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "accepted_at" TIMESTAMP WITH TIME ZONE, "expires_at" TIMESTAMP WITH TIME ZONE, "reportId" uuid, "userId" uuid, "invitedByUserId" uuid, CONSTRAINT "UQ_45e0a94353425a678eb114ad4b5" UNIQUE ("report_id", "user_id"), CONSTRAINT "PK_5e3c2c425d5904d673608817a68" PRIMARY KEY ("id"))
query: CREATE INDEX "IDX_17b3655a33b6b35d7483b0f54a" ON "report_collaborations" ("user_id") 
query: CREATE INDEX "IDX_b826bb011db5f053b6b2ef3651" ON "report_collaborations" ("report_id") 
query: SELECT current_schema()
query: INSERT INTO "typeorm_metadata"("database", "schema", "table", "type", "name", "value") VALUES ($1, $2, $3, $4, $5, $6) -- PARAMETERS: ["my_new_database","public","bounties","GENERATED_COLUMN","total_amount","base_amount + bonus_amount"]
query: CREATE TABLE "bounties" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "report_id" uuid NOT NULL, "base_amount" numeric(15,2) NOT NULL, "bonus_amount" numeric(15,2) NOT NULL DEFAULT '0', "total_amount" numeric(15,2) GENERATED ALWAYS AS (base_amount + bonus_amount) STORED NOT NULL, "currency" character varying(3) NOT NULL DEFAULT 'USD', "yemeni_rial_amount" numeric(15,2), "exchange_rate" numeric(10,4), 
"exchange_rate_date" date, "bounty_status" character varying NOT NULL DEFAULT 'PENDING', "approved_by_user_id" uuid, "approved_at" TIMESTAMP WITH TIME ZONE, "approval_notes" text, "yemeni_compliance_approved" boolean NOT NULL DEFAULT false, "yemeni_compliance_officer_id" uuid, "yemeni_compliance_approved_at" TIMESTAMP WITH TIME ZONE, "yemeni_compliance_notes" text, "rejected_by_user_id" uuid, "rejected_at" TIMESTAMP WITH TIME ZONE, "rejection_reason" text, "payment_method" character varying(50), "payment_reference" character varying(255), "paid_by_user_id" uuid, "paid_at" TIMESTAMP WITH TIME ZONE, "payment_proof_url" character varying(500), "transaction_id" character varying(255), "reportId" uuid, "approvedByUserId" uuid, "yemeniComplianceOfficerId" uuid, "paidByUserId" uuid, "rejectedByUserId" uuid, CONSTRAINT "REL_7def86dbb19281b713094ad7ab" UNIQUE ("reportId"), CONSTRAINT "PK_335c87017bcb2fa9bc15678f385" PRIMARY KEY ("id"))
query: CREATE TABLE "yemeni_regulatory_reports" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "report_type" character varying(100) NOT NULL, "reporting_period_start" date NOT NULL, "reporting_period_end" date NOT NULL, 
"report_year" integer NOT NULL, "report_month" integer, "report_quarter" integer, "report_data" jsonb NOT NULL, "report_hash" character varying(64) NOT NULL, "report_format" character varying(20) NOT NULL DEFAULT 'JSON', "target_authority" character varying(255) NOT NULL, "authority_department" character varying(255), "authority_contact" character varying(255), "submission_status" 
character varying(50) NOT NULL DEFAULT 'DRAFT', "submitted_at" TIMESTAMP WITH TIME ZONE, "submission_method" character varying(50), "authority_reference_id" character varying(100), "submission_confirmation" text, "is_resubmission" boolean NOT NULL DEFAULT false, "original_report_id" uuid, "resubmission_reason" text, "generated_by_user_id" uuid NOT NULL, "reviewed_by_user_id" uuid, 
"reviewed_at" TIMESTAMP WITH TIME ZONE, "submitted_by_user_id" uuid, "retention_period_years" integer NOT NULL DEFAULT '7', "archival_status" character varying(20) NOT NULL DEFAULT 'LIVE', "generatedByUserId" uuid, "reviewedByUserId" uuid, "submittedByUserId" uuid, "originalReportId" uuid, CONSTRAINT "PK_41fc7af67f8c45a4b0b11e431d7" PRIMARY KEY ("id"))
query: CREATE TABLE "payment_methods" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "user_id" uuid NOT NULL, "type" character varying NOT NULL, "label" character varying(255) NOT NULL, "encrypted_details" bytea NOT NULL, "is_default" boolean NOT NULL DEFAULT false, "verified" boolean NOT NULL DEFAULT false, "verified_at" TIMESTAMP WITH TIME ZONE, "userId" uuid, CONSTRAINT "PK_34f9b8c6dfb4ac3559f7e2820d1" PRIMARY KEY ("id"))
query: CREATE TABLE "payment_transactions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "user_id" uuid NOT NULL, "bounty_id" uuid, "institution_id" uuid, "amount" numeric(15,2) NOT NULL, "currency" character varying(3) NOT NULL, "yemeni_rial_amount" numeric(15,2), "exchange_rate" numeric(10,4), "provider" character varying NOT NULL, "status" character varying NOT NULL DEFAULT 'DRAFT', "reference" character 
varying(255), "provider_transaction_id" character varying(255), "provider_status" character varying(50), "provider_data" jsonb, "provider_response" jsonb, "proof_url" character varying(500), "notes" text, "error" character varying(500), "requested_at" TIMESTAMP WITH TIME ZONE NOT NULL, "processed_at" TIMESTAMP WITH TIME ZONE, "completed_at" TIMESTAMP WITH TIME ZONE, "failed_at" TIMESTAMP WITH TIME ZONE, "cancelled_at" TIMESTAMP WITH TIME ZONE, "refunded_at" TIMESTAMP WITH TIME ZONE, "refund_reason" character varying(255), "idempotency_key" character varying(255), "redirect_url" character varying(500), "qr_code" character varying(500), "expires_at" TIMESTAMP WITH TIME ZONE, "userId" uuid, "bountyId" uuid, "institutionId" uuid, CONSTRAINT "PK_d32b3c6b0d2c1d22604cbcc8c49" PRIMARY KEY ("id"))
query: CREATE INDEX "IDX_77fab0556decc83a81a5bf8c25" ON "payment_transactions" ("user_id") 
query: CREATE INDEX "IDX_b80cddf9973f006d0048d68048" ON "payment_transactions" ("bounty_id")
query: CREATE INDEX "IDX_c2ab2dab5c8e14074173cec82a" ON "payment_transactions" ("institution_id")
query: CREATE TABLE "yemeni_universities" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying(255) NOT NULL, "name_arabic" character varying(200) NOT NULL, "governorate" character varying(100) NOT NULL, "city" character varying(100) NOT NULL, "university_type" character varying(50) NOT NULL DEFAULT 'PUBLIC', "accreditation_status" character varying(50) NOT NULL DEFAULT 'ACCREDITED', "has_security_department" boolean NOT NULL DEFAULT false, "has_bug_bounty_program" boolean NOT NULL DEFAULT false, "security_contact_email" character varying(255), "official_email_domain" character varying(255), "website" character varying(255), "phone" character varying(50), "is_active" boolean NOT NULL DEFAULT true, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_c6391adaeb1dfd7ab377ea5d9c0" PRIMARY KEY ("id"))
query: CREATE TABLE "yemeni_holidays" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "holiday_name" character varying(255) NOT NULL, "holiday_name_arabic" character varying(255) NOT NULL, "holiday_date" date NOT NULL, "hijri_date" character varying(50), "gregorian_year" integer NOT NULL, "holiday_type" character varying(50) NOT NULL, "holiday_subtype" character varying(50), "duration_days" integer NOT NULL DEFAULT '1', "is_recurring" boolean NOT NULL DEFAULT true, "affects_banking" boolean NOT NULL DEFAULT true, "affects_government" boolean NOT NULL DEFAULT true, "affects_business" boolean NOT NULL DEFAULT true, "governorates" text, "cities" text, "expected_delay_days" integer NOT NULL DEFAULT '2', "alternative_working_days" text, CONSTRAINT "PK_b54591d0fc0dac508dcb485b953" PRIMARY KEY ("id"))
query: CREATE TABLE "yemeni_academic_verification" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "user_id" uuid NOT NULL, "university_id" uuid NOT NULL, "student_id_hash" character varying(255) NOT NULL, "student_id_type" character varying(50) NOT NULL DEFAULT 'UNIVERSITY_ID', "academic_program" character varying(255), "enrollment_year" integer, "expected_graduation_year" integer, "verification_method" character varying(50) NOT NULL DEFAULT 'EMAIL_DOMAIN', "verification_status" character varying NOT NULL DEFAULT 'PENDING', "verification_token_hash" character varying(255), "official_email" character varying(255), "email_domain_verified" boolean NOT NULL DEFAULT false, "ministry_reference_id" character varying(100), "university_contact_name" character varying(255), "university_contact_email" character varying(255), "document_references" jsonb NOT NULL DEFAULT '[]', "verification_completed_at" TIMESTAMP WITH TIME ZONE, "verification_expires_at" TIMESTAMP WITH TIME ZONE, "last_verified_at" TIMESTAMP WITH TIME ZONE, "verified_by_user_id" uuid, "verification_notes" text, "is_active" boolean NOT NULL DEFAULT true, "userId" uuid, "universityId" uuid, "verifiedByUserId" uuid, CONSTRAINT "PK_346a7652562c3f256df69380760" PRIMARY KEY ("id"))
query: CREATE INDEX "IDX_f76fe7349b3b06090a01b5091c" ON "yemeni_academic_verification" ("user_id") 
query: CREATE INDEX "IDX_bfdd689783ac5ada5f03d2063e" ON "yemeni_academic_verification" ("university_id")
query: CREATE INDEX "IDX_24b5d5fe3d63e626a0ac10a2a5" ON "yemeni_academic_verification" ("verified_by_user_id") 
query: CREATE TABLE "yemeni_banking_compliance" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "user_id" uuid NOT NULL, "bank_code" character varying(10) NOT NULL, "account_type" character varying(50) NOT NULL DEFAULT 'SAVINGS', "account_number_hash" character varying(255) NOT NULL, "account_holder_name_hash" character varying(255), "branch_city" character varying(100), "branch_code" character varying(50), "national_id_hash" character varying(255) NOT NULL, "national_id_type" character varying(50) NOT NULL DEFAULT 'YEMENI_NATIONAL_ID', "central_bank_registered" boolean NOT NULL DEFAULT false, "central_bank_reference" character varying(100), "tax_registered" boolean NOT NULL DEFAULT false, "tax_number_hash" character varying(255), "tax_certificate_url" character varying(500), "aml_check_passed" boolean NOT NULL DEFAULT false, "aml_check_date" date, "aml_check_reference" character varying(100), "kyc_completed" boolean NOT NULL DEFAULT false, "kyc_completed_at" TIMESTAMP WITH 
TIME ZONE, "kyc_level" character varying NOT NULL DEFAULT 'BASIC', "sanctions_check_passed" boolean NOT NULL DEFAULT false, "sanctions_check_date" date, "monthly_payment_limit_usd" numeric(12,2) NOT NULL DEFAULT '5000', "single_transaction_limit_usd" numeric(12,2) NOT NULL DEFAULT '1000', "annual_payment_limit_usd" numeric(12,2) NOT NULL DEFAULT '50000', "compliance_status" character varying(50) NOT NULL DEFAULT 'PENDING', "is_active" boolean NOT NULL DEFAULT true, "activated_at" TIMESTAMP WITH TIME ZONE, "deactivated_at" TIMESTAMP WITH TIME ZONE, "compliance_officer_id" uuid, "last_compliance_review" TIMESTAMP WITH TIME ZONE, "next_compliance_review" TIMESTAMP WITH TIME ZONE, "compliance_notes" text, "rejection_reason" text, "userId" uuid, "bankCode" character varying(10), "complianceOfficerId" uuid, CONSTRAINT "PK_da480c5507e91f93bbd47bcb8ec" PRIMARY KEY ("id"))
query: CREATE INDEX "IDX_ec93157712bbd794f223b89bc9" ON "yemeni_banking_compliance" ("user_id") 
query: CREATE INDEX "IDX_1ff28a097041127f3291e0c17a" ON "yemeni_banking_compliance" ("compliance_officer_id")
query: CREATE TABLE "compliance_records" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "record_type" character varying(50) NOT NULL, "reference_id" character varying(100) NOT NULL, "user_id" uuid, "institution_id" uuid, "yemeni_regulation_reference" character varying(100), "yemeni_authority" character varying(255), "yemeni_deadline" date, "request_data" jsonb, "response_data" jsonb, "metadata" jsonb, "status" character varying NOT NULL DEFAULT 'PENDING', "requested_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "processed_at" TIMESTAMP WITH TIME ZONE, "completed_at" TIMESTAMP WITH TIME ZONE, "due_date" TIMESTAMP WITH TIME ZONE, "assigned_to_user_id" uuid, "completed_by_user_id" uuid, "yemeni_compliance_officer_id" uuid, "created_by_user_id" uuid, "userId" uuid, "institutionId" uuid, "assignedToUserId" uuid, "completedByUserId" uuid, "yemeniComplianceOfficerId" uuid, "createdByUserId" uuid, CONSTRAINT "UQ_91d84217333f2a4de73b505405e" UNIQUE ("reference_id"), CONSTRAINT "PK_14e115ea1d75a3d7f312f6e2cd3" PRIMARY KEY ("id"))
query: CREATE INDEX "IDX_419c6074f4a98d909019d867e4" ON "compliance_records" ("user_id") 
query: CREATE INDEX "IDX_9bb0d79761d96d7a96cb288d3e" ON "compliance_records" ("institution_id") 
query: CREATE INDEX "IDX_726c121b82c75b16c918f6e145" ON "compliance_records" ("assigned_to_user_id")
query: CREATE INDEX "IDX_0a2f65790dd2f521b316036d2b" ON "compliance_records" ("completed_by_user_id")
query: CREATE INDEX "IDX_4845e6a4e3b69433455d8c0973" ON "compliance_records" ("yemeni_compliance_officer_id") 
query: CREATE INDEX "IDX_6d87534fcb009bf9097f5a9ffe" ON "compliance_records" ("created_by_user_id")
query: CREATE TABLE "data_retention_policies" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "policy_name" character varying(255) NOT NULL, "policy_name_arabic" character varying(255), "description" text, "description_arabic" text, "table_name" character varying(100) NOT NULL, "retention_period" interval NOT NULL, "retention_action" character varying NOT NULL DEFAULT 'ARCHIVE', "yemeni_regulation_reference" character varying(100), "yemeni_retention_required" boolean NOT NULL DEFAULT true, "schedule_cron" character varying(100), "last_executed_at" TIMESTAMP WITH TIME ZONE, "next_execution_at" TIMESTAMP WITH TIME ZONE, "records_processed" integer NOT NULL DEFAULT '0', "last_batch_size" integer, "is_active" boolean NOT NULL DEFAULT true, "created_by_user_id" uuid, "createdByUserId" uuid, 
CONSTRAINT "PK_f0272039a89c1c0aa616aedeaf5" PRIMARY KEY ("id"))
query: CREATE INDEX "IDX_435d32809d8cbbbbe9018b18c6" ON "data_retention_policies" ("created_by_user_id")
query: CREATE TABLE "sanctions_screenings" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "user_id" uuid, "institution_id" uuid, "status" character varying(20) NOT NULL DEFAULT 'PENDING', "risk_level" character varying(20), "matched_lists" text, "matched_names" text, "raw_data" jsonb, "error" text, "screening_date" TIMESTAMP WITH TIME ZONE NOT NULL, "expires_at" TIMESTAMP WITH TIME ZONE, "is_override" boolean NOT NULL DEFAULT false, "override_reason" text, "overridden_by_user_id" uuid, "overridden_at" TIMESTAMP WITH TIME ZONE, "userId" uuid, "institutionId" uuid, "overriddenByUserId" uuid, CONSTRAINT "CHK_635cb635f609de0ea5700a4582" CHECK (("userId" IS NOT NULL) OR ("institutionId" IS NOT NULL)), CONSTRAINT "PK_098b21f3f27dc7f453288590c21" PRIMARY KEY ("id"))
query: CREATE INDEX "IDX_c2ed34faf9f6501162435322a9" ON "sanctions_screenings" ("user_id") 
query: CREATE INDEX "IDX_1f91c9203d61098ca6bcb55a40" ON "sanctions_screenings" ("institution_id") 
query: CREATE INDEX "IDX_637a13d1242617d12704c03219" ON "sanctions_screenings" ("overridden_by_user_id")
query: CREATE TABLE "audit_logs" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "log_hash" character varying(64) NOT NULL, "previous_log_hash" character varying(64), "block_number" bigint NOT NULL, "action" character varying(50) NOT NULL, "action_type" character varying(50) NOT NULL, "entity_type" character varying(50) NOT NULL, "entity_id" uuid NOT NULL, "user_id" uuid, "user_ip" inet, "user_agent" text, "session_id" uuid, "resource_path" character varying(255), "http_method" character varying(10), "old_values_hash" character varying(64), "new_values_hash" character varying(64), "diff_hash" character varying(64), "request_id" character varying(100), "response_status" integer, "response_time_ms" integer, "security_level" character varying(20) NOT NULL DEFAULT 'LOW', "requires_yemeni_audit" boolean NOT NULL DEFAULT false, "yemeni_audit_reference" character varying(100), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_at_nanos" integer NOT NULL, "log_date" date NOT NULL, "old_values" jsonb, "new_values" jsonb, CONSTRAINT "PK_1bb179d048bbc581caa3b013439" PRIMARY KEY ("id"))
query: CREATE INDEX "IDX_bd2726fd31b35443f2245b93ba" ON "audit_logs" ("user_id") 
query: CREATE INDEX "IDX_49feea30bc5cf8a8646c17592d" ON "audit_logs" ("session_id") 
query: CREATE TABLE "security_events" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "event_type" character varying(100) NOT NULL, "event_category" character varying NOT NULL, "event_subtype" character varying(100), "severity" character varying NOT NULL DEFAULT 'MEDIUM', "confidence_score" numeric(3,2) NOT NULL DEFAULT '1', "source_ip" inet, "source_country" character varying(2), "source_user_agent" text, "user_id" uuid, "session_id" uuid, "affected_resource" character varying(255), "affected_endpoint" character varying(255), "affected_entity_type" character varying(50), "affected_entity_id" uuid, "description" text, "raw_event" jsonb, "normalized_event" jsonb, "indicators_of_compromise" jsonb, "involves_yemeni_data" boolean NOT NULL DEFAULT false, "requires_yemeni_reporting" boolean NOT NULL DEFAULT false, "yemeni_report_submitted" boolean NOT NULL DEFAULT false, "action_taken" character varying(255), "automated_response" boolean NOT NULL DEFAULT false, "response_details" 
jsonb, "status" character varying NOT NULL DEFAULT 'OPEN', "resolved_at" TIMESTAMP WITH TIME ZONE, "resolved_by_user_id" uuid, "resolution_notes" text, "alert_sent" boolean NOT NULL DEFAULT false, "alert_sent_at" TIMESTAMP WITH TIME ZONE, "alert_channels" jsonb, "alert_recipients" jsonb, "userId" uuid, "resolvedByUserId" uuid, CONSTRAINT "PK_6fc100d6700780737348df0d3ae" PRIMARY KEY ("id"))
query: CREATE INDEX "IDX_d1891b273f5c77638d2149a9f0" ON "security_events" ("user_id") 
query: CREATE INDEX "IDX_5e5aad6ddbd71dfa0cc3f39ffd" ON "security_events" ("session_id")
query: CREATE INDEX "IDX_8b51056e444ea3dba9f4b7c8c0" ON "security_events" ("resolved_by_user_id") 
query: CREATE TABLE "anomaly_rules" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "rule_name" character varying(255) NOT NULL, "rule_name_arabic" character varying(255), "rule_description" text, "rule_description_arabic" text, "rule_type" character varying NOT NULL, "conditions" jsonb NOT NULL, "time_window" interval, "applies_to_yemeni_only" boolean NOT NULL DEFAULT false, "yemeni_governorates" jsonb, "yemeni_institution_types" jsonb, "actions" jsonb NOT NULL, "severity" character varying NOT NULL DEFAULT 'MEDIUM', "is_active" boolean NOT NULL DEFAULT true, "is_system_rule" boolean NOT NULL DEFAULT false, "trigger_count" integer NOT NULL DEFAULT '0', "last_triggered_at" TIMESTAMP WITH TIME ZONE, "false_positive_count" integer NOT NULL DEFAULT '0', "true_positive_count" integer NOT NULL DEFAULT '0', "yemeni_regulation_reference" character varying(100), "requires_yemeni_approval" boolean NOT NULL DEFAULT false, "yemeni_approved" boolean NOT NULL DEFAULT false, "created_by_user_id" uuid, "createdByUserId" uuid, CONSTRAINT "PK_5651684e520cd1822878cd06e3c" PRIMARY KEY ("id"))
query: CREATE INDEX "IDX_e9c00c58c84119b0534534745c" ON "anomaly_rules" ("created_by_user_id") 
query: CREATE TABLE "encryption_key_references" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "kms_key_id" character varying(255) NOT NULL, "key_alias" character varying(255) NOT NULL, "key_description" text, "key_spec" jsonb NOT NULL DEFAULT '{"algorithm":"AES-256-GCM","keySize":256,"origin":"KMS","yemeniApproved":true}', "key_state" character varying NOT NULL DEFAULT 'ACTIVE', "rotation_interval_days" integer NOT NULL DEFAULT '90', "activated_at" TIMESTAMP WITH TIME ZONE, "last_rotated_at" TIMESTAMP WITH TIME ZONE, "next_rotation_at" TIMESTAMP WITH TIME ZONE, "encrypted_tables" text, "last_used_at" TIMESTAMP WITH TIME ZONE, "yemeni_certificate_id" character varying(100), "certified_by" character varying(255), "certification_expiry" date, CONSTRAINT "UQ_e96985a7f6c090f85ba9fb8ab54" UNIQUE ("kms_key_id"), CONSTRAINT "PK_dd59aa4fc15c8b98f7411616f5e" PRIMARY KEY ("id"))
query: CREATE TABLE "configurations" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "category" character varying(100) NOT NULL DEFAULT 'system', "config_key" character varying(255) NOT NULL, "config_value" jsonb NOT NULL, "config_group" character varying(100) NOT NULL DEFAULT 'security', "description" text, "yemeni_regulation_reference" character varying(100), "requires_ministry_approval" boolean NOT NULL DEFAULT false, "access_level" character varying(50) NOT NULL DEFAULT 'system', "version" integer NOT NULL DEFAULT '1', "previous_value" jsonb, "change_justification" text, "changed_by" character 
varying(255), "effective_from" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "effective_until" TIMESTAMP WITH TIME ZONE, "is_active" boolean NOT NULL DEFAULT true, "yemeni_approved" boolean NOT NULL DEFAULT false, "environment" character varying(20) NOT NULL DEFAULT 'PRODUCTION', "data_type" character varying(20) NOT NULL DEFAULT 'STRING', "is_encrypted" boolean NOT NULL DEFAULT false, "is_sensitive" boolean NOT NULL DEFAULT false, "validation_rules" jsonb, "updated_by_user_id" uuid, "updatedByUserId" uuid, CONSTRAINT "UQ_6097f4eebe65f95387e87e525a8" UNIQUE ("config_key"), CONSTRAINT "PK_ef9fc29709cc5fc66610fc6a664" PRIMARY KEY ("id"))
query: CREATE TABLE "role_permissions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "role_id" uuid NOT NULL, "permission_id" uuid NOT NULL, "granted_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "granted_by_user_id" uuid, "grant_reason" text, "scope_type" character varying NOT NULL DEFAULT 'GLOBAL', "scope_id" uuid, "is_inherited" boolean NOT NULL DEFAULT false, "inherited_from_role_id" uuid, "expires_at" TIMESTAMP WITH TIME ZONE, "is_active" boolean NOT NULL DEFAULT true, "roleId" uuid, "permissionId" uuid, "grantedByUserId" uuid, CONSTRAINT "PK_64c787dc722a5e6856df47f45a1" PRIMARY KEY ("id", "role_id", "permission_id"))
query: CREATE INDEX "IDX_e86b010305562b7a9192efd0a3" ON "role_permissions" ("granted_by_user_id") 
query: CREATE INDEX "IDX_74b7928b4114a1bd3a93517ca4" ON "role_permissions" ("scope_id")
query: CREATE INDEX "IDX_6ccf1565139046ac7a205ecd28" ON "role_permissions" ("inherited_from_role_id")
query: CREATE TABLE "program_access" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "program_id" uuid NOT NULL, "user_id" uuid, "group_id" uuid, "institution_id" uuid, "access_type" character varying(50) NOT NULL, "requires_yemeni_approval" boolean NOT NULL DEFAULT false, "yemeni_approved" boolean NOT NULL DEFAULT false, "yemeni_approved_by" uuid, "yemeni_approved_at" TIMESTAMP WITH TIME ZONE, "granted_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "granted_by" uuid, "grant_reason" character varying(255), "expires_at" TIMESTAMP WITH TIME ZONE, "is_active" boolean NOT NULL DEFAULT true, "programId" uuid, "userId" uuid, "groupId" uuid, CONSTRAINT "PK_2b58667d454ce4c02191dc9774a" PRIMARY KEY ("id"))
query: CREATE INDEX "IDX_6bd8b24e2846611aed41401364" ON "program_access" ("yemeni_approved_by") 
query: CREATE INDEX "IDX_75f68d5cc96ae2b6078e27b6fb" ON "program_access" ("granted_by")
query: CREATE INDEX "IDX_47d4f76bc1dbb2667e8fe27dc1" ON "program_access" ("institution_id") 
query: CREATE INDEX "IDX_5a44b2e0094cd3563162e0363e" ON "program_access" ("group_id")
query: CREATE INDEX "IDX_6387f722b8aa72d2cbbd33a1d2" ON "program_access" ("user_id")
query: CREATE INDEX "IDX_734b2675a19b45931fc6605d4a" ON "program_access" ("program_id", "user_id", "group_id", "institution_id") 
query: CREATE TABLE "backup_schedules" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "schedule_name" character varying(255) NOT NULL, "description" text, "frequency" character varying NOT NULL, "cron_expression" character varying(100), "retention_days" integer NOT NULL DEFAULT '30', "max_backups" integer NOT NULL DEFAULT '100', "backup_type" character varying NOT NULL DEFAULT 'FULL', "tables_to_backup" jsonb, "exclude_tables" jsonb, "storage_provider" character varying(50) NOT NULL DEFAULT 'S3', "storage_path" text, "encryption_key_id" character varying(255), "store_in_yemen" boolean NOT NULL DEFAULT true, "yemeni_storage_provider" character varying(100), "is_active" boolean NOT NULL DEFAULT true, "last_run_status" character varying(20), "last_run_message" text, "last_run_at" TIMESTAMP WITH TIME ZONE, "next_run_at" TIMESTAMP WITH TIME ZONE, "created_by_user_id" uuid, "createdByUserId" uuid, CONSTRAINT "PK_14429218ef83c8eae127050e2fa" PRIMARY KEY ("id"))
query: CREATE INDEX "IDX_50cc49ceb8bf19a83882eaca5c" ON "backup_schedules" ("created_by_user_id") 
query: CREATE TABLE "backup_records" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "schedule_id" uuid, "backup_name" character varying(255) NOT NULL, "backup_type" character varying NOT NULL, "backup_size_bytes" bigint, "backup_file_path" text NOT NULL, "checksum_sha256" character varying(64), "checksum_md5" character varying(32), "is_verified" boolean NOT NULL DEFAULT false, "stored_in_yemen" boolean NOT NULL DEFAULT true, "yemeni_verified" boolean NOT NULL DEFAULT false, "status" character varying NOT NULL DEFAULT 'IN_PROGRESS', "started_at" TIMESTAMP WITH TIME ZONE NOT NULL, "completed_at" TIMESTAMP WITH TIME ZONE, "duration_seconds" integer, "restored_at" TIMESTAMP WITH TIME ZONE, "restored_by_user_id" uuid, "restore_notes" text, "scheduleId" uuid, "restoredByUserId" uuid, CONSTRAINT "PK_13c40e36547fe8bc4903891715b" PRIMARY KEY ("id"))
query: CREATE INDEX "IDX_041dca0b2d8a6c22af9bbbc13b" ON "backup_records" ("schedule_id") 
query: CREATE INDEX "IDX_19ba6d2d213e62f3f1af6057b4" ON "backup_records" ("restored_by_user_id") 
query: CREATE TABLE "schema_migrations" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT 
NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "migration_name" character varying(255) NOT NULL, "migration_hash" character varying(64) NOT NULL, "version" character varying(50) NOT NULL, "executed_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "execution_time_ms" integer, "executed_by_user_id" uuid, "status" character varying(20) NOT NULL DEFAULT 'SUCCESS', "error_message" text, "error_stack_trace" text, "rollback_sql" text, "rolled_back_at" TIMESTAMP WITH TIME ZONE, "rollback_reason" text, "rolled_back_by_user_id" uuid, "executedByUserId" uuid, "rolledBackByUserId" uuid, CONSTRAINT "UQ_6a0ebff487e885b9fe63cf43095" UNIQUE ("migration_name"), CONSTRAINT "PK_62441bec32630ced9e4cccae336" PRIMARY KEY ("id"))
query: CREATE INDEX "IDX_5b77d8d1b8cdf14315311af5e9" ON "schema_migrations" ("executed_by_user_id") 
query: CREATE INDEX "IDX_f690996a6fe7c3e033431ad7fd" ON "schema_migrations" ("rolled_back_by_user_id") 
query: CREATE TABLE "schema_versions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "version" character varying(50) NOT NULL, "description" text, "description_arabic" text, "release_date" date NOT NULL, "is_active" boolean NOT NULL DEFAULT true, "deprecated_at" TIMESTAMP WITH TIME ZONE, "deprecation_reason" text, CONSTRAINT "PK_858810917defe1116a1bb933559" PRIMARY KEY ("id", "version"))
query: CREATE TABLE "notification_templates" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "template_key" character varying(100) NOT NULL, "template_name" character varying(255) NOT NULL, "template_name_arabic" character varying(255), "description" text, "description_arabic" text, "subject_template" text, "subject_template_arabic" text, "body_template" text NOT NULL, "body_template_arabic" text, "body_html_template" text, "body_html_template_arabic" text, "channels" text NOT NULL, "category" character varying(50), "is_active" boolean NOT NULL DEFAULT true, "version" integer NOT NULL DEFAULT '1', 
CONSTRAINT "UQ_530d5c72332618be896f3b35086" UNIQUE ("template_key"), CONSTRAINT "PK_76f0fc48b8d057d2ae7f3a2848a" PRIMARY KEY ("id"))
query: CREATE TABLE "notification_messages" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE 
NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "user_id" uuid, "channel" character varying NOT NULL, "recipient" character varying(255), "subject" character varying(255), "content" text, "html_content" text, "data" jsonb, "metadata" jsonb, "status" character varying(20) NOT NULL DEFAULT 'PENDING', "provider_message_id" character varying(255), "sent_at" TIMESTAMP WITH TIME ZONE, "delivered_at" TIMESTAMP WITH TIME ZONE, "opened_at" TIMESTAMP WITH TIME ZONE, "error" text, "retry_count" integer NOT NULL DEFAULT '0', "userId" uuid, CONSTRAINT "PK_025a03ac35a495f0a6d8730350d" PRIMARY KEY ("id"))
query: CREATE INDEX "IDX_d7a097945f58a2662246e78847" ON "notification_messages" ("user_id") 
query: CREATE TABLE "notifications" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "user_id" uuid NOT NULL, "template_key" character varying(100) NOT NULL, "title" character varying(500) NOT NULL, "title_arabic" character varying(500), "message" text NOT NULL, "message_arabic" text, "message_html" text, "message_html_arabic" text, "data" jsonb, "channels_sent" jsonb NOT NULL DEFAULT '[]', "channel_status" jsonb NOT NULL DEFAULT '{}', "is_read" boolean NOT NULL DEFAULT false, "is_archived" boolean NOT NULL DEFAULT false, "is_actionable" boolean NOT NULL DEFAULT false, "action_url" character varying(500), "action_label" character varying(100), "action_label_arabic" character varying(100), "priority" character varying(20) NOT NULL DEFAULT 'NORMAL', "sent_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "delivered_at" TIMESTAMP WITH TIME ZONE, "read_at" TIMESTAMP WITH TIME ZONE, "requires_yemeni_approval" boolean NOT NULL DEFAULT false, "yemeni_approved" boolean NOT NULL DEFAULT false, "expires_at" TIMESTAMP WITH TIME ZONE, "userId" uuid, CONSTRAINT "PK_6a72c3c0f683f6462415e653c3a" PRIMARY KEY ("id"))
query: CREATE INDEX "IDX_9a8a82462cab47c73d25f49261" ON "notifications" ("user_id") 
query: CREATE TABLE "files" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "file_name" character varying(500) NOT NULL, "original_name" character varying(500) NOT NULL, "mime_type" character varying(100) NOT NULL, "file_size" bigint NOT NULL, "category" character varying NOT NULL, "scan_status" character varying NOT NULL DEFAULT 'PENDING', "scan_error" character varying(255), "scan_completed_at" TIMESTAMP WITH TIME ZONE, "storage_provider" character varying(50) NOT NULL, "storage_key" character varying(500) NOT NULL, "bucket" character varying(255), "region" character varying(50), "uploaded_by" uuid NOT NULL, "entity_type" character varying(50), "related_entity_id" uuid, "description" text, "is_deleted" boolean NOT NULL DEFAULT false, "uploadedBy" uuid, CONSTRAINT "PK_6c16b9093a142e0e7613b04a3d9" PRIMARY KEY ("id"))
query: CREATE INDEX "IDX_63c92c51cd7fd95c2d79d709b6" ON "files" ("uploaded_by") 
query: CREATE TABLE "jobs" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT 
now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "job_type" character varying NOT NULL, "status" character varying NOT NULL DEFAULT 'PENDING', "payload" jsonb NOT NULL, "result" jsonb, "error" text, "priority" integer NOT NULL DEFAULT '0', "scheduled_at" TIMESTAMP WITH TIME ZONE, "started_at" TIMESTAMP WITH TIME ZONE, "completed_at" TIMESTAMP WITH TIME ZONE, "failed_at" TIMESTAMP WITH TIME ZONE, "cancelled_at" TIMESTAMP WITH TIME ZONE, "retry_count" integer NOT NULL DEFAULT '0', "max_retries" integer NOT NULL DEFAULT '3', "created_by_user_id" uuid, "createdByUserId" uuid, 
CONSTRAINT "PK_cf0a6c42b72fcc7f7c237def345" PRIMARY KEY ("id"))
query: CREATE INDEX "IDX_58d2ee149efd814cc49eb88209" ON "jobs" ("created_by_user_id") 
query: CREATE INDEX "IDX_a529287cbc859ec16dd0f7bfbd" ON "jobs" ("status", "scheduled_at", "priority")
query: CREATE INDEX "IDX_e84ed0e4b6ba083d09f5bc2ecf" ON "jobs" ("job_type", "status") 
query: CREATE TABLE "support_tickets" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "ticket_number" character varying(20) NOT NULL, "subject" character varying(200) NOT NULL, "category" character varying NOT NULL, "priority" character varying NOT NULL DEFAULT 'MEDIUM', "status" character varying NOT NULL DEFAULT 'OPEN', "created_by_user_id" uuid NOT NULL, "assigned_to_user_id" uuid, "resolved_at" TIMESTAMP WITH TIME ZONE, "closed_at" TIMESTAMP WITH TIME ZONE, "message_count" integer NOT NULL DEFAULT '0', "last_message_at" TIMESTAMP WITH TIME ZONE, "internal_notes" jsonb, "createdByUserId" uuid, "assignedToUserId" uuid, CONSTRAINT "UQ_27bc711a89a033d5318df5e0201" UNIQUE ("ticket_number"), CONSTRAINT "PK_942e8d8f5df86100471d2324643" PRIMARY KEY ("id"))
query: CREATE INDEX "IDX_e2330acd76b2aff7436418dfa1" ON "support_tickets" ("created_by_user_id") 
query: CREATE INDEX "IDX_04574eaf14f1ffa833597a1e0c" ON "support_tickets" ("assigned_to_user_id") 
query: CREATE TABLE "ticket_messages" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "ticket_id" uuid NOT NULL, "user_id" uuid NOT NULL, "content" text NOT NULL, "attachments" jsonb, "is_internal" boolean NOT NULL DEFAULT false, "ticketId" uuid, "userId" uuid, CONSTRAINT "PK_37beb692dedf7eccb4e519ccec1" PRIMARY KEY ("id"))
query: CREATE INDEX "IDX_75b3a5f421dbf7b73778da519c" ON "ticket_messages" ("ticket_id") 
query: CREATE INDEX "IDX_1855fc5d18f5a461465929dab4" ON "ticket_messages" ("user_id") 
query: CREATE TABLE "faq" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "question" character varying(500) NOT NULL, "question_arabic" character varying(500), "answer" text NOT NULL, "answer_arabic" text, "category" character varying(50), "order" integer NOT NULL DEFAULT '0', CONSTRAINT "PK_d6f5a52b1a96dd8d0591f9fbc47" PRIMARY KEY ("id"))
query: CREATE TABLE "feedback" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "user_id" uuid, "type" character varying(50) NOT NULL, "message" text NOT NULL, "rating" integer, "userId" uuid, CONSTRAINT "PK_8389f9e087a57689cd5be8b2b13" PRIMARY KEY ("id"))
query: CREATE INDEX "IDX_121c67d42dd543cca0809f5990" ON "feedback" ("user_id") 
query: CREATE TABLE "conversations" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "participant1_id" uuid NOT NULL, "participant2_id" uuid NOT NULL, "last_message_at" TIMESTAMP WITH TIME ZONE, "participant1Id" uuid, "participant2Id" uuid, CONSTRAINT "PK_ee34f4f7ced4ec8681f26bf04ef" PRIMARY KEY ("id"))
query: CREATE TABLE "messages" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "conversation_id" uuid NOT NULL, "sender_id" uuid NOT NULL, "type" character varying NOT NULL DEFAULT 'TEXT', "content" text NOT NULL, "attachment_id" uuid, "read_at" TIMESTAMP WITH TIME ZONE, "conversationId" uuid, "senderId" uuid, "attachmentId" uuid, CONSTRAINT "PK_18325f38ae6de43878487eff986" PRIMARY KEY ("id"))
query: CREATE INDEX "IDX_3bc55a7c3f9ed54b520bb5cfe2" ON "messages" ("conversation_id") 
query: CREATE INDEX "IDX_22133395bd13b970ccd0c34ab2" ON "messages" ("sender_id") 
query: CREATE TABLE "webhooks" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "institution_id" uuid NOT NULL, "created_by_user_id" uuid, "url" character varying(500) NOT NULL, "description" character varying(255), "events" jsonb NOT NULL DEFAULT '[]', "secret" character varying(255), "is_active" boolean NOT NULL DEFAULT true, "headers" jsonb, "failure_count" integer NOT NULL DEFAULT '0', "last_triggered_at" TIMESTAMP WITH TIME ZONE, "last_success_at" TIMESTAMP WITH TIME ZONE, "last_failure_at" TIMESTAMP WITH TIME ZONE, "institutionId" uuid, "createdByUserId" uuid, CONSTRAINT "PK_9e8795cfc899ab7bdaa831e8527" PRIMARY KEY ("id"))
query: CREATE INDEX "IDX_143330e3e48072bd0b06558bb6" ON "webhooks" ("institution_id") 
query: CREATE INDEX "IDX_c44adfc2b48dedfe23d807b77e" ON "webhooks" ("created_by_user_id") 
query: CREATE TABLE "webhook_deliveries" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "webhook_id" uuid NOT NULL, "event" character varying(100) NOT NULL, "payload" jsonb NOT NULL, "response_status" integer, "response_body" text, "success" boolean NOT NULL DEFAULT false, "attempt" integer NOT NULL DEFAULT '1', "duration_ms" integer NOT NULL, "webhookId" uuid, CONSTRAINT "PK_535dd409947fb6d8fc6dfc0112a" PRIMARY KEY ("id"))
query: CREATE INDEX "IDX_a0286aeb96db651efd1ae2966f" ON "webhook_deliveries" ("webhook_id") 
query: CREATE TABLE "api_keys" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "institution_id" uuid NOT NULL, "created_by_user_id" uuid, "name" character varying(255) NOT NULL, "prefix" character varying(8) NOT NULL, "key_hash" character varying(255) NOT NULL, "expires_at" TIMESTAMP WITH TIME ZONE, "last_used_at" TIMESTAMP WITH TIME ZONE, "permissions" jsonb, "is_active" boolean NOT NULL DEFAULT true, "institutionId" uuid, "createdByUserId" uuid, CONSTRAINT "PK_5c8a79801b44bd27b79228e1dad" PRIMARY KEY ("id"))
query: CREATE UNIQUE INDEX "IDX_6f6105c8efe05b310d046cbdb3" ON "api_keys" ("prefix") 
query: CREATE INDEX "IDX_522917da2d9d41d41f7a4e367f" ON "api_keys" ("created_by_user_id")
query: CREATE INDEX "IDX_2114c149c920b16158684dd456" ON "api_keys" ("institution_id") 
query: CREATE TABLE "oauth_clients" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "institution_id" uuid NOT NULL, "created_by_user_id" uuid, "client_id" character varying(100) NOT NULL, "client_secret" character varying(255) NOT NULL, "name" character varying(255) NOT NULL, "redirect_uris" text NOT NULL, "allowed_grants" text NOT NULL, "logo_url" character varying(500), "description" text, "is_active" boolean NOT NULL DEFAULT true, "institutionId" uuid, "createdByUserId" uuid, CONSTRAINT "UQ_c5c4af500cc8bfc05500fff7f90" UNIQUE ("client_id"), CONSTRAINT "PK_c4759172d3431bae6f04e678e0d" PRIMARY KEY ("id"))
query: CREATE INDEX "IDX_5b886f79fc4f0ed7c8a41b0380" ON "oauth_clients" ("institution_id") 
query: CREATE INDEX "IDX_94c0523414fb2dfb9f41f52118" ON "oauth_clients" ("created_by_user_id")
query: CREATE TABLE "badge_definitions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT 
NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "code" character varying(50) NOT NULL, "name" character varying(255) NOT NULL, "name_arabic" character varying(255), "description" text NOT NULL, "description_arabic" text, "image_url" character varying(500) NOT NULL, "category" character varying(50) NOT NULL, "tier" character varying(20), "criteria" jsonb, "points" integer NOT NULL DEFAULT '0', "is_active" boolean NOT NULL DEFAULT true, CONSTRAINT "UQ_b113e2f3ca39354e79708fb0f33" UNIQUE ("code"), CONSTRAINT "PK_44321c4b38a71ed1409a1a2e4d1" PRIMARY KEY ("id"))  
query: CREATE TABLE "user_badges" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "user_id" uuid NOT NULL, "badge_id" uuid NOT NULL, "context" jsonb, "is_featured" boolean NOT NULL DEFAULT false, "earned_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "userId" uuid, "badgeId" uuid, CONSTRAINT "UQ_201b6e34825dc5bd06181320bde" UNIQUE ("user_id", "badge_id"), CONSTRAINT "PK_0ca139216824d745a930065706a" PRIMARY KEY ("id"))
query: CREATE TABLE "reputation_history" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "user_id" uuid NOT NULL, "change" integer NOT NULL DEFAULT '0', "new_score" integer NOT NULL DEFAULT '0', "reason" character varying(255), "metadata" jsonb, "userId" uuid, CONSTRAINT "PK_3b60d03281dadc4e994f13ca21b" PRIMARY KEY ("id"))
query: CREATE INDEX "IDX_e2728b7fce488cd2f6342fe79f" ON "reputation_history" ("user_id") 
query: CREATE TABLE "user_streaks" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL 
DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "user_id" uuid NOT NULL, "current_submission_streak" integer NOT NULL DEFAULT '0', "longest_submission_streak" integer NOT NULL DEFAULT '0', "last_submission_date" TIMESTAMP WITH TIME ZONE, "current_comment_streak" integer NOT NULL DEFAULT '0', "longest_comment_streak" integer NOT NULL DEFAULT '0', "last_comment_date" TIMESTAMP 
WITH TIME ZONE, "userId" uuid, CONSTRAINT "UQ_91fc9bfd912d8ce3ae4be2ea193" UNIQUE ("user_id"), CONSTRAINT "REL_819ed481f2cf8f6fee307a1492" UNIQUE ("userId"), CONSTRAINT "PK_a6d61a62372a94e55ca04ab8373" PRIMARY KEY ("id"))
query: CREATE TABLE "level_configs" ("level" integer NOT NULL, "required_xp" integer NOT NULL DEFAULT '0', "title" character varying(100), "title_arabic" character varying(100), CONSTRAINT "PK_8335ace60160a581feb2e1065ff" PRIMARY KEY ("level"))
query: CREATE TABLE "national_id_verifications" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "user_id" uuid NOT NULL, "id_type" character varying NOT NULL DEFAULT 'YEMENI_NATIONAL_ID', "id_number" bytea NOT NULL, "id_number_hash" character varying(64), "full_name" character varying(255), "date_of_birth" date, "gender" character varying(10), "place_of_birth" character varying(255), "status" character varying NOT NULL DEFAULT 'PENDING', "documents" jsonb, "notes" text, "verified_by_user_id" uuid, "verified_at" TIMESTAMP WITH TIME ZONE, "userId" uuid, "verifiedByUserId" uuid, CONSTRAINT "PK_a976a6e5d928098498b6051a81a" PRIMARY KEY ("id"))
query: CREATE INDEX "IDX_b651bcf57958eeb8c33886afa0" ON "national_id_verifications" ("user_id") 
query: CREATE INDEX "IDX_bb673c89e2d14e37cecc224178" ON "national_id_verifications" ("verified_by_user_id")
query: CREATE TABLE "phone_verifications" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "user_id" uuid NOT NULL, "phone_number_hash" character varying(255) NOT NULL, "code" bytea, "code_hash" character varying(64) NOT NULL, "expires_at" TIMESTAMP WITH TIME ZONE NOT NULL, "attempts" integer NOT NULL DEFAULT '0', "used" boolean NOT NULL DEFAULT false, "userId" uuid, CONSTRAINT "PK_11ef2c1c5ed828b9636472db666" 
PRIMARY KEY ("id"))
query: CREATE INDEX "IDX_8d744bf96d403798ca0fca1b20" ON "phone_verifications" ("user_id") 
query: CREATE TABLE "password_reset_tokens" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" character varying NOT NULL, "token_hash" character varying NOT NULL, "lookup_key" character varying NOT NULL, "expires_at" TIMESTAMP NOT NULL, "used" boolean NOT NULL DEFAULT false, CONSTRAINT "UQ_cc4228c27890c0cbad2a11104b5" UNIQUE ("lookup_key"), CONSTRAINT "PK_d16bebd73e844c48bca50ff8d3d" PRIMARY KEY ("id"))
query: CREATE TABLE "user_tokens" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "user_id" uuid NOT NULL, "type" character varying NOT NULL, "token_hash" character varying(64) NOT NULL, "expires_at" TIMESTAMP WITH TIME ZONE NOT NULL, "used" boolean NOT NULL DEFAULT false, "used_at" TIMESTAMP WITH TIME ZONE, "userId" uuid, CONSTRAINT "PK_63764db9d9aaa4af33e07b2f4bf" PRIMARY KEY ("id"))
query: CREATE INDEX "IDX_50218f795cc3de6725115f8bf3" ON "user_tokens" ("expires_at") 
query: CREATE INDEX "IDX_d02b7a4d2582540c8ad134c2db" ON "user_tokens" ("user_id", "type")
query: CREATE INDEX "IDX_ebdd918653813b59cdd5d379b5" ON "user_tokens" ("token_hash")
query: ALTER TABLE "session_activities" ADD CONSTRAINT "FK_c9e6e71a8a22f7debec6c23a35f" FOREIGN KEY ("sessionId") REFERENCES "user_sessions"("id") ON DELETE CASCADE ON UPDATE NO ACTION
query: ALTER TABLE "user_sessions" ADD CONSTRAINT "FK_83556eec53a2f793d11f76d673e" FOREIGN KEY ("parent_session_id") REFERENCES "user_sessions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "user_sessions" ADD CONSTRAINT "FK_55fa4db8406ed66bc7044328427" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION
query: ALTER TABLE "user_roles" ADD CONSTRAINT "FK_472b25323af01488f1f66a06b67" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "user_roles" ADD CONSTRAINT "FK_86033897c009fcca8b6505d6be2" FOREIGN KEY ("roleId") REFERENCES "system_roles"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "user_roles" ADD CONSTRAINT "FK_d8ea3c1a7cb171b8d4d15eef8f8" FOREIGN KEY ("assignedByUserId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "user_roles" ADD CONSTRAINT "FK_3e921a20cd9e2ac622d36bf10dd" FOREIGN KEY ("approvedByUserId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "user_roles" ADD CONSTRAINT "FK_63501235b9d5e005468f410c4eb" FOREIGN KEY ("yemeniApprovedByUserId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "user_permissions" ADD CONSTRAINT "FK_f05ccc7935f14874d7f89ba030f" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "user_permissions" ADD CONSTRAINT "FK_cf38f85e52ee274ba9a01901ed2" FOREIGN KEY ("permissionId") REFERENCES "permissions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION       
query: ALTER TABLE "user_permissions" ADD CONSTRAINT "FK_51be0acc1ab9dbf2fb0fe094426" FOREIGN KEY ("grantedByUserId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "institutions" ADD CONSTRAINT "FK_d4c6c3a3a5aa02939d9e3cc6bd6" FOREIGN KEY ("verifiedByUserId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "institutions" ADD CONSTRAINT "FK_30d63de17a11f2e84a4b7df4379" FOREIGN KEY ("createdByUserId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "institutions" ADD CONSTRAINT "FK_5837002c8f4a749267083b6bd5e" FOREIGN KEY ("lastModifiedByUserId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "institutions" ADD CONSTRAINT "FK_d9c7506acfb648ca858c0f4f62f" FOREIGN KEY ("yemeniBankCode") REFERENCES "yemeni_banks"("bank_code") ON DELETE NO ACTION ON UPDATE NO ACTION 
query: ALTER TABLE "institution_members" ADD CONSTRAINT "FK_be396ebfeec48ac2057f0b926ec" FOREIGN KEY ("institutionId") REFERENCES "institutions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "institution_members" ADD CONSTRAINT "FK_03e50c4834aab628343dd178a68" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "institution_members" ADD CONSTRAINT "FK_046fec8a1bc79133c4b356bc2cf" FOREIGN KEY ("invitedByUserId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION       
query: ALTER TABLE "institution_members" ADD CONSTRAINT "FK_26a4b66a3b5a69a205e54bad9fa" FOREIGN KEY ("yemeniApprovedByUserId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTIONquery: ALTER TABLE "bounty_programs" ADD CONSTRAINT "FK_22f8aa83c6955c7ba11d2335bb7" FOREIGN KEY ("institutionId") REFERENCES "institutions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "bounty_programs" ADD CONSTRAINT "FK_40de0b4650a398d783fd13ba879" FOREIGN KEY ("createdByUserId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "bounty_programs" ADD CONSTRAINT "FK_751a78d49fc136aeeb79c39aef4" FOREIGN KEY ("lastModifiedByUserId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION      
query: ALTER TABLE "vulnerability_reports" ADD CONSTRAINT "FK_7f0b0470e60c6d67e256407ffe2" FOREIGN KEY ("reporterId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "vulnerability_reports" ADD CONSTRAINT "FK_7b02dffa2e7dc509f46e6f411c9" FOREIGN KEY ("institutionId") REFERENCES "institutions"("id") ON DELETE NO ACTION ON UPDATE NO ACTIONquery: ALTER TABLE "vulnerability_reports" ADD CONSTRAINT "FK_5236d52be825c4dc2a86a526ae1" FOREIGN KEY ("programId") REFERENCES "bounty_programs"("id") ON DELETE NO ACTION ON UPDATE NO ACTION 
query: ALTER TABLE "vulnerability_reports" ADD CONSTRAINT "FK_4aff778944eed5f0c2b8b927dfe" FOREIGN KEY ("assignedToUserId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION    
query: ALTER TABLE "vulnerability_reports" ADD CONSTRAINT "FK_c55692d15f9e1dd189a5fe1969c" FOREIGN KEY ("triagedByUserId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "vulnerability_reports" ADD CONSTRAINT "FK_43836581fa57acdac5be255411b" FOREIGN KEY ("yemeniApprovedByUserId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "vulnerability_reports" ADD CONSTRAINT "FK_ea621337c82ff002fee14e1e4cf" FOREIGN KEY ("validatedByUserId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION   
query: ALTER TABLE "vulnerability_reports" ADD CONSTRAINT "FK_f8c2d820165375c8833045e6dd0" FOREIGN KEY ("lastModifiedByUserId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTIONquery: ALTER TABLE "vulnerability_reports" ADD CONSTRAINT "FK_e7c55f7c02a0bb3cdfbcb9f3372" FOREIGN KEY ("duplicateOfReportId") REFERENCES "vulnerability_reports"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "user_webauthn_credentials" ADD CONSTRAINT "FK_24485c43c014becbce54cfd6694" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION
query: ALTER TABLE "users" ADD CONSTRAINT "FK_8d5af7d06b272344e5143ff1659" FOREIGN KEY ("yemeniVerifiedBy") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "users" ADD CONSTRAINT "FK_1cca697c378ba7661c5e79dc225" FOREIGN KEY ("invitedByUserId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "user_notification_settings" ADD CONSTRAINT "FK_984f3e1d8fe9c03831b20b8d7a4" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "groups" ADD CONSTRAINT "FK_fe09aebcabb625633e660465cc4" FOREIGN KEY ("institutionId") REFERENCES "institutions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "report_comments" ADD CONSTRAINT "FK_42930c1d689f9a345cfa42c195a" FOREIGN KEY ("reportId") REFERENCES "vulnerability_reports"("id") ON DELETE CASCADE ON UPDATE NO ACTION
query: ALTER TABLE "report_comments" ADD CONSTRAINT "FK_a4d36217b64bfd17b327325230b" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "report_comments" ADD CONSTRAINT "FK_db411c2c447c7d6cb90e81ca5fa" FOREIGN KEY ("parentCommentId") REFERENCES "report_comments"("id") ON DELETE CASCADE ON UPDATE NO ACTION
query: ALTER TABLE "report_comments" ADD CONSTRAINT "FK_97791a3cc7396beaf9b1b4ef579" FOREIGN KEY ("moderatedByUserId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "report_collaborations" ADD CONSTRAINT "FK_845b2acfd7261e2771af0ce9a54" FOREIGN KEY ("reportId") REFERENCES "vulnerability_reports"("id") ON DELETE CASCADE ON UPDATE NO ACTION
query: ALTER TABLE "report_collaborations" ADD CONSTRAINT "FK_ee7caaf67763f7a13e6b9848f99" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION
query: ALTER TABLE "report_collaborations" ADD CONSTRAINT "FK_2087c273b178f5c2be3affe9173" FOREIGN KEY ("invitedByUserId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "bounties" ADD CONSTRAINT "FK_7def86dbb19281b713094ad7abc" FOREIGN KEY ("reportId") REFERENCES "vulnerability_reports"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "bounties" ADD CONSTRAINT "FK_5fc49515f0a5d267a66e3b88bb4" FOREIGN KEY ("approvedByUserId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "bounties" ADD CONSTRAINT "FK_002c99e196bc08afa2f0e346e73" FOREIGN KEY ("yemeniComplianceOfficerId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION        
query: ALTER TABLE "bounties" ADD CONSTRAINT "FK_f4d0f3e7265729ffcaf3c42a936" FOREIGN KEY ("paidByUserId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "bounties" ADD CONSTRAINT "FK_4967a4d2ec951e374db724f7598" FOREIGN KEY ("rejectedByUserId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "yemeni_regulatory_reports" ADD CONSTRAINT "FK_9046a0dec4f9bcc3486c12905cd" FOREIGN KEY ("generatedByUserId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "yemeni_regulatory_reports" ADD CONSTRAINT "FK_3da59e5c89ec99949b241738c43" FOREIGN KEY ("reviewedByUserId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTIONquery: ALTER TABLE "yemeni_regulatory_reports" ADD CONSTRAINT "FK_1fd392ecc95cd4f06a335072971" FOREIGN KEY ("submittedByUserId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "yemeni_regulatory_reports" ADD CONSTRAINT "FK_c2dba170b27a0b5819e4015ed2a" FOREIGN KEY ("originalReportId") REFERENCES "yemeni_regulatory_reports"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "payment_methods" ADD CONSTRAINT "FK_580f1dbf7bceb9c2cde8baf7ff4" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION
query: ALTER TABLE "payment_transactions" ADD CONSTRAINT "FK_60b852936ca1e980cce98d977a2" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "payment_transactions" ADD CONSTRAINT "FK_ac7733171af87dcca9cd06f3ad4" FOREIGN KEY ("bountyId") REFERENCES "bounties"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "payment_transactions" ADD CONSTRAINT "FK_b652d7cefa2ff274435272c2421" FOREIGN KEY ("institutionId") REFERENCES "institutions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION 
query: ALTER TABLE "yemeni_academic_verification" ADD CONSTRAINT "FK_53fa32480ef568125380694fcb1" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION
query: ALTER TABLE "yemeni_academic_verification" ADD CONSTRAINT "FK_ce465c7f000981a8d6d7c1964ef" FOREIGN KEY ("universityId") REFERENCES "yemeni_universities"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "yemeni_academic_verification" ADD CONSTRAINT "FK_01c08a769bd3845bb7b4d4be9aa" FOREIGN KEY ("verifiedByUserId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "yemeni_banking_compliance" ADD CONSTRAINT "FK_3dfc15aaef7836ab71d6ea71be5" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION
query: ALTER TABLE "yemeni_banking_compliance" ADD CONSTRAINT "FK_eaea4cd93dd923176d1c22da157" FOREIGN KEY ("bankCode") REFERENCES "yemeni_banks"("bank_code") ON DELETE NO ACTION ON UPDATE NO 
ACTION
query: ALTER TABLE "yemeni_banking_compliance" ADD CONSTRAINT "FK_f190f957089eb91393223edfa2c" FOREIGN KEY ("complianceOfficerId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "compliance_records" ADD CONSTRAINT "FK_44d1e5fb8837e4f8b5c0fdad21e" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "compliance_records" ADD CONSTRAINT "FK_a159123550a2df5ab19898fd68a" FOREIGN KEY ("institutionId") REFERENCES "institutions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION   
query: ALTER TABLE "compliance_records" ADD CONSTRAINT "FK_fa5f689dba79f58c3da937c80e5" FOREIGN KEY ("assignedToUserId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION       
query: ALTER TABLE "compliance_records" ADD CONSTRAINT "FK_d1191b2daf84b9931ff8998bf06" FOREIGN KEY ("completedByUserId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION      
query: ALTER TABLE "compliance_records" ADD CONSTRAINT "FK_ff03ab1efd3227a26e1275a90a3" FOREIGN KEY ("yemeniComplianceOfficerId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "compliance_records" ADD CONSTRAINT "FK_5537f61e99499b70f9adc9a8384" FOREIGN KEY ("createdByUserId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION        
query: ALTER TABLE "data_retention_policies" ADD CONSTRAINT "FK_70e588183083578fec55f6a535b" FOREIGN KEY ("createdByUserId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "sanctions_screenings" ADD CONSTRAINT "FK_284a6ff9a85027156689dd821d2" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "sanctions_screenings" ADD CONSTRAINT "FK_e10aa84d167d3f690f3a76c894e" FOREIGN KEY ("institutionId") REFERENCES "institutions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION 
query: ALTER TABLE "sanctions_screenings" ADD CONSTRAINT "FK_9179b766c0c0149d687ee985a0f" FOREIGN KEY ("overriddenByUserId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "security_events" ADD CONSTRAINT "FK_31ea8d94d66808cbcfb68029965" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "security_events" ADD CONSTRAINT "FK_932e9a470520a6d66e17afd2310" FOREIGN KEY ("resolvedByUserId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "anomaly_rules" ADD CONSTRAINT "FK_cbd50a4cc9a0c293a1c8f465849" FOREIGN KEY ("createdByUserId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "configurations" ADD CONSTRAINT "FK_fac6e4f008e862bf20a39da321c" FOREIGN KEY ("updatedByUserId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "role_permissions" ADD CONSTRAINT "FK_b4599f8b8f548d35850afa2d12c" FOREIGN KEY ("roleId") REFERENCES "system_roles"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "role_permissions" ADD CONSTRAINT "FK_06792d0c62ce6b0203c03643cdd" FOREIGN KEY ("permissionId") REFERENCES "permissions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION       
query: ALTER TABLE "role_permissions" ADD CONSTRAINT "FK_e0266922e4dda914ffaca873194" FOREIGN KEY ("grantedByUserId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "program_access" ADD CONSTRAINT "FK_9ca77b65b5e8065aabee63b3641" FOREIGN KEY ("programId") REFERENCES "bounty_programs"("id") ON DELETE CASCADE ON UPDATE NO ACTION
query: ALTER TABLE "program_access" ADD CONSTRAINT "FK_425949b9e6aad7bef663d0565ec" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "program_access" ADD CONSTRAINT "FK_15082688313dcb63288ff9241c2" FOREIGN KEY ("groupId") REFERENCES "groups"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "backup_schedules" ADD CONSTRAINT "FK_997448b8aad5c878cd82b68e05c" FOREIGN KEY ("createdByUserId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "backup_records" ADD CONSTRAINT "FK_bc51b6522540fcaed69b307e542" FOREIGN KEY ("scheduleId") REFERENCES "backup_schedules"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "backup_records" ADD CONSTRAINT "FK_216389b074de0a8979df662ce2d" FOREIGN KEY ("restoredByUserId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "schema_migrations" ADD CONSTRAINT "FK_6de2fed51276553c33a07f7ce77" FOREIGN KEY ("executedByUserId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION        
query: ALTER TABLE "schema_migrations" ADD CONSTRAINT "FK_a316ede92eed7974cd4a00dd93e" FOREIGN KEY ("rolledBackByUserId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION      
query: ALTER TABLE "notification_messages" ADD CONSTRAINT "FK_59c432298c0ae861934d8beef47" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "notifications" ADD CONSTRAINT "FK_692a909ee0fa9383e7859f9b406" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "files" ADD CONSTRAINT "FK_a443b3a690edf7e690e3dace8d9" FOREIGN KEY ("uploadedBy") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "jobs" ADD CONSTRAINT "FK_ddaf4636da23c02caf299852cb3" FOREIGN KEY ("createdByUserId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "support_tickets" ADD CONSTRAINT "FK_4088f5501c5ae5fc19c7a8b601f" FOREIGN KEY ("createdByUserId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "support_tickets" ADD CONSTRAINT "FK_57bfc5bfe233847c204e44567e5" FOREIGN KEY ("assignedToUserId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "ticket_messages" ADD CONSTRAINT "FK_b01e2a35417efbe04c10828266f" FOREIGN KEY ("ticketId") REFERENCES "support_tickets"("id") ON DELETE CASCADE ON UPDATE NO ACTION
query: ALTER TABLE "ticket_messages" ADD CONSTRAINT "FK_7df973b4acea17ddd4bbb3c6392" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "feedback" ADD CONSTRAINT "FK_4a39e6ac0cecdf18307a365cf3c" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "conversations" ADD CONSTRAINT "FK_920822df89de614a7d3c239b259" FOREIGN KEY ("participant1Id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "conversations" ADD CONSTRAINT "FK_faf08edf3ad07ff4a95e62b9969" FOREIGN KEY ("participant2Id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "messages" ADD CONSTRAINT "FK_e5663ce0c730b2de83445e2fd19" FOREIGN KEY ("conversationId") REFERENCES "conversations"("id") ON DELETE CASCADE ON UPDATE NO ACTION
query: ALTER TABLE "messages" ADD CONSTRAINT "FK_2db9cf2b3ca111742793f6c37ce" FOREIGN KEY ("senderId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "messages" ADD CONSTRAINT "FK_a736df8790a3a7e283e0d4153ea" FOREIGN KEY ("attachmentId") REFERENCES "files"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "webhooks" ADD CONSTRAINT "FK_05527c2fb002ed30149d0d9fdd7" FOREIGN KEY ("institutionId") REFERENCES "institutions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "webhooks" ADD CONSTRAINT "FK_893151a34cb438710c16b6f9c5a" FOREIGN KEY ("createdByUserId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "webhook_deliveries" ADD CONSTRAINT "FK_ab7a4dca7a25e29b745e2e1b601" FOREIGN KEY ("webhookId") REFERENCES "webhooks"("id") ON DELETE CASCADE ON UPDATE NO ACTION
query: ALTER TABLE "api_keys" ADD CONSTRAINT "FK_3ed3bba41529aaab355c8badfd5" FOREIGN KEY ("institutionId") REFERENCES "institutions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "api_keys" ADD CONSTRAINT "FK_337ef6f307266e6ca08f5813dfd" FOREIGN KEY ("createdByUserId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "oauth_clients" ADD CONSTRAINT "FK_9045fc8ce38f8d908422bc35910" FOREIGN KEY ("institutionId") REFERENCES "institutions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "oauth_clients" ADD CONSTRAINT "FK_af3ed28bcb478ad9d601bbd76da" FOREIGN KEY ("createdByUserId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
query: ALTER TABLE "user_badges" ADD CONSTRAINT "FK_7043fd1cb64ec3f5ebdb878966c" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION
query: ALTER TABLE "user_badges" ADD CONSTRAINT "FK_bd34ef334baea6f589a53438a1e" FOREIGN KEY ("badgeId") REFERENCES "badge_definitions"("id") ON DELETE CASCADE ON UPDATE NO ACTION
query: ALTER TABLE "reputation_history" ADD CONSTRAINT "FK_523bc2b0e7f22ce3212bbcabe28" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION
query: ALTER TABLE "user_streaks" ADD CONSTRAINT "FK_819ed481f2cf8f6fee307a1492b" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION
query: ALTER TABLE "national_id_verifications" ADD CONSTRAINT "FK_521aff31e8138529b845fb72b7d" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION
query: ALTER TABLE "national_id_verifications" ADD CONSTRAINT "FK_3fd6467cc21127fc0d391d9a3e3" FOREIGN KEY ("verifiedByUserId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTIONquery: ALTER TABLE "phone_verifications" ADD CONSTRAINT "FK_fa1c57ee80361406a174c1a530f" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION
query: ALTER TABLE "user_tokens" ADD CONSTRAINT "FK_92ce9a299624e4c4ffd99b645b6" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION
query: COMMIT
[Nest] 6668  - 03/11/2026, 12:08:55 AM     LOG [InstanceLoader] TypeOrmCoreModule dependencies initialized +2898ms
[Nest] 6668  - 03/11/2026, 12:08:55 AM     LOG [InstanceLoader] TypeOrmModule dependencies initialized +1ms
[Nest] 6668  - 03/11/2026, 12:08:55 AM     LOG [InstanceLoader] TypeOrmModule dependencies initialized +0ms
[Nest] 6668  - 03/11/2026, 12:08:55 AM     LOG [InstanceLoader] TypeOrmModule dependencies initialized +1ms
[Nest] 6668  - 03/11/2026, 12:08:55 AM     LOG [InstanceLoader] TypeOrmModule dependencies initialized +0ms
[Nest] 6668  - 03/11/2026, 12:08:55 AM     LOG [InstanceLoader] AppModule dependencies initialized +1ms
[Nest] 6668  - 03/11/2026, 12:08:55 AM     LOG [InstanceLoader] UserModule dependencies initialized +0ms
[Nest] 6668  - 03/11/2026, 12:08:55 AM     LOG [InstanceLoader] RbacModule dependencies initialized +1ms
[Nest] 6668  - 03/11/2026, 12:08:55 AM     LOG [InstanceLoader] AuthModule dependencies initialized +1ms
[Nest] 6668  - 03/11/2026, 12:08:55 AM    WARN [LegacyRouteConverter] Unsupported route path: "/api/*". In previous versions, the symbols ?, *, and + were used to denote optional or repeating 
path parameters. The latest version of "path-to-regexp" now requires the use of named parameters. For example, instead of using a route like /users/* to capture all routes starting with "/users", you should use /users/*path. For more details, refer to the migration guide. Attempting to auto-convert...
[Nest] 6668  - 03/11/2026, 12:08:55 AM    WARN [LegacyRouteConverter] Unsupported route path: "/api/*". In previous versions, the symbols ?, *, and + were used to denote optional or repeating 
path parameters. The latest version of "path-to-regexp" now requires the use of named parameters. For example, instead of using a route like /users/* to capture all routes starting with "/users", you should use /users/*path. For more details, refer to the migration guide. Attempting to auto-convert...
[Nest] 6668  - 03/11/2026, 12:08:55 AM     LOG [RoutesResolver] AuthController {/api/auth}: +1ms
[Nest] 6668  - 03/11/2026, 12:08:55 AM     LOG [RouterExplorer] Mapped {/api/auth/test2, POST} route +5ms
[Nest] 6668  - 03/11/2026, 12:08:55 AM     LOG [RouterExplorer] Mapped {/api/auth/register, POST} route +1ms
[Nest] 6668  - 03/11/2026, 12:08:55 AM     LOG [RouterExplorer] Mapped {/api/auth/login, POST} route +4ms
[Nest] 6668  - 03/11/2026, 12:08:55 AM     LOG [RouterExplorer] Mapped {/api/auth/verify-mfa, POST} route +2ms
[Nest] 6668  - 03/11/2026, 12:08:55 AM     LOG [RouterExplorer] Mapped {/api/auth/verify-email, POST} route +1ms
[Nest] 6668  - 03/11/2026, 12:08:55 AM     LOG [RouterExplorer] Mapped {/api/auth/reset-password, POST} route +1ms
[Nest] 6668  - 03/11/2026, 12:08:55 AM     LOG [RouterExplorer] Mapped {/api/auth/password/forgot, POST} route +0ms
[Nest] 6668  - 03/11/2026, 12:08:55 AM     LOG [RouterExplorer] Mapped {/api/auth/resend-verification, POST} route +1ms
[Nest] 6668  - 03/11/2026, 12:08:55 AM     LOG [RouterExplorer] Mapped {/api/auth/enable-mfa, POST} route +1ms
[Nest] 6668  - 03/11/2026, 12:08:55 AM     LOG [RouterExplorer] Mapped {/api/auth/setup, POST} route +1ms
[Nest] 6668  - 03/11/2026, 12:08:55 AM     LOG [RouterExplorer] Mapped {/api/auth/disable-mfa, POST} route +0ms
[Nest] 6668  - 03/11/2026, 12:08:55 AM     LOG [RouterExplorer] Mapped {/api/auth/logout, POST} route +1ms
[Nest] 6668  - 03/11/2026, 12:08:55 AM     LOG [RouterExplorer] Mapped {/api/auth/logout/all, POST} route +1ms
[Nest] 6668  - 03/11/2026, 12:08:55 AM     LOG [RouterExplorer] Mapped {/api/auth/sessions, GET} route +0ms
[Nest] 6668  - 03/11/2026, 12:08:55 AM     LOG [RouterExplorer] Mapped {/api/auth/sessions/:id, DELETE} route +2ms
[Nest] 6668  - 03/11/2026, 12:08:55 AM     LOG [RouterExplorer] Mapped {/api/auth/me, GET} route +2ms
[Nest] 6668  - 03/11/2026, 12:08:55 AM     LOG [RouterExplorer] Mapped {/api/auth/me/stats, GET} route +1ms
[Nest] 6668  - 03/11/2026, 12:08:55 AM     LOG [RouterExplorer] Mapped {/api/auth/me/reports, GET} route +2ms
[Nest] 6668  - 03/11/2026, 12:08:55 AM     LOG [RouterExplorer] Mapped {/api/auth/me/bounties, GET} route +2ms
[Nest] 6668  - 03/11/2026, 12:08:55 AM     LOG [RouterExplorer] Mapped {/api/auth/yemen/verify-id, POST} route +1ms
[Nest] 6668  - 03/11/2026, 12:08:55 AM     LOG [RouterExplorer] Mapped {/api/auth/yemen/verify-phone, POST} route +1ms
[Nest] 6668  - 03/11/2026, 12:08:55 AM     LOG [RouterExplorer] Mapped {/api/auth/yemen/status, GET} route +2ms
[Nest] 6668  - 03/11/2026, 12:08:55 AM     LOG [RouterExplorer] Mapped {/api/auth/validate, GET} route +0ms
[Nest] 6668  - 03/11/2026, 12:08:55 AM     LOG [RouterExplorer] Mapped {/api/auth/test, POST} route +1ms
[Nest] 6668  - 03/11/2026, 12:08:55 AM     LOG [RoutesResolver] CryptoController {/api/crypto}: +0ms
[Nest] 6668  - 03/11/2026, 12:08:55 AM     LOG [RouterExplorer] Mapped {/api/crypto, POST} route +1ms
[Nest] 6668  - 03/11/2026, 12:08:55 AM     LOG [RouterExplorer] Mapped {/api/crypto/decrypt, POST} route +0ms
[Nest] 6668  - 03/11/2026, 12:08:55 AM     LOG [RouterExplorer] Mapped {/api/crypto/encrypt, POST} route +1ms
[12:10:14 AM] Starting compilation in watch mode...
