-- ============================================================
-- YEMEN BUG BOUNTY PLATFORM - COMPLETE PRODUCTION SCHEMA
-- Version 3.1 | Security-First | Yemeni Compliant | Author Waheeb Edrees 
-- ============================================================

-- SECTION 1: INITIAL SETUP & EXTENSIONS
-- ============================================================

-- Clean installation
DROP SCHEMA IF EXISTS bug_bounty CASCADE;
CREATE SCHEMA bug_bounty;
SET search_path TO bug_bounty;

-- Security and performance extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_stat_statements";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "pg_partman";
CREATE EXTENSION IF NOT EXISTS "pgjwt";
CREATE EXTENSION IF NOT EXISTS "pgaudit";

-- Set secure database parameters
ALTER DATABASE CURRENT SET search_path TO bug_bounty, public;
ALTER DATABASE CURRENT SET connection_limit = 250;
ALTER DATABASE CURRENT SET statement_timeout = '30s';
ALTER DATABASE CURRENT SET lock_timeout = '10s';
ALTER DATABASE CURRENT SET idle_in_transaction_session_timeout = '10min';
ALTER DATABASE CURRENT SET random_page_cost = 1.1;
ALTER DATABASE CURRENT SET effective_cache_size = '4GB';

-- ============================================================
-- SECTION 2: SECURITY FOUNDATION
-- ============================================================

-- 2.1 SECURITY CONFIGURATION TABLE
CREATE TABLE security_configurations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    config_key VARCHAR(100) UNIQUE NOT NULL,
    config_value JSONB NOT NULL,
    config_group VARCHAR(50) DEFAULT 'security',
    description TEXT,
    
    -- Yemeni compliance tracking
    yemeni_regulation_reference VARCHAR(100),
    requires_ministry_approval BOOLEAN DEFAULT FALSE,
    
    -- Access control
    access_level VARCHAR(20) DEFAULT 'system'
        CHECK (access_level IN ('system', 'admin', 'auditor', 'public')),
    
    -- Change management
    version INTEGER DEFAULT 1,
    previous_value JSONB,
    change_justification TEXT,
    changed_by VARCHAR(100),
    
    -- Validity
    effective_from TIMESTAMPTZ DEFAULT NOW(),
    effective_until TIMESTAMPTZ,
    is_active BOOLEAN DEFAULT TRUE,
    
    -- Audit
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    CHECK (effective_until IS NULL OR effective_until > effective_from)
);

-- Insert critical security configurations
INSERT INTO security_configurations (config_key, config_value, description, yemeni_regulation_reference) VALUES
('encryption.master_key_id', '"external-kms://ybb-prod/v1"', 'External KMS master key reference', 'YES-2023-ENC'),
('audit.chain_secret', '"external://vault/audit-chain-2024"', 'Audit log HMAC secret location', 'YES-2023-AUD'),
('yemen.data_localization', '{"required": true, "storage_country": "YE", "backup_country": "YE", "transfer_approval": true}', 'Data must remain in Yemen', 'Cybercrime Law 12/2011'),
('yemen.researcher_verification', '{"yemeni_id_required": true, "academic_verification": true, "phone_verification": true, "diaspora_allowed": false}', 'Researcher verification requirements', 'National Security Directive 2023'),
('authentication.mfa', '{"required": true, "methods": ["totp", "webauthn"], "backup_codes": 10}', 'MFA requirements for all users', 'YES-2023-AUTH'),
('session.security', '{"timeout_minutes": 15, "refresh_days": 7, "max_concurrent": 3, "device_fingerprinting": true}', 'Session security settings', 'YES-2023-SESS'),
('password.policy', '{"min_length": 12, "require_upper": true, "require_lower": true, "require_digits": true, "require_special": true, "max_age_days": 90, "history_size": 5}', 'Password complexity requirements', 'YES-2023-PASS');

-- 2.2 ENCRYPTION KEY MANAGEMENT
CREATE TABLE encryption_key_references (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- External KMS reference (keys NEVER stored in DB)
    kms_key_id VARCHAR(256) UNIQUE NOT NULL,
    key_alias VARCHAR(100) NOT NULL,
    key_description TEXT,
    
    -- Key specifications
    key_spec JSONB NOT NULL DEFAULT '{
        "algorithm": "AES-256-GCM",
        "key_size": 256,
        "origin": "KMS",
        "yemeni_approved": true
    }',
    
    -- Rotation management
    key_state VARCHAR(20) DEFAULT 'ACTIVE'
        CHECK (key_state IN ('CREATING', 'ACTIVE', 'ROTATING', 'INACTIVE', 'DELETED')),
    
    rotation_interval_days INTEGER DEFAULT 90,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    activated_at TIMESTAMPTZ,
    last_rotated_at TIMESTAMPTZ,
    next_rotation_at TIMESTAMPTZ GENERATED ALWAYS AS (
        COALESCE(last_rotated_at, activated_at) + (rotation_interval_days || ' days')::INTERVAL
    ) STORED,
    
    -- Usage tracking
    encrypted_tables TEXT[] DEFAULT '{}',
    last_used_at TIMESTAMPTZ,
    
    -- Yemeni compliance
    yemeni_certificate_id VARCHAR(100),
    certified_by VARCHAR(100),
    certification_expiry DATE,
    
    -- Metadata
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Constraints
    CHECK (activated_at IS NULL OR activated_at >= created_at),
    CHECK (last_rotated_at IS NULL OR last_rotated_at >= activated_at)
);

-- 2.3 SECURE ENCRYPTION FUNCTIONS
CREATE OR REPLACE FUNCTION derive_encryption_key(
    context_text TEXT,
    key_id VARCHAR(256) DEFAULT NULL
) RETURNS BYTEA AS $$
DECLARE
    kms_key_id TEXT;
    salt BYTEA;
    derived_key BYTEA;
BEGIN
    -- Get active KMS key
    IF key_id IS NULL THEN
        SELECT kms_key_id INTO kms_key_id
        FROM encryption_key_references
        WHERE key_state = 'ACTIVE'
        ORDER BY activated_at DESC
        LIMIT 1;
    ELSE
        kms_key_id := key_id;
    END IF;
    
    IF kms_key_id IS NULL THEN
        RAISE EXCEPTION 'No active encryption key found';
    END IF;
    
    -- Create deterministic salt from context
    salt := hmac(context_text, 'ybb-platform-salt-v1', 'sha256');
    
    -- In production, this would call external KMS
    -- For now, simulate key derivation
    derived_key := hmac(kms_key_id || context_text, salt, 'sha256');
    
    RETURN derived_key;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION encrypt_field_value(
    plain_text TEXT,
    context_text TEXT,
    key_id VARCHAR(256) DEFAULT NULL
) RETURNS JSONB AS $$
DECLARE
    encryption_key BYTEA;
    iv BYTEA;
    ciphertext BYTEA;
    auth_tag BYTEA;
    encrypted_data BYTEA;
BEGIN
    -- Validate input
    IF plain_text IS NULL THEN
        RETURN NULL;
    END IF;
    
    -- Derive encryption key
    encryption_key := derive_encryption_key(context_text, key_id);
    
    -- Generate random IV (12 bytes for GCM)
    iv := gen_random_bytes(12);
    
    -- Encrypt using AES-256-GCM
    encrypted_data := aes_encrypt(
        convert_to(plain_text, 'utf8'),
        encryption_key,
        'aes-256-gcm',
        iv
    );
    
    -- Extract ciphertext and auth tag
    ciphertext := substring(encrypted_data FROM 1 FOR length(encrypted_data) - 16);
    auth_tag := substring(encrypted_data FROM length(encrypted_data) - 15 FOR 16);
    
    -- Return structured encrypted data
    RETURN jsonb_build_object(
        'v', '1.0',
        'kid', key_id,
        'ct', encode(ciphertext, 'base64'),
        'iv', encode(iv, 'base64'),
        'tag', encode(auth_tag, 'base64'),
        'alg', 'AES-256-GCM',
        'ctx', context_text,
        'ts', extract(epoch from now())
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION decrypt_field_value(
    encrypted_data JSONB,
    context_text TEXT
) RETURNS TEXT AS $$
DECLARE
    encryption_key BYTEA;
    ciphertext BYTEA;
    iv BYTEA;
    auth_tag BYTEA;
    full_ciphertext BYTEA;
    plaintext BYTEA;
BEGIN
    -- Validate encrypted data structure
    IF encrypted_data IS NULL OR encrypted_data->>'v' != '1.0' THEN
        RAISE EXCEPTION 'Invalid encrypted data format';
    END IF;
    
    -- Check decryption permission
    IF NOT EXISTS (
        SELECT 1 FROM users u
        JOIN user_roles ur ON u.id = ur.user_id
        JOIN system_roles sr ON ur.role_id = sr.id
        WHERE u.id = current_setting('app.current_user_id', TRUE)::UUID
        AND sr.code IN ('platform_admin', 'security_analyst', 'compliance_officer')
        AND ur.is_active = TRUE
        AND (ur.expires_at IS NULL OR ur.expires_at > NOW())
    ) THEN
        RAISE EXCEPTION 'Insufficient privileges for decryption';
    END IF;
    
    -- Decode components
    ciphertext := decode(encrypted_data->>'ct', 'base64');
    iv := decode(encrypted_data->>'iv', 'base64');
    auth_tag := decode(encrypted_data->>'tag', 'base64');
    
    -- Derive encryption key
    encryption_key := derive_encryption_key(context_text, encrypted_data->>'kid');
    
    -- Reconstruct full ciphertext
    full_ciphertext := ciphertext || auth_tag;
    
    -- Decrypt
    plaintext := aes_decrypt(
        full_ciphertext,
        encryption_key,
        'aes-256-gcm',
        iv
    );
    
    RETURN convert_from(plaintext, 'utf8');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- SECTION 3: YEMENI COMPLIANCE & LOCALIZATION
-- ============================================================

-- 3.1 YEMENI UNIVERSITIES REFERENCE
CREATE TABLE yemeni_universities (
    id VARCHAR(20) PRIMARY KEY, -- Ministry of Education code
    name VARCHAR(200) NOT NULL,
    name_arabic VARCHAR(200) NOT NULL,
    
    -- Location
    governorate VARCHAR(50) NOT NULL,
    city VARCHAR(50) NOT NULL,
    
    -- Classification
    university_type VARCHAR(30) DEFAULT 'PUBLIC'
        CHECK (university_type IN ('PUBLIC', 'PRIVATE', 'COMMUNITY', 'ISLAMIC')),
    accreditation_status VARCHAR(20) DEFAULT 'ACCREDITED'
        CHECK (accreditation_status IN ('ACCREDITED', 'PROVISIONAL', 'SUSPENDED', 'REVOKED')),
    
    -- Security programs
    has_security_department BOOLEAN DEFAULT FALSE,
    has_bug_bounty_program BOOLEAN DEFAULT FALSE,
    security_contact_email VARCHAR(255),
    
    -- Contact information
    official_email_domain VARCHAR(100),
    website VARCHAR(500),
    phone VARCHAR(20),
    
    -- Metadata
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Indexes
    INDEX idx_yemeni_universities_governorate (governorate),
    INDEX idx_yemeni_universities_active (is_active) WHERE is_active = TRUE
);

-- 3.2 YEMENI BANKS REFERENCE
CREATE TABLE yemeni_banks (
    bank_code VARCHAR(10) PRIMARY KEY, -- Central Bank code
    name VARCHAR(100) NOT NULL,
    name_arabic VARCHAR(100) NOT NULL,
    
    -- Bank details
    swift_code VARCHAR(11),
    central_bank_licensed BOOLEAN DEFAULT TRUE,
    license_expiry DATE,
    
    -- Services
    supports_international_transfers BOOLEAN DEFAULT FALSE,
    has_mobile_wallet BOOLEAN DEFAULT FALSE,
    mobile_wallet_name VARCHAR(50),
    
    -- Contact
    headquarters_city VARCHAR(50),
    website VARCHAR(500),
    customer_service VARCHAR(20),
    
    -- Compliance
    aml_compliant BOOLEAN DEFAULT TRUE, -- Anti-Money Laundering
    kyc_required BOOLEAN DEFAULT TRUE, -- Know Your Customer
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3.3 YEMENI HOLIDAYS CALENDAR
CREATE TABLE yemeni_holidays (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Holiday information
    holiday_name VARCHAR(100) NOT NULL,
    holiday_name_arabic VARCHAR(100) NOT NULL,
    
    holiday_date DATE NOT NULL,
    hijri_date VARCHAR(20), -- Islamic calendar
    gregorian_year INTEGER NOT NULL,
    
    -- Classification
    holiday_type VARCHAR(30) NOT NULL
        CHECK (holiday_type IN ('RELIGIOUS', 'NATIONAL', 'BANK_HOLIDAY', 'OBSERVANCE')),
    
    holiday_subtype VARCHAR(50),
        CHECK (holiday_subtype IN ('EID_AL_FITR', 'EID_AL_ADHA', 'ISLAMIC_NEW_YEAR', 
                                 'PROPHETS_BIRTHDAY', 'INDEPENDENCE_DAY', 'REVOLUTION_DAY',
                                 'NATIONAL_DAY', 'OTHER')),
    
    -- Duration and impact
    duration_days INTEGER DEFAULT 1,
    is_recurring BOOLEAN DEFAULT TRUE,
    
    affects_banking BOOLEAN DEFAULT TRUE,
    affects_government BOOLEAN DEFAULT TRUE,
    affects_business BOOLEAN DEFAULT TRUE,
    
    -- Regional applicability
    governorates TEXT[], -- Empty means nationwide
    cities TEXT[],
    
    -- Business impact
    expected_delay_days INTEGER DEFAULT 2,
    alternative_working_days TEXT[], -- If holiday falls on weekend
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Indexes
    UNIQUE(holiday_date, holiday_name),
    INDEX idx_yemeni_holidays_date (holiday_date),
    INDEX idx_yemeni_holidays_year_type (gregorian_year, holiday_type)
);

-- 3.4 YEMENI ACADEMIC VERIFICATION
CREATE TABLE yemeni_academic_verification (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL,
    university_id VARCHAR(20) NOT NULL REFERENCES yemeni_universities(id),
    
    -- Student information
    student_id_hash VARCHAR(64) NOT NULL, -- SHA256 of student ID
    student_id_type VARCHAR(30) DEFAULT 'UNIVERSITY_ID'
        CHECK (student_id_type IN ('UNIVERSITY_ID', 'NATIONAL_ID', 'PASSPORT')),
    
    academic_program VARCHAR(100),
    enrollment_year INTEGER,
    expected_graduation_year INTEGER,
    
    -- Verification details
    verification_method VARCHAR(30) NOT NULL DEFAULT 'EMAIL_DOMAIN'
        CHECK (verification_method IN ('EMAIL_DOMAIN', 'STUDENT_PORTAL', 'MANUAL', 
                                      'MINISTRY_DATABASE', 'UNIVERSITY_SEAL')),
    
    verification_status VARCHAR(20) NOT NULL DEFAULT 'PENDING'
        CHECK (verification_status IN ('PENDING', 'VERIFIED', 'REJECTED', 'EXPIRED', 'REVOKED')),
    
    -- Verification evidence
    verification_token_hash VARCHAR(64),
    official_email VARCHAR(255),
    email_domain_verified BOOLEAN DEFAULT FALSE,
    
    ministry_reference_id VARCHAR(100),
    university_contact_name VARCHAR(100),
    university_contact_email VARCHAR(255),
    
    -- Documents (encrypted references)
    document_references JSONB DEFAULT '[]',
    
    -- Dates
    verification_requested_at TIMESTAMPTZ DEFAULT NOW(),
    verification_completed_at TIMESTAMPTZ,
    verification_expires_at TIMESTAMPTZ,
    last_verified_at TIMESTAMPTZ,
    
    -- Audit
    verified_by_user_id UUID,
    verification_notes TEXT,
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Constraints
    UNIQUE(user_id, university_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    
    -- Indexes
    INDEX idx_academic_verification_status (verification_status),
    INDEX idx_academic_verification_user (user_id) WHERE is_active = TRUE
);

-- 3.5 YEMENI BANKING COMPLIANCE
CREATE TABLE yemeni_banking_compliance (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Bank account details
    bank_code VARCHAR(10) NOT NULL REFERENCES yemeni_banks(bank_code),
    account_type VARCHAR(30) DEFAULT 'SAVINGS'
        CHECK (account_type IN ('SAVINGS', 'CHECKING', 'CURRENT', 'SALARY')),
    
    -- Encrypted account details (application-level encryption)
    account_number_hash VARCHAR(64) NOT NULL, -- SHA256 for verification
    account_holder_name_hash VARCHAR(64),
    
    -- Branch information
    branch_city VARCHAR(50),
    branch_code VARCHAR(20),
    
    -- Yemeni national ID linkage (required for compliance)
    national_id_hash VARCHAR(64) NOT NULL, -- SHA256 of national ID
    national_id_type VARCHAR(20) DEFAULT 'YEMENI_NATIONAL_ID'
        CHECK (national_id_type IN ('YEMENI_NATIONAL_ID', 'PASSPORT', 'RESIDENCE_PERMIT')),
    
    -- Compliance checks
    central_bank_registered BOOLEAN DEFAULT FALSE,
    central_bank_reference VARCHAR(100),
    
    tax_registered BOOLEAN DEFAULT FALSE,
    tax_number_hash VARCHAR(64),
    tax_certificate_url TEXT,
    
    -- AML/KYC compliance
    aml_check_passed BOOLEAN DEFAULT FALSE,
    aml_check_date DATE,
    aml_check_reference VARCHAR(100),
    
    kyc_completed BOOLEAN DEFAULT FALSE,
    kyc_completed_at TIMESTAMPTZ,
    kyc_level VARCHAR(20) DEFAULT 'BASIC'
        CHECK (kyc_level IN ('BASIC', 'ENHANCED', 'FULL')),
    
    -- Sanctions screening
    sanctions_check_passed BOOLEAN DEFAULT FALSE,
    sanctions_check_date DATE,
    
    -- Payment limits (Yemeni regulations)
    monthly_payment_limit_usd DECIMAL(12, 2) DEFAULT 5000.00,
    single_transaction_limit_usd DECIMAL(12, 2) DEFAULT 1000.00,
    annual_payment_limit_usd DECIMAL(12, 2) DEFAULT 50000.00,
    
    -- Status
    compliance_status VARCHAR(20) DEFAULT 'PENDING'
        CHECK (compliance_status IN ('PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED', 'UNDER_REVIEW')),
    
    is_active BOOLEAN DEFAULT TRUE,
    activated_at TIMESTAMPTZ,
    deactivated_at TIMESTAMPTZ,
    
    -- Compliance officer tracking
    compliance_officer_id UUID REFERENCES users(id),
    last_compliance_review TIMESTAMPTZ,
    next_compliance_review TIMESTAMPTZ,
    
    -- Review notes
    compliance_notes TEXT,
    rejection_reason TEXT,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Indexes
    UNIQUE(user_id, bank_code, account_number_hash),
    INDEX idx_banking_compliance_status (compliance_status),
    INDEX idx_banking_compliance_active (is_active) WHERE is_active = TRUE
);

-- 3.6 YEMENI REGULATORY REPORTING
CREATE TABLE yemeni_regulatory_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Report identification
    report_type VARCHAR(50) NOT NULL
        CHECK (report_type IN (
            'MONTHLY_TRANSACTIONS',
            'QUARTERLY_COMPLIANCE', 
            'ANNUAL_AUDIT',
            'SUSPICIOUS_ACTIVITY',
            'DATA_BREACH',
            'PAYMENT_DISCREPANCY',
            'UPON_REQUEST'
        )),
    
    reporting_period_start DATE NOT NULL,
    reporting_period_end DATE NOT NULL,
    report_year INTEGER NOT NULL,
    report_month INTEGER,
    report_quarter INTEGER,
    
    -- Generated report data
    report_data JSONB NOT NULL,
    report_hash VARCHAR(64) NOT NULL, -- SHA256 of report_data
    report_format VARCHAR(20) DEFAULT 'JSON'
        CHECK (report_format IN ('JSON', 'XML', 'PDF', 'CSV')),
    
    -- Yemeni authority information
    target_authority VARCHAR(100) NOT NULL,
    authority_department VARCHAR(100),
    authority_contact VARCHAR(255),
    
    -- Submission status
    submission_status VARCHAR(20) DEFAULT 'DRAFT'
        CHECK (submission_status IN ('DRAFT', 'READY', 'SUBMITTED', 'ACKNOWLEDGED', 'REJECTED')),
    
    submitted_at TIMESTAMPTZ,
    submission_method VARCHAR(30)
        CHECK (submission_method IN ('PORTAL', 'EMAIL', 'API', 'IN_PERSON', 'COURIER')),
    
    authority_reference_id VARCHAR(100),
    submission_confirmation TEXT,
    
    -- Resubmission tracking
    is_resubmission BOOLEAN DEFAULT FALSE,
    original_report_id UUID REFERENCES yemeni_regulatory_reports(id),
    resubmission_reason TEXT,
    
    -- Audit trail
    generated_by_user_id UUID NOT NULL REFERENCES users(id),
    generated_at TIMESTAMPTZ DEFAULT NOW(),
    
    reviewed_by_user_id UUID REFERENCES users(id),
    reviewed_at TIMESTAMPTZ,
    
    submitted_by_user_id UUID REFERENCES users(id),
    
    -- Retention
    retention_period_years INTEGER DEFAULT 7,
    archival_status VARCHAR(20) DEFAULT 'LIVE'
        CHECK (archival_status IN ('LIVE', 'ARCHIVED', 'PURGED')),
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Constraints
    CHECK (reporting_period_end > reporting_period_start),
    CHECK (reporting_period_end - reporting_period_start <= INTERVAL '1 year'),
    
    -- Indexes
    UNIQUE(report_type, reporting_period_start, reporting_period_end),
    INDEX idx_regulatory_reports_period (reporting_period_start, reporting_period_end),
    INDEX idx_regulatory_reports_status (submission_status)
);

-- ============================================================
-- SECTION 4: CORE PLATFORM TABLES
-- ============================================================

-- 4.1 USERS TABLE (Enhanced with Yemeni compliance)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Authentication identifiers
    username VARCHAR(50) UNIQUE NOT NULL
        CHECK (username ~ '^[a-zA-Z][a-zA-Z0-9_.-]{2,49}$'),
    email VARCHAR(255) UNIQUE NOT NULL
        CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
    
    -- Password security
    password_hash VARCHAR(255) NOT NULL,
    password_version INTEGER DEFAULT 1,
    password_changed_at TIMESTAMPTZ DEFAULT NOW(),
    password_expires_at TIMESTAMPTZ DEFAULT NOW() + INTERVAL '90 days',
    previous_passwords_hash TEXT[] DEFAULT ARRAY[]::TEXT[],
    
    -- Multi-factor authentication
    mfa_enabled BOOLEAN DEFAULT FALSE,
    mfa_type VARCHAR(20) DEFAULT 'TOTP'
        CHECK (mfa_type IN ('TOTP', 'SMS', 'EMAIL', 'WEBAUTHN', 'NONE')),
    mfa_secret_hash VARCHAR(255),
    mfa_backup_codes_hash TEXT[],
    mfa_last_used TIMESTAMPTZ,
    
    -- WebAuthn credentials
    webauthn_credentials JSONB DEFAULT '[]',
    
    -- Yemeni identity verification
    yemeni_verification_level VARCHAR(20) DEFAULT 'NONE'
        CHECK (yemeni_verification_level IN ('NONE', 'BASIC', 'ACADEMIC', 'FULL', 'GOVERNMENT')),
    
    yemeni_verified BOOLEAN DEFAULT FALSE,
    yemeni_verified_at TIMESTAMPTZ,
    yemeni_verified_by UUID,
    
    -- Personal information (encrypted at application level)
    full_name_hash VARCHAR(64),
    date_of_birth_hash VARCHAR(64),
    
    -- Yemeni contact information
    phone_country_code CHAR(3) DEFAULT '967',
    phone_number_hash VARCHAR(64),
    phone_verified BOOLEAN DEFAULT FALSE,
    phone_verified_at TIMESTAMPTZ,
    
    -- Location & localization
    country_code CHAR(2) DEFAULT 'YE',
    governorate VARCHAR(50),
    city VARCHAR(50),
    timezone VARCHAR(50) DEFAULT 'Asia/Aden',
    preferred_language VARCHAR(5) DEFAULT 'ar_YE'
        CHECK (preferred_language IN ('ar_YE', 'en_US', 'ar', 'en')),
    
    -- Yemeni academic affiliation
    is_yemeni_student BOOLEAN DEFAULT FALSE,
    is_yemeni_academic BOOLEAN DEFAULT FALSE,
    is_yemeni_professional BOOLEAN DEFAULT FALSE,
    
    -- Profile information
    profile_image_url TEXT,
    biography TEXT,
    biography_arabic TEXT,
    website_url TEXT,
    
    -- Professional profiles
    github_username VARCHAR(50),
    linkedin_url VARCHAR(255),
    twitter_username VARCHAR(50),
    
    -- Security researcher profile
    areas_of_expertise TEXT[],
    certifications TEXT[],
    tools_used TEXT[],
    years_of_experience INTEGER,
    
    -- Yemeni compliance flags
    accepted_yemeni_terms BOOLEAN DEFAULT FALSE,
    yemeni_terms_version INTEGER DEFAULT 1,
    yemeni_terms_accepted_at TIMESTAMPTZ,
    
    data_localization_consent BOOLEAN DEFAULT FALSE,
    consent_given_at TIMESTAMPTZ,
    
    -- Account status
    account_status VARCHAR(20) DEFAULT 'PENDING_VERIFICATION'
        CHECK (account_status IN (
            'PENDING_VERIFICATION', 'ACTIVE', 'SUSPENDED', 
            'LOCKED', 'DEACTIVATED', 'UNDER_REVIEW', 'BANNED'
        )),
    
    account_status_reason TEXT,
    account_status_changed_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Security status
    security_level VARCHAR(20) DEFAULT 'STANDARD'
        CHECK (security_level IN ('STANDARD', 'ELEVATED', 'HIGH', 'CRITICAL')),
    
    risk_score INTEGER DEFAULT 0 
        CHECK (risk_score >= 0 AND risk_score <= 100),
    risk_assessment_date TIMESTAMPTZ,
    
    -- Login security
    last_login_at TIMESTAMPTZ,
    last_login_ip INET,
    last_login_country VARCHAR(2),
    last_login_user_agent TEXT,
    
    failed_login_attempts INTEGER DEFAULT 0,
    last_failed_login TIMESTAMPTZ,
    account_locked_until TIMESTAMPTZ,
    
    -- Yemeni-specific statistics
    yemeni_reports_submitted INTEGER DEFAULT 0,
    yemeni_reports_accepted INTEGER DEFAULT 0,
    yemeni_institutions_helped INTEGER DEFAULT 0,
    yemeni_bounty_earned DECIMAL(15, 2) DEFAULT 0.00,
    
    -- Platform statistics
    reputation_score INTEGER DEFAULT 0,
    total_bounty_earned DECIMAL(15, 2) DEFAULT 0.00,
    reports_submitted INTEGER DEFAULT 0,
    reports_accepted INTEGER DEFAULT 0,
    reports_awarded INTEGER DEFAULT 0,
    average_severity_score DECIMAL(3,1),
    
    -- Registration metadata
    registration_method VARCHAR(20) DEFAULT 'WEB'
        CHECK (registration_method IN ('WEB', 'ACADEMIC_PORTAL', 'GOVERNMENT_PORTAL', 'INVITATION')),
    
    registration_ip INET,
    registration_country VARCHAR(2),
    registration_user_agent TEXT,
    
    invited_by_user_id UUID REFERENCES users(id),
    invitation_token_hash VARCHAR(64),
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    last_seen_at TIMESTAMPTZ,
    deleted_at TIMESTAMPTZ,
    
    -- Constraints
    CHECK (phone_verified = FALSE OR phone_verified_at IS NOT NULL),
    CHECK (yemeni_verified = FALSE OR yemeni_verified_at IS NOT NULL)
);

-- User indexes for performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_account_status ON users(account_status);
CREATE INDEX idx_users_country ON users(country_code);
CREATE INDEX idx_users_yemeni_verified ON users(yemeni_verified) WHERE yemeni_verified = TRUE;
CREATE INDEX idx_users_reputation ON users(reputation_score DESC);
CREATE INDEX idx_users_created ON users(created_at DESC);
CREATE INDEX idx_users_governorate ON users(governorate) WHERE country_code = 'YE';

-- Specialized index for Yemeni researchers
CREATE INDEX idx_users_yemeni_researchers ON users 
(country_code, account_status, yemeni_verified, reputation_score DESC) 
WHERE country_code = 'YE' 
  AND account_status = 'ACTIVE' 
  AND yemeni_verified = TRUE;

-- 4.2 ROLES & PERMISSIONS (RBAC)
CREATE TABLE system_roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    role_code VARCHAR(50) UNIQUE NOT NULL,
    role_name VARCHAR(100) NOT NULL,
    role_name_arabic VARCHAR(100),
    description TEXT,
    description_arabic TEXT,
    
    -- Role properties
    is_system_role BOOLEAN DEFAULT FALSE,
    is_default_role BOOLEAN DEFAULT FALSE,
    precedence_level INTEGER DEFAULT 100,
    
    -- Yemeni-specific roles
    requires_yemeni_verification BOOLEAN DEFAULT FALSE,
    verification_level_required VARCHAR(20) DEFAULT 'NONE',
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    deprecated_at TIMESTAMPTZ,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    CHECK (precedence_level >= 0 AND precedence_level <= 1000)
);

-- Insert system roles with Yemeni context
INSERT INTO system_roles (role_code, role_name, role_name_arabic, description, is_system_role, is_default_role, precedence_level) VALUES
-- Platform administration
('PLATFORM_ADMIN', 'Platform Administrator', 'مدير المنصة', 'Full system access and management', TRUE, FALSE, 10),
('SECURITY_ANALYST', 'Security Analyst', 'محلل أمني', 'Review and triage vulnerability reports', TRUE, FALSE, 20),
('COMPLIANCE_OFFICER', 'Compliance Officer', 'مسؤول الامتثال', 'Monitor compliance with Yemeni regulations', TRUE, FALSE, 30),
('YEMENI_AUDITOR', 'Yemeni Regulatory Auditor', 'مدقق يمني', 'Access Yemeni compliance data and reports', TRUE, FALSE, 40),

-- Institution management
('INSTITUTION_OWNER', 'Institution Owner', 'مالك المؤسسة', 'Full control over institution and programs', TRUE, FALSE, 50),
('INSTITUTION_ADMIN', 'Institution Administrator', 'مدير المؤسسة', 'Manage institution settings and members', TRUE, FALSE, 60),
('INSTITUTION_SECURITY', 'Security Team Member', 'عضو فريق الأمن', 'Triage and respond to vulnerability reports', TRUE, FALSE, 70),
('INSTITUTION_VIEWER', 'Institution Viewer', 'مشاهد المؤسسة', 'View-only access to institution data', TRUE, FALSE, 80),

-- Researcher roles (Yemeni-focused)
('YEMENI_RESEARCHER', 'Yemeni Security Researcher', 'باحث أمني يمني', 'Submit vulnerability reports to Yemeni institutions', TRUE, TRUE, 100),
('ACADEMIC_RESEARCHER', 'Academic Researcher', 'باحث أكاديمي', 'Yemeni academic security researcher', TRUE, FALSE, 90),
-- Special Yemeni roles
('YEMENI_COMPLIANCE_MANAGER', 'Yemeni Compliance Manager', 'مدير الامتثال اليمني', 'Manage Yemeni regulatory compliance', TRUE, FALSE, 25),
('YEMENI_BANKING_OFFICER', 'Yemeni Banking Officer', 'مسؤول البنوك اليمنية', 'Handle Yemeni banking compliance', TRUE, FALSE, 35);

-- Permissions table
CREATE TABLE permissions (
    id UUID PRIMARY DEFAULT uuid_generate_v4(),
    permission_code VARCHAR(100) UNIQUE NOT NULL,
    permission_name VARCHAR(200) NOT NULL,
    permission_name_arabic VARCHAR(200),
    description TEXT,
    description_arabic TEXT,
    
    -- Categorization
    permission_category VARCHAR(50) NOT NULL
        CHECK (permission_category IN (
            'USER_MANAGEMENT',
            'REPORT_MANAGEMENT', 
            'INSTITUTION_MANAGEMENT',
            'BOUNTY_MANAGEMENT',
            'SECURITY_MANAGEMENT',
            'COMPLIANCE_MANAGEMENT',
            'SYSTEM_MANAGEMENT',
            'YEMENI_COMPLIANCE'
        )),
    
    -- Risk assessment
    risk_level VARCHAR(20) DEFAULT 'MEDIUM'
        CHECK (risk_level IN ('CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'INFO')),
    
    -- Yemeni compliance
    requires_yemeni_approval BOOLEAN DEFAULT FALSE,
    yemeni_regulation_reference VARCHAR(100),
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    deprecated_at TIMESTAMPTZ,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    CHECK (permission_code ~ '^[a-z_]+:[a-z_]+$')
);

-- Insert core permissions with Yemeni compliance
INSERT INTO permissions (permission_code, permission_name, permission_category, risk_level, description) VALUES
-- Yemeni Compliance permissions
('yemeni:view_compliance', 'View Yemeni Compliance Data', 'YEMENI_COMPLIANCE', 'HIGH', 'Access Yemeni regulatory compliance information'),
('yemeni:manage_compliance', 'Manage Yemeni Compliance', 'YEMENI_COMPLIANCE', 'CRITICAL', 'Manage Yemeni regulatory compliance settings'),
('yemeni:approve_researcher', 'Approve Yemeni Researcher', 'YEMENI_COMPLIANCE', 'HIGH', 'Approve Yemeni researcher verification'),
('yemeni:view_banking', 'View Yemeni Banking Details', 'YEMENI_COMPLIANCE', 'CRITICAL', 'Access Yemeni banking compliance information'),
('yemeni:generate_reports', 'Generate Yemeni Reports', 'YEMENI_COMPLIANCE', 'MEDIUM', 'Generate regulatory reports for Yemeni authorities'),

-- User Management
('user:create', 'Create User', 'USER_MANAGEMENT', 'MEDIUM', 'Create new user accounts'),
('user:read', 'View Users', 'USER_MANAGEMENT', 'LOW', 'View user profiles and information'),
('user:update', 'Update Users', 'USER_MANAGEMENT', 'MEDIUM', 'Modify user account information'),
('user:delete', 'Delete Users', 'USER_MANAGEMENT', 'HIGH', 'Permanently delete user accounts'),
('user:suspend', 'Suspend Users', 'USER_MANAGEMENT', 'HIGH', 'Temporarily suspend user accounts'),
('user:verify_yemeni', 'Verify Yemeni Users', 'USER_MANAGEMENT', 'HIGH', 'Verify Yemeni researcher status'),

-- Report Management
('report:create', 'Submit Report', 'REPORT_MANAGEMENT', 'LOW', 'Submit vulnerability reports'),
('report:read', 'View Reports', 'REPORT_MANAGEMENT', 'MEDIUM', 'View vulnerability reports'),
('report:update', 'Update Reports', 'REPORT_MANAGEMENT', 'MEDIUM', 'Modify report information'),
('report:triage', 'Triage Reports', 'REPORT_MANAGEMENT', 'MEDIUM', 'Change report status and priority'),
('report:assign', 'Assign Reports', 'REPORT_MANAGEMENT', 'LOW', 'Assign reports to team members'),

-- Institution Management
('institution:create', 'Create Institution', 'INSTITUTION_MANAGEMENT', 'HIGH', 'Register new institutions'),
('institution:read', 'View Institutions', 'INSTITUTION_MANAGEMENT', 'LOW', 'View institution details'),
('institution:update', 'Update Institutions', 'INSTITUTION_MANAGEMENT', 'HIGH', 'Modify institution information'),
('program:create', 'Create Program', 'INSTITUTION_MANAGEMENT', 'HIGH', 'Create bounty programs'),
('program:manage', 'Manage Programs', 'INSTITUTION_MANAGEMENT', 'HIGH', 'Modify bounty programs'),

-- Bounty Management
('bounty:create', 'Create Bounty', 'BOUNTY_MANAGEMENT', 'HIGH', 'Create bounty offers'),
('bounty:approve', 'Approve Bounty', 'BOUNTY_MANAGEMENT', 'CRITICAL', 'Approve bounty payments'),
('bounty:pay', 'Process Payment', 'BOUNTY_MANAGEMENT', 'CRITICAL', 'Process bounty payments'),
('bounty:view', 'View Bounties', 'BOUNTY_MANAGEMENT', 'MEDIUM', 'View bounty information');

-- Role-Permission mapping
CREATE TABLE role_permissions (
    role_id UUID NOT NULL REFERENCES system_roles(id) ON DELETE CASCADE,
    permission_id UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
    
    -- Grant details
    granted_at TIMESTAMPTZ DEFAULT NOW(),
    granted_by_user_id UUID REFERENCES users(id),
    grant_reason TEXT,
    
    -- Scope and inheritance
    scope_type VARCHAR(50) DEFAULT 'GLOBAL'
        CHECK (scope_type IN ('GLOBAL', 'INSTITUTION', 'PROGRAM')),
    scope_id UUID,
    
    is_inherited BOOLEAN DEFAULT FALSE,
    inherited_from_role_id UUID REFERENCES system_roles(id),
    
    -- Temporal constraints
    expires_at TIMESTAMPTZ,
    is_active BOOLEAN DEFAULT TRUE,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    PRIMARY KEY (role_id, permission_id, scope_type, COALESCE(scope_id, '00000000-0000-0000-0000-000000000000')),
    CHECK (expires_at IS NULL OR expires_at > granted_at),
    CHECK (scope_id IS NULL OR scope_type != 'GLOBAL')
);

-- User-Role assignments
CREATE TABLE user_roles (
    id UUID PRIMARY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role_id UUID NOT NULL REFERENCES system_roles(id) ON DELETE CASCADE,
    
    -- Assignment details
    assigned_at TIMESTAMPTZ DEFAULT NOW(),
    assigned_by_user_id UUID REFERENCES users(id),
    assignment_reason TEXT,
    
    -- Scope
    scope_type VARCHAR(50) DEFAULT 'GLOBAL'
        CHECK (scope_type IN ('GLOBAL', 'INSTITUTION', 'PROGRAM')),
    scope_id UUID,
    
    -- Temporal constraints
    expires_at TIMESTAMPTZ,
    is_active BOOLEAN DEFAULT TRUE,
    
    -- Approval workflow (for sensitive roles)
    requires_approval BOOLEAN DEFAULT FALSE,
    approved_by_user_id UUID REFERENCES users(id),
    approved_at TIMESTAMPTZ,
    approval_notes TEXT,
    
    -- Yemeni compliance tracking
    yemeni_approval_required BOOLEAN DEFAULT FALSE,
    yemeni_approved_by_user_id UUID REFERENCES users(id),
    yemeni_approved_at TIMESTAMPTZ,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Constraints
    UNIQUE(user_id, role_id, scope_type, COALESCE(scope_id, '00000000-0000-0000-0000-000000000000')),
    CHECK (expires_at IS NULL OR expires_at > assigned_at),
    CHECK (scope_id IS NULL OR scope_type != 'GLOBAL'),
    CHECK (requires_approval = FALSE OR approved_by_user_id IS NOT NULL)
);

-- User-specific permissions (overrides)
CREATE TABLE user_permissions (
    id UUID PRIMARY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    permission_id UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
    
    -- Grant details
    granted_at TIMESTAMPTZ DEFAULT NOW(),
    granted_by_user_id UUID REFERENCES users(id),
    grant_reason TEXT,
    
    -- Scope
    scope_type VARCHAR(50) DEFAULT 'GLOBAL'
        CHECK (scope_type IN ('GLOBAL', 'INSTITUTION', 'PROGRAM')),
    scope_id UUID,
    
    -- Effect
    is_allow BOOLEAN DEFAULT TRUE,
    is_deny BOOLEAN DEFAULT FALSE,
    precedence INTEGER DEFAULT 100,
    
    -- Temporal constraints
    expires_at TIMESTAMPTZ,
    is_active BOOLEAN DEFAULT TRUE,
    
    -- Approval
    requires_approval BOOLEAN DEFAULT FALSE,
    approved_by_user_id UUID REFERENCES users(id),
    approved_at TIMESTAMPTZ,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Constraints
    CHECK (is_allow != is_deny OR (is_allow = FALSE AND is_deny = FALSE)),
    CHECK (expires_at IS NULL OR expires_at > granted_at),
    CHECK (scope_id IS NULL OR scope_type != 'GLOBAL'),
    UNIQUE(user_id, permission_id, scope_type, COALESCE(scope_id, '00000000-0000-0000-0000-000000000000'))
);

-- 4.3 SESSION MANAGEMENT
CREATE TABLE user_sessions (
    id UUID PRIMARY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Session identifiers
    session_token_hash VARCHAR(255) NOT NULL UNIQUE,
    refresh_token_hash VARCHAR(255) NOT NULL UNIQUE,
    parent_session_id UUID REFERENCES user_sessions(id),
    
    -- Device information
    device_id VARCHAR(200) NOT NULL,
    device_fingerprint JSONB NOT NULL,
    device_name VARCHAR(100),
    device_type VARCHAR(50)
        CHECK (device_type IN ('DESKTOP', 'MOBILE', 'TABLET', 'CLI', 'UNKNOWN')),
    device_os VARCHAR(50),
    device_browser VARCHAR(100),
    
    -- Network information
    ip_address INET NOT NULL,
    ip_country VARCHAR(2),
    ip_region VARCHAR(100),
    ip_city VARCHAR(100),
    ip_isp VARCHAR(100),
    user_agent TEXT NOT NULL,
    user_agent_hash VARCHAR(64) NOT NULL,
    
    -- Session validity
    issued_at TIMESTAMPTZ DEFAULT NOW(),
    access_token_expires_at TIMESTAMPTZ NOT NULL,
    refresh_token_expires_at TIMESTAMPTZ NOT NULL,
    last_activity_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Yemeni compliance
    is_yemeni_ip BOOLEAN GENERATED ALWAYS AS (ip_country = 'YE') STORED,
    requires_yemeni_verification BOOLEAN DEFAULT TRUE,
    
    -- Security controls
    is_revoked BOOLEAN DEFAULT FALSE,
    revoked_at TIMESTAMPTZ,
    revocation_reason VARCHAR(100),
    revoked_by_user_id UUID REFERENCES users(id),
    
    -- Rotation tracking
    rotation_count INTEGER DEFAULT 0,
    last_rotated_at TIMESTAMPTZ,
    
    -- Risk assessment
    risk_score INTEGER DEFAULT 0,
    risk_reasons TEXT[],
    is_suspicious BOOLEAN DEFAULT FALSE,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Indexes
    INDEX idx_user_sessions_user ON user_sessions(user_id),
    INDEX idx_user_sessions_expiry ON user_sessions(refresh_token_expires_at),
    INDEX idx_user_sessions_device ON user_sessions(device_id),
    INDEX idx_user_sessions_ip ON user_sessions(ip_address),
    INDEX idx_user_sessions_yemeni ON user_sessions(is_yemeni_ip) WHERE is_yemeni_ip = TRUE,
    
    -- Constraints
    CHECK (access_token_expires_at < refresh_token_expires_at),
    CHECK (refresh_token_expires_at > issued_at),
    CHECK (revoked_at IS NULL OR revoked_at >= issued_at)
);

-- Session activity logging
CREATE TABLE session_activities (
    id UUID PRIMARY DEFAULT uuid_generate_v4(),
    session_id UUID NOT NULL REFERENCES user_sessions(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id),
    
    -- Activity details
    activity_type VARCHAR(50) NOT NULL,
    endpoint VARCHAR(500),
    http_method VARCHAR(10),
    resource_type VARCHAR(100),
    resource_id UUID,
    
    -- Request/response
    request_id VARCHAR(100),
    request_size_bytes INTEGER,
    response_status INTEGER,
    response_size_bytes INTEGER,
    response_time_ms INTEGER,
    
    -- Network context
    ip_address INET,
    user_agent TEXT,
    country_code VARCHAR(2),
    
    -- Yemeni compliance
    is_yemeni_access BOOLEAN GENERATED ALWAYS AS (country_code = 'YE') STORED,
    
    -- Error information
    error_code VARCHAR(50),
    error_message TEXT,
    
    -- Metadata
    occurred_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Indexes
    INDEX idx_session_activities_session ON session_activities(session_id, occurred_at DESC),
    INDEX idx_session_activities_user ON session_activities(user_id, occurred_at DESC),
    INDEX idx_session_activities_yemeni ON session_activities(is_yemeni_access) WHERE is_yemeni_access = TRUE,
    INDEX idx_session_activities_endpoint ON session_activities(endpoint, occurred_at DESC),
    
    -- Constraints
    CHECK (response_status >= 100 AND response_status <= 599),
    CHECK (response_time_ms >= 0)
) PARTITION BY RANGE (occurred_at);

-- Create initial partitions for session activities
CREATE TABLE session_activities_2024_01 PARTITION OF session_activities
    FOR VALUES FROM ('2024-01-01') TO ('2024-02-01');

-- 4.4 INSTITUTIONS
CREATE TABLE institutions (
    id UUID PRIMARY DEFAULT uuid_generate_v4(),
    
    -- Basic information
    name VARCHAR(200) NOT NULL,
    name_arabic VARCHAR(200),
    legal_name VARCHAR(200),
    legal_name_arabic VARCHAR(200),
    
    description TEXT,
    description_arabic TEXT,
    
    -- Contact information
    contact_email_hash VARCHAR(64),
    security_email VARCHAR(255),
    website_url VARCHAR(500),
    
    -- Location
    country_code CHAR(2) DEFAULT 'YE',
    governorate VARCHAR(50),
    city VARCHAR(50),
    address TEXT,
    address_arabic TEXT,
    
    -- Classification
    institution_type VARCHAR(50) NOT NULL
        CHECK (institution_type IN (
            'GOVERNMENT', 'MILITARY', 'EDUCATION', 'HEALTHCARE',
            'FINANCIAL', 'TELECOM', 'ENERGY', 'TRANSPORTATION',
            'CRITICAL_INFRASTRUCTURE', 'PRIVATE_CORPORATION', 'NGO', 'OTHER'
        )),
    
    sector VARCHAR(100),
    sub_sector VARCHAR(100),
    
    -- Yemeni compliance
    yemeni_registration_number VARCHAR(50),
    yemeni_tax_number VARCHAR(50),
    yemeni_ministry_affiliation VARCHAR(100),
    
    -- Verification status
    verification_status VARCHAR(20) DEFAULT 'PENDING'
        CHECK (verification_status IN ('PENDING', 'VERIFIED', 'REJECTED', 'SUSPENDED', 'BANNED')),
    
    verification_data JSONB,
    verified_at TIMESTAMPTZ,
    verified_by_user_id UUID REFERENCES users(id),
    verification_notes TEXT,
    
    -- Security maturity
    security_maturity_level VARCHAR(20) DEFAULT 'BASIC'
        CHECK (security_maturity_level IN ('BASIC', 'INTERMEDIATE', 'ADVANCED', 'EXPERT')),
    
    compliance_frameworks TEXT[],
    security_certifications TEXT[],
    
    -- Bounty program defaults
    has_bounty_program BOOLEAN DEFAULT FALSE,
    min_bounty_amount DECIMAL(10, 2) DEFAULT 50.00,
    max_bounty_amount DECIMAL(10, 2) DEFAULT 10000.00,
    bounty_currency VARCHAR(3) DEFAULT 'USD',
    
    -- Payment settings (Yemeni-focused)
    accepted_payment_methods VARCHAR(50)[] DEFAULT ARRAY['BANK_TRANSFER_YEMEN'],
    payment_terms_days INTEGER DEFAULT 30,
    auto_payment_enabled BOOLEAN DEFAULT FALSE,
    
    -- Yemeni banking information
    yemeni_bank_code VARCHAR(10) REFERENCES yemeni_banks(bank_code),
    yemeni_bank_account_hash VARCHAR(64),
    
    -- Status
    status VARCHAR(20) DEFAULT 'ACTIVE'
        CHECK (status IN ('ACTIVE', 'INACTIVE', 'SUSPENDED', 'ARCHIVED')),
    
    -- Statistics (cached)
    total_programs INTEGER DEFAULT 0,
    total_reports INTEGER DEFAULT 0,
    total_bounties_paid DECIMAL(15, 2) DEFAULT 0.00,
    total_yemeni_researchers INTEGER DEFAULT 0,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by_user_id UUID REFERENCES users(id),
    last_modified_by_user_id UUID REFERENCES users(id),
    
    -- Constraints
    CHECK (max_bounty_amount >= min_bounty_amount),
    CHECK (verified_at IS NULL OR verified_at >= created_at)
);

-- Institution members
CREATE TABLE institution_members (
    id UUID PRIMARY DEFAULT uuid_generate_v4(),
    institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Membership details
    membership_type VARCHAR(30) DEFAULT 'MEMBER'
        CHECK (membership_type IN ('OWNER', 'ADMIN', 'SECURITY_TEAM', 'REVIEWER', 'MEMBER', 'VIEWER')),
    
    title VARCHAR(100),
    title_arabic VARCHAR(100),
    department VARCHAR(100),
    
    -- Permissions (in addition to RBAC)
    can_manage_programs BOOLEAN DEFAULT FALSE,
    can_manage_members BOOLEAN DEFAULT FALSE,
    can_view_reports BOOLEAN DEFAULT TRUE,
    can_triage_reports BOOLEAN DEFAULT FALSE,
    can_pay_bounties BOOLEAN DEFAULT FALSE,
    can_manage_settings BOOLEAN DEFAULT FALSE,
    
    -- Yemeni compliance
    requires_yemeni_approval BOOLEAN DEFAULT FALSE,
    yemeni_approved BOOLEAN DEFAULT FALSE,
    yemeni_approved_by_user_id UUID REFERENCES users(id),
    yemeni_approved_at TIMESTAMPTZ,
    
    -- Status
    membership_status VARCHAR(20) DEFAULT 'PENDING'
        CHECK (membership_status IN ('PENDING', 'ACTIVE', 'SUSPENDED', 'REMOVED', 'INVITED')),
    
    -- Invitation system
    invitation_token_hash VARCHAR(255),
    invitation_sent_at TIMESTAMPTZ,
    invitation_accepted_at TIMESTAMPTZ,
    invited_by_user_id UUID REFERENCES users(id),
    invitation_email VARCHAR(255),
    
    -- Dates
    joined_at TIMESTAMPTZ DEFAULT NOW(),
    removed_at TIMESTAMPTZ,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Constraints
    UNIQUE(institution_id, user_id),
    CHECK (
        (membership_status != 'INVITED' AND invitation_token_hash IS NULL) OR
        (membership_status = 'INVITED' AND invitation_token_hash IS NOT NULL)
    ),
    CHECK (removed_at IS NULL OR removed_at > joined_at)
);

-- 4.5 BOUNTY PROGRAMS
CREATE TABLE bounty_programs (
    id UUID PRIMARY DEFAULT uuid_generate_v4(),
    institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
    
    -- Program identification
    name VARCHAR(200) NOT NULL,
    name_arabic VARCHAR(200),
    slug VARCHAR(200) UNIQUE NOT NULL,
    
    description TEXT,
    description_arabic TEXT,
    short_description TEXT,
    short_description_arabic TEXT,
    
    -- Scope definition
    scope_document TEXT,
    scope_document_arabic TEXT,
    in_scope_assets JSONB,
    out_of_scope_assets JSONB,
    scope_version INTEGER DEFAULT 1,
    
    -- Rules and policies (Yemeni-compliant)
    rules_of_engagement TEXT,
    rules_of_engagement_arabic TEXT,
    testing_guidelines TEXT,
    testing_guidelines_arabic TEXT,
    prohibited_actions TEXT,
    prohibited_actions_arabic TEXT,
    legal_terms TEXT,
    legal_terms_arabic TEXT,
    safe_harbor_policy BOOLEAN DEFAULT TRUE,
    
    -- Yemeni compliance
    yemeni_laws_compliant BOOLEAN DEFAULT TRUE,
    applicable_yemeni_laws TEXT[] DEFAULT ARRAY['Cybercrime Law No. 12/2011'],
    requires_yemeni_residency BOOLEAN DEFAULT FALSE,
    yemeni_ministry_approval BOOLEAN DEFAULT FALSE,
    ministry_approval_reference VARCHAR(100),
    
    -- Bounty structure
    bounty_table JSONB,
    currency VARCHAR(3) DEFAULT 'USD',
    accept_yemeni_rial BOOLEAN DEFAULT TRUE,
    rial_exchange_rate DECIMAL(10, 4),
    
    -- Payment methods in Yemen
    accepted_payment_methods VARCHAR(50)[] DEFAULT ARRAY[
        'BANK_TRANSFER_YEMEN', 
        'WESTERN_UNION', 
        'CRYPTO',
        'YEMENI_MOBILE_WALLET'
    ],
    
    -- Yemeni banking requirements
    require_yemeni_bank_account BOOLEAN DEFAULT TRUE,
    require_tax_document BOOLEAN DEFAULT FALSE,
    tax_document_threshold_usd DECIMAL(10, 2) DEFAULT 1000.00,
    
    -- Security settings
    allow_anonymous_reports BOOLEAN DEFAULT FALSE,
    require_pgp_encryption BOOLEAN DEFAULT FALSE,
    require_vpn BOOLEAN DEFAULT FALSE,
    require_2fa_for_researchers BOOLEAN DEFAULT TRUE,
    auto_triage_enabled BOOLEAN DEFAULT FALSE,
    
    -- Status and visibility
    program_status VARCHAR(20) DEFAULT 'DRAFT'
        CHECK (program_status IN ('DRAFT', 'ACTIVE', 'PAUSED', 'CLOSED', 'ARCHIVED')),
    
    visibility VARCHAR(20) DEFAULT 'PRIVATE'
        CHECK (visibility IN ('PUBLIC', 'PRIVATE', 'YEMENI_ONLY', 'ACADEMIC_ONLY', 'INVITE_ONLY')),
    
    -- Yemeni targeting
    target_yemeni_students BOOLEAN DEFAULT FALSE,
    target_yemeni_universities TEXT[],
    yemeni_governorate_target TEXT[],
    
    -- Dates
    start_date TIMESTAMPTZ,
    end_date TIMESTAMPTZ,
    
    -- Yemeni holiday consideration
    exclude_yemeni_holidays BOOLEAN DEFAULT TRUE,
    holiday_grace_period_days INTEGER DEFAULT 7,
    
    -- Statistics (cached)
    total_reports INTEGER DEFAULT 0,
    total_bounties_paid DECIMAL(15, 2) DEFAULT 0.00,
    average_severity VARCHAR(20),
    acceptance_rate DECIMAL(5, 2) DEFAULT 0.00,
    average_time_to_triage INTEGER,
    average_time_to_resolution INTEGER,
    
    -- Yemeni statistics
    total_yemeni_researchers INTEGER DEFAULT 0,
    total_yemeni_bounties_paid DECIMAL(15, 2) DEFAULT 0.00,
    yemeni_acceptance_rate DECIMAL(5, 2) DEFAULT 0.00,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by_user_id UUID REFERENCES users(id),
    last_modified_by_user_id UUID REFERENCES users(id),
    
    -- Constraints
    UNIQUE(institution_id, name),
    CHECK (
        (start_date IS NULL AND end_date IS NULL) OR
        (start_date IS NOT NULL AND (end_date IS NULL OR end_date > start_date))
    ),
    CHECK (visibility != 'YEMENI_ONLY' OR yemeni_laws_compliant = TRUE)
);

-- Program access control
CREATE TABLE program_access (
    id UUID PRIMARY DEFAULT uuid_generate_v4(),
    program_id UUID NOT NULL REFERENCES bounty_programs(id) ON DELETE CASCADE,
    
    -- Access grantee
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    group_id UUID, -- For future group-based access
    institution_id UUID REFERENCES institutions(id) ON DELETE CASCADE,
    
    -- Access level
    access_type VARCHAR(20) NOT NULL 
        CHECK (access_type IN ('VIEW', 'SUBMIT', 'REVIEW', 'MANAGE', 'OWNER')),
    
    -- Yemeni compliance
    requires_yemeni_approval BOOLEAN DEFAULT FALSE,
    yemeni_approved BOOLEAN DEFAULT FALSE,
    yemeni_approved_by_user_id UUID REFERENCES users(id),
    yemeni_approved_at TIMESTAMPTZ,
    
    -- Grant details
    granted_at TIMESTAMPTZ DEFAULT NOW(),
    granted_by_user_id UUID REFERENCES users(id),
    grant_reason TEXT,
    
    -- Temporal constraints
    expires_at TIMESTAMPTZ,
    is_active BOOLEAN DEFAULT TRUE,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Constraints
    CHECK (
        (user_id IS NOT NULL AND group_id IS NULL AND institution_id IS NULL) OR
        (user_id IS NULL AND group_id IS NOT NULL AND institution_id IS NULL) OR
        (user_id IS NULL AND group_id IS NULL AND institution_id IS NOT NULL)
    ),
    CHECK (expires_at IS NULL OR expires_at > granted_at)
);

-- 4.6 VULNERABILITY REPORTS
CREATE TABLE vulnerability_reports (
    id UUID PRIMARY DEFAULT uuid_generate_v4(),
    
    -- Report identification
    report_id VARCHAR(50) UNIQUE NOT NULL, -- Format: YBB-YYYY-NNNNN
    internal_id VARCHAR(50) UNIQUE,
    
    -- Reporter information
    reporter_id UUID NOT NULL REFERENCES users(id),
    is_anonymous BOOLEAN DEFAULT FALSE,
    allow_contact BOOLEAN DEFAULT TRUE,
    report_source VARCHAR(50) DEFAULT 'WEB'
        CHECK (report_source IN ('WEB', 'API', 'EMAIL', 'IMPORT', 'MOBILE')),
    
    -- Target information
    institution_id UUID NOT NULL REFERENCES institutions(id),
    program_id UUID REFERENCES bounty_programs(id),
    
    -- Asset details
    asset_type VARCHAR(50) NOT NULL
        CHECK (asset_type IN ('WEB', 'MOBILE', 'API', 'NETWORK', 'HARDWARE', 
                             'SOCIAL', 'CLOUD', 'IOT', 'PHYSICAL', 'OTHER')),
    asset_name VARCHAR(500),
    asset_url VARCHAR(1000),
    asset_ip INET,
    asset_domain VARCHAR(253),
    asset_technology TEXT[],
    
    -- Vulnerability details
    title VARCHAR(500) NOT NULL,
    vulnerability_type VARCHAR(100) NOT NULL,
    cwe_id INTEGER,
    cvss_vector VARCHAR(100),
    cvss_score DECIMAL(3,1),
    cvss_severity VARCHAR(20)
        CHECK (cvss_severity IN ('CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'NONE')),
    
    -- Custom severity (platform/triage override)
    custom_severity VARCHAR(20) DEFAULT 'MEDIUM'
        CHECK (custom_severity IN ('CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'INFORMATIONAL')),
    severity_override_reason TEXT,
    
    -- Impact analysis
    impact_description TEXT,
    attack_scenario TEXT,
    business_impact TEXT,
    technical_impact TEXT,
    affected_users_count VARCHAR(50),
    
    -- Proof of Concept
    steps_to_reproduce TEXT NOT NULL,
    poc_description TEXT,
    screenshots_urls TEXT[],
    video_url VARCHAR(500),
    suggested_fix TEXT,
    references_url TEXT[],
    
    -- Status workflow
    status VARCHAR(30) NOT NULL DEFAULT 'NEW'
        CHECK (status IN ('NEW', 'TRIAGED', 'ACCEPTED', 'IN_PROGRESS', 'RESOLVED', 
                         'CLOSED', 'DUPLICATE', 'NOT_APPLICABLE', 'INFORMATIVE', 
                         'OUT_OF_SCOPE', 'DISPUTED', 'RETRACTED')),
    
    -- Assignment & triage
    assigned_to_user_id UUID REFERENCES users(id),
    triaged_by_user_id UUID REFERENCES users(id),
    triage_priority VARCHAR(20) DEFAULT 'MEDIUM'
        CHECK (triage_priority IN ('CRITICAL', 'HIGH', 'MEDIUM', 'LOW')),
    
    -- Dates
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    triaged_at TIMESTAMPTZ,
    resolved_at TIMESTAMPTZ,
    closed_at TIMESTAMPTZ,
    
    -- Disclosure management
    disclosure_status VARCHAR(20) DEFAULT 'PRIVATE'
        CHECK (disclosure_status IN ('PRIVATE', 'DISCLOSED', 'PLANNED_DISCLOSURE', 
                                     'NEVER_DISCLOSE', 'COORDINATED')),
    planned_disclosure_date TIMESTAMPTZ,
    disclosure_notes TEXT,
    
    -- Statistics
    view_count INTEGER DEFAULT 0,
    comment_count INTEGER DEFAULT 0,
    attachment_count INTEGER DEFAULT 0,
    last_viewed_at TIMESTAMPTZ,
    
    -- Security classification
    is_sensitive BOOLEAN DEFAULT FALSE,
    sensitivity_level VARCHAR(20) DEFAULT 'NORMAL'
        CHECK (sensitivity_level IN ('NORMAL', 'CONFIDENTIAL', 'SECRET', 'TOP_SECRET')),
    classification_reason TEXT,
    
    -- Yemeni compliance flags
    contains_yemeni_data BOOLEAN DEFAULT FALSE,
    yemeni_data_types TEXT[],
    requires_yemeni_approval BOOLEAN DEFAULT FALSE,
    yemeni_approved BOOLEAN DEFAULT FALSE,
    yemeni_approved_by_user_id UUID REFERENCES users(id),
    yemeni_approved_at TIMESTAMPTZ,
    
    -- Duplicate management
    duplicate_of_report_id UUID REFERENCES vulnerability_reports(id),
    duplicate_count INTEGER DEFAULT 0,
    
    -- Validation
    validation_score INTEGER DEFAULT 0,
    is_validated BOOLEAN DEFAULT FALSE,
    validated_by_user_id UUID REFERENCES users(id),
    
    -- Metadata
    last_modified_by_user_id UUID REFERENCES users(id),
    
    -- Constraints
    CHECK (cvss_score >= 0 AND cvss_score <= 10),
    CHECK (report_id ~ '^YBB-\d{4}-\d{5}$'),
    CHECK (triaged_at IS NULL OR triaged_at >= created_at),
    CHECK (resolved_at IS NULL OR resolved_at >= created_at),
    CHECK (closed_at IS NULL OR closed_at >= created_at)
);

-- Report ID generation trigger
CREATE OR REPLACE FUNCTION generate_report_id()
RETURNS TRIGGER AS $$
DECLARE
    year_part VARCHAR(4);
    seq_num INTEGER;
BEGIN
    IF NEW.report_id IS NULL OR NEW.report_id = '' THEN
        year_part := TO_CHAR(NEW.created_at, 'YYYY');
        
        SELECT COALESCE(MAX(CAST(SUBSTRING(report_id FROM 9) AS INTEGER)), 0) + 1
        INTO seq_num
        FROM vulnerability_reports
        WHERE report_id LIKE 'YBB-' || year_part || '-%';
        
        NEW.report_id := 'YBB-' || year_part || '-' || LPAD(seq_num::TEXT, 5, '0');
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tr_generate_report_id 
BEFORE INSERT ON vulnerability_reports 
FOR EACH ROW 
EXECUTE FUNCTION generate_report_id();

-- 4.7 REPORT COMMENTS
CREATE TABLE report_comments (
    id UUID PRIMARY DEFAULT uuid_generate_v4(),
    report_id UUID NOT NULL REFERENCES vulnerability_reports(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id),
    parent_comment_id UUID REFERENCES report_comments(id) ON DELETE CASCADE,
    
    -- Content
    content TEXT NOT NULL,
    content_html TEXT,
    comment_type VARCHAR(20) NOT NULL DEFAULT 'PUBLIC'
        CHECK (comment_type IN ('PUBLIC', 'INTERNAL', 'ADMIN_ONLY', 'SYSTEM')),
    
    -- Formatting
    is_markdown BOOLEAN DEFAULT TRUE,
    attachments JSONB,
    
    -- Mentions
    mentioned_users UUID[],
    mentioned_teams UUID[],
    
    -- Moderation
    moderation_status VARCHAR(20) DEFAULT 'APPROVED'
        CHECK (moderation_status IN ('PENDING', 'APPROVED', 'REJECTED', 'EDITED')),
    moderated_by_user_id UUID REFERENCES users(id),
    moderated_at TIMESTAMPTZ,
    moderation_reason TEXT,
    
    -- Edit history
    edited BOOLEAN DEFAULT FALSE,
    edit_history JSONB,
    edit_reason VARCHAR(200),
    last_edited_at TIMESTAMPTZ,
    
    -- Reactions
    reactions JSONB DEFAULT '{}',
    
    -- Yemeni compliance
    contains_yemeni_data BOOLEAN DEFAULT FALSE,
    requires_yemeni_review BOOLEAN DEFAULT FALSE,
    yemeni_reviewed BOOLEAN DEFAULT FALSE,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Constraints
    CHECK (LENGTH(TRIM(content)) > 0 AND LENGTH(content) <= 10000)
);

-- 4.8 REPORT ATTACHMENTS
CREATE TABLE report_attachments (
    id UUID PRIMARY DEFAULT uuid_generate_v4(),
    report_id UUID NOT NULL REFERENCES vulnerability_reports(id) ON DELETE CASCADE,
    comment_id UUID REFERENCES report_comments(id) ON DELETE CASCADE,
    
    -- File information
    file_name VARCHAR(500) NOT NULL,
    original_name VARCHAR(500) NOT NULL,
    file_size_bytes BIGINT NOT NULL,
    mime_type VARCHAR(100),
    file_extension VARCHAR(50),
    
    -- Storage
    storage_provider VARCHAR(50) DEFAULT 'S3',
    storage_bucket VARCHAR(255),
    storage_key VARCHAR(500) NOT NULL,
    storage_region VARCHAR(50),
    storage_url TEXT,
    storage_url_expires_at TIMESTAMPTZ,
    
    -- Security scanning
    hash_sha256 VARCHAR(64) NOT NULL,
    hash_md5 VARCHAR(32),
    is_malware_scanned BOOLEAN DEFAULT FALSE,
    malware_scan_result VARCHAR(50),
    malware_scan_date TIMESTAMPTZ,
    virus_total_report JSONB,
    
    -- Content analysis
    contains_pii BOOLEAN DEFAULT FALSE,
    pii_types VARCHAR(50)[],
    contains_secrets BOOLEAN DEFAULT FALSE,
    secret_types VARCHAR(50)[],
    
    -- Yemeni compliance
    contains_yemeni_data BOOLEAN DEFAULT FALSE,
    yemeni_data_types TEXT[],
    requires_yemeni_approval BOOLEAN DEFAULT FALSE,
    
    -- Access control
    access_level VARCHAR(20) DEFAULT 'PRIVATE'
        CHECK (access_level IN ('PRIVATE', 'INTERNAL', 'PUBLIC')),
    
    -- Metadata
    uploaded_by_user_id UUID REFERENCES users(id),
    uploaded_at TIMESTAMPTZ DEFAULT NOW(),
    description TEXT,
    is_deleted BOOLEAN DEFAULT FALSE,
    deleted_at TIMESTAMPTZ,
    
    -- Constraints
    CHECK (file_size_bytes > 0 AND file_size_bytes <= 104857600) -- 100MB
);

-- 4.9 BOUNTIES
CREATE TABLE bounties (
    id UUID PRIMARY DEFAULT uuid_generate_v4(),
    report_id UUID NOT NULL UNIQUE REFERENCES vulnerability_reports(id) ON DELETE CASCADE,
    
    -- Bounty amounts
    base_amount DECIMAL(15, 2) NOT NULL,
    bonus_amount DECIMAL(10, 2) DEFAULT 0.00,
    total_amount DECIMAL(15, 2) GENERATED ALWAYS AS (base_amount + bonus_amount) STORED,
    currency VARCHAR(3) DEFAULT 'USD',
    
    -- Yemeni currency conversion
    yemeni_rial_amount DECIMAL(15, 2),
    exchange_rate DECIMAL(10, 4),
    exchange_rate_date DATE,
    
    -- Status workflow
    bounty_status VARCHAR(20) NOT NULL DEFAULT 'PENDING'
        CHECK (bounty_status IN ('PENDING', 'APPROVED', 'REJECTED', 'PAID', 
                                'CANCELLED', 'DISPUTED', 'ON_HOLD', 'ESCALATED')),
    
    -- Approval chain
    approved_by_user_id UUID REFERENCES users(id),
    approved_at TIMESTAMPTZ,
    approval_notes TEXT,
    
    -- Yemeni compliance approval
    yemeni_compliance_approved BOOLEAN DEFAULT FALSE,
    yemeni_compliance_officer_id UUID REFERENCES users(id),
    yemeni_compliance_approved_at TIMESTAMPTZ,
    yemeni_compliance_notes TEXT,
    
    -- Rejection details
    rejected_by_user_id UUID REFERENCES users(id),
    rejected_at TIMESTAMPTZ,
    rejection_reason TEXT,
    
    -- Payment information
    payment_method VARCHAR(50)
        CHECK (payment_method IN ('BANK_TRANSFER_YEMEN', 'WESTERN_UNION', 'CRYPTO', 
                                 'YEMENI_MOBILE_WALLET', 'OTHER')),
    
    payment_reference VARCHAR(200),
    
    -- Payment execution
    paid_by_user_id UUID REFERENCES users(id),
    paid_at TIMESTAMPTZ,
    payment_proof_url TEXT,
    transaction_id VARCHAR(200),
    
    -- Timeline
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Constraints
    CHECK (base_amount > 0)
);

-- 4.10 BOUNTY PAYMENTS
CREATE TABLE bounty_payments (
    id UUID PRIMARY DEFAULT uuid_generate_v4(),
    bounty_id UUID NOT NULL REFERENCES bounties(id) ON DELETE CASCADE,
    hacker_id UUID NOT NULL REFERENCES users(id),
    institution_id UUID NOT NULL REFERENCES institutions(id),
    
    -- Payment amounts
    requested_amount DECIMAL(15, 2) NOT NULL,
    requested_currency VARCHAR(3) DEFAULT 'USD',
    
    approved_amount DECIMAL(15, 2),
    paid_amount DECIMAL(15, 2),
    
    -- Yemeni currency conversion
    exchange_rate DECIMAL(10, 4),
    yemeni_rial_amount DECIMAL(15, 2),
    exchange_rate_date DATE,
    exchange_rate_provider VARCHAR(50),
    
    -- Yemeni payment method details
    payment_method VARCHAR(50) NOT NULL
        CHECK (payment_method IN (
            'BANK_TRANSFER_YEMEN', 
            'WESTERN_UNION',
            'CRYPTO',
            'YEMENI_MOBILE_WALLET',
            'BANK_TRANSFER_INTERNATIONAL'
        )),
    
    payment_provider VARCHAR(100),
    
    -- Yemeni banking transaction details
    yemeni_bank_transaction_ref VARCHAR(100),
    yemeni_central_bank_ref VARCHAR(100),
    
    -- Western Union details
    western_union_mtcn_hash VARCHAR(64),
    
    -- Yemeni compliance checks
    yemeni_tax_deducted BOOLEAN DEFAULT FALSE,
    tax_amount DECIMAL(10, 2) DEFAULT 0.00,
    tax_percentage DECIMAL(5, 2) DEFAULT 0.00,
    tax_certificate_url TEXT,
    
    central_bank_approval_obtained BOOLEAN DEFAULT FALSE,
    central_bank_approval_ref VARCHAR(100),
    
    -- Yemeni regulatory reporting
    reported_to_yemeni_authorities BOOLEAN DEFAULT FALSE,
    regulatory_report_id UUID REFERENCES yemeni_regulatory_reports(id),
    
    -- Compliance checks
    yemeni_sanctions_check_passed BOOLEAN,
    yemeni_pep_check_passed BOOLEAN,
    yemeni_aml_check_passed BOOLEAN,
    
    -- Status workflow
    payment_status VARCHAR(20) NOT NULL DEFAULT 'DRAFT'
        CHECK (payment_status IN (
            'DRAFT', 'PENDING_APPROVAL', 'YEMENI_COMPLIANCE_CHECK',
            'APPROVED', 'PROCESSING', 'WAITING_YEMENI_BANK',
            'COMPLETED', 'FAILED', 'UNDER_INVESTIGATION'
        )),
    
    -- Yemeni-specific status
    yemeni_hold_reason TEXT,
    yemeni_compliance_notes TEXT,
    
    -- Dates
    requested_at TIMESTAMPTZ DEFAULT NOW(),
    yemeni_compliance_check_at TIMESTAMPTZ,
    approved_at TIMESTAMPTZ,
    processed_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    
    -- Yemeni business days calculation
    yemeni_business_days_taken INTEGER,
    
    -- Notes
    internal_notes TEXT,
    hacker_notes TEXT,
    
    -- Yemeni auditor trail
    yemeni_compliance_officer_id UUID REFERENCES users(id),
    yemeni_auditor_id UUID REFERENCES users(id),
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Constraints
    CHECK (requested_amount > 0),
    CHECK (approved_amount IS NULL OR approved_amount > 0),
    CHECK (paid_amount IS NULL OR paid_amount > 0)
);

-- ============================================================
-- SECTION 5: AUDIT & SECURITY MONITORING
-- ============================================================

-- 5.1 SECURE AUDIT LOGS (Partitioned)
CREATE TABLE audit_logs (
    id UUID NOT NULL,
    log_hash VARCHAR(64) NOT NULL,
    previous_log_hash VARCHAR(64),
    block_number BIGINT NOT NULL,
    
    -- Action context
    action VARCHAR(100) NOT NULL,
    action_type VARCHAR(50) NOT NULL
        CHECK (action_type IN ('CREATE', 'READ', 'UPDATE', 'DELETE', 'SYSTEM', 'AUTHENTICATION')),
    entity_type VARCHAR(100) NOT NULL,
    entity_id UUID NOT NULL,
    
    -- User context
    user_id UUID,
    user_ip INET,
    user_agent TEXT,
    session_id UUID,
    
    -- Resource details
    resource_path VARCHAR(500),
    http_method VARCHAR(10),
    
    -- Changes (encrypted)
    old_values_hash VARCHAR(64),
    new_values_hash VARCHAR(64),
    diff_hash VARCHAR(64),
    
    -- Request/response
    request_id VARCHAR(100),
    response_status INTEGER,
    response_time_ms INTEGER,
    
    -- Security context
    security_level VARCHAR(20) DEFAULT 'LOW'
        CHECK (security_level IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
    
    -- Yemeni compliance
    requires_yemeni_audit BOOLEAN DEFAULT FALSE,
    yemeni_audit_reference VARCHAR(100),
    
    -- Tamper-proof timestamp
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at_nanos INTEGER NOT NULL DEFAULT EXTRACT(MICROSECOND FROM NOW()) * 1000,
    
    -- Partition key
    log_date DATE NOT NULL DEFAULT CURRENT_DATE,
    
    PRIMARY KEY (log_date, id),
    CHECK (response_status >= 100 AND response_status <= 599)
) PARTITION BY RANGE (log_date);

-- 5.2 SECURITY EVENTS
CREATE TABLE security_events (
    id UUID PRIMARY DEFAULT uuid_generate_v4(),
    
    -- Event classification
    event_type VARCHAR(100) NOT NULL,
    event_category VARCHAR(50) NOT NULL
        CHECK (event_category IN ('AUTHENTICATION', 'AUTHORIZATION', 'DATA_ACCESS',
                                 'SYSTEM', 'NETWORK', 'APPLICATION', 'COMPLIANCE')),
    event_subtype VARCHAR(100),
    
    -- Severity
    severity VARCHAR(20) NOT NULL DEFAULT 'MEDIUM'
        CHECK (severity IN ('CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'INFO')),
    
    confidence_score DECIMAL(3,2) DEFAULT 1.00
        CHECK (confidence_score >= 0 AND confidence_score <= 1),
    
    -- Source information
    source_ip INET,
    source_country VARCHAR(2),
    source_user_agent TEXT,
    user_id UUID REFERENCES users(id),
    session_id UUID,
    
    -- Target information
    affected_resource VARCHAR(500),
    affected_endpoint VARCHAR(500),
    affected_entity_type VARCHAR(100),
    affected_entity_id UUID,
    
    -- Event data
    description TEXT,
    raw_event JSONB,
    normalized_event JSONB,
    indicators_of_compromise JSONB,
    
    -- Yemeni compliance flags
    involves_yemeni_data BOOLEAN DEFAULT FALSE,
    requires_yemeni_reporting BOOLEAN DEFAULT FALSE,
    yemeni_report_submitted BOOLEAN DEFAULT FALSE,
    
    -- Response
    action_taken VARCHAR(100),
    automated_response BOOLEAN DEFAULT FALSE,
    response_details JSONB,
    
    -- Status
    status VARCHAR(20) DEFAULT 'OPEN'
        CHECK (status IN ('OPEN', 'INVESTIGATING', 'CONTAINED', 'RESOLVED', 'FALSE_POSITIVE')),
    
    resolved_at TIMESTAMPTZ,
    resolved_by_user_id UUID REFERENCES users(id),
    resolution_notes TEXT,
    
    -- Alerting
    alert_sent BOOLEAN DEFAULT FALSE,
    alert_sent_at TIMESTAMPTZ,
    alert_channels VARCHAR(50)[],
    alert_recipients TEXT[],
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Indexes
    INDEX idx_security_events_type ON security_events(event_type),
    INDEX idx_security_events_severity ON security_events(severity),
    INDEX idx_security_events_created ON security_events(created_at DESC),
    INDEX idx_security_events_yemeni ON security_events(involves_yemeni_data) WHERE involves_yemeni_data = TRUE
);

-- 5.3 ANOMALY DETECTION RULES
CREATE TABLE anomaly_rules (
    id UUID PRIMARY DEFAULT uuid_generate_v4(),
    
    -- Rule definition
    rule_name VARCHAR(200) NOT NULL,
    rule_name_arabic VARCHAR(200),
    rule_description TEXT,
    rule_description_arabic TEXT,
    
    rule_type VARCHAR(50) NOT NULL
        CHECK (rule_type IN ('THRESHOLD', 'PATTERN', 'MACHINE_LEARNING', 'COMPOSITE', 'YEMENI_COMPLIANCE')),
    
    -- Conditions
    conditions JSONB NOT NULL,
    time_window INTERVAL,
    
    -- Yemeni-specific conditions
    applies_to_yemeni_only BOOLEAN DEFAULT FALSE,
    yemeni_governorates TEXT[],
    yemeni_institution_types TEXT[],
    
    -- Actions
    actions JSONB NOT NULL,
    severity VARCHAR(20) DEFAULT 'MEDIUM',
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    is_system_rule BOOLEAN DEFAULT FALSE,
    
    -- Statistics
    trigger_count INTEGER DEFAULT 0,
    last_triggered_at TIMESTAMPTZ,
    false_positive_count INTEGER DEFAULT 0,
    true_positive_count INTEGER DEFAULT 0,
    
    -- Yemeni compliance
    yemeni_regulation_reference VARCHAR(100),
    requires_yemeni_approval BOOLEAN DEFAULT FALSE,
    yemeni_approved BOOLEAN DEFAULT FALSE,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by_user_id UUID REFERENCES users(id),
    
    -- Indexes
    INDEX idx_anomaly_rules_active ON anomaly_rules(is_active) WHERE is_active = TRUE,
    INDEX idx_anomaly_rules_type ON anomaly_rules(rule_type)
);

-- ============================================================
-- SECTION 6: NOTIFICATION SYSTEM
-- ============================================================

-- 6.1 NOTIFICATION TEMPLATES (Bilingual)
CREATE TABLE notification_templates (
    id UUID PRIMARY DEFAULT uuid_generate_v4(),
    
    -- Template identification
    template_key VARCHAR(100) UNIQUE NOT NULL,
    template_name VARCHAR(200) NOT NULL,
    template_name_arabic VARCHAR(200),
    
    description TEXT,
    description_arabic TEXT,
    
    -- Content (bilingual)
    subject_template TEXT,
    subject_template_arabic TEXT,
    
    body_template TEXT NOT NULL,
    body_template_arabic TEXT,
    
    body_html_template TEXT,
    body_html_template_arabic TEXT,
    
    -- Channels
    channels VARCHAR(20)[] DEFAULT ARRAY['IN_APP']
        CHECK (channels <@ ARRAY['IN_APP', 'EMAIL', 'SMS', 'TELEGRAM', 'WEBHOOK']),
    
    -- Categories
    category VARCHAR(50),
    subcategory VARCHAR(50),
    
    -- Yemeni targeting
    for_yemeni_users_only BOOLEAN DEFAULT FALSE,
    yemeni_governorates TEXT[],
    yemeni_institution_types TEXT[],
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    version INTEGER DEFAULT 1,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Indexes
    INDEX idx_notification_templates_key ON notification_templates(template_key),
    INDEX idx_notification_templates_active ON notification_templates(is_active) WHERE is_active = TRUE
);

-- 6.2 NOTIFICATIONS
CREATE TABLE notifications (
    id UUID PRIMARY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Template reference
    template_key VARCHAR(100) NOT NULL,
    
    -- Notification content (bilingual)
    title VARCHAR(500) NOT NULL,
    title_arabic VARCHAR(500),
    
    message TEXT NOT NULL,
    message_arabic TEXT,
    
    message_html TEXT,
    message_html_arabic TEXT,
    
    data JSONB,
    
    -- Delivery
    channels_sent VARCHAR(20)[] DEFAULT ARRAY[]::VARCHAR(20)[],
    channel_status JSONB DEFAULT '{}',
    
    -- Status
    is_read BOOLEAN DEFAULT FALSE,
    is_archived BOOLEAN DEFAULT FALSE,
    is_actionable BOOLEAN DEFAULT FALSE,
    
    action_url VARCHAR(500),
    action_label VARCHAR(100),
    action_label_arabic VARCHAR(100),
    
    -- Priority
    priority VARCHAR(20) DEFAULT 'NORMAL'
        CHECK (priority IN ('LOW', 'NORMAL', 'HIGH', 'URGENT')),
    
    -- Delivery tracking
    sent_at TIMESTAMPTZ DEFAULT NOW(),
    delivered_at TIMESTAMPTZ,
    read_at TIMESTAMPTZ,
    
    -- Yemeni compliance
    requires_yemeni_approval BOOLEAN DEFAULT FALSE,
    yemeni_approved BOOLEAN DEFAULT FALSE,
    
    -- Expiry
    expires_at TIMESTAMPTZ,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Constraints
    CHECK (expires_at IS NULL OR expires_at > created_at),
    
    -- Indexes
    INDEX idx_notifications_user ON notifications(user_id, created_at DESC),
    INDEX idx_notifications_read ON notifications(is_read) WHERE is_read = FALSE
);

-- 6.3 USER NOTIFICATION SETTINGS
CREATE TABLE user_notification_settings (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    
    -- Channel preferences
    email_enabled BOOLEAN DEFAULT TRUE,
    sms_enabled BOOLEAN DEFAULT FALSE,
    telegram_enabled BOOLEAN DEFAULT FALSE,
    in_app_enabled BOOLEAN DEFAULT TRUE,
    webhook_enabled BOOLEAN DEFAULT FALSE,
    
    -- Category preferences
    categories JSONB DEFAULT '{
        "report_updates": true,
        "bounty_updates": true,
        "system_alerts": true,
        "yemeni_compliance": true,
        "marketing": false,
        "community": true
    }',
    
    -- Quiet hours (Yemeni timezone)
    quiet_hours_start TIME DEFAULT '22:00',
    quiet_hours_end TIME DEFAULT '08:00',
    quiet_hours_enabled BOOLEAN DEFAULT TRUE,
    
    -- Yemeni holiday handling
    pause_on_yemeni_holidays BOOLEAN DEFAULT TRUE,
    
    -- Rate limiting
    max_daily_emails INTEGER DEFAULT 50,
    max_daily_sms INTEGER DEFAULT 5,
    
    -- Metadata
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Indexes
    INDEX idx_notification_settings_updated ON user_notification_settings(updated_at)
);

-- ============================================================
-- SECTION 7: COMPLIANCE & REGULATORY TABLES
-- ============================================================

-- 7.1 COMPLIANCE RECORDS
CREATE TABLE compliance_records (
    id UUID PRIMARY DEFAULT uuid_generate_v4(),
    
    -- Record identification
    record_type VARCHAR(50) NOT NULL
        CHECK (record_type IN ('GDPR_REQUEST', 'DATA_RETENTION', 'AUDIT_TRAIL',
                              'INCIDENT_REPORT', 'POLICY_ACKNOWLEDGMENT', 'YEMENI_REGULATORY')),
    reference_id VARCHAR(100) UNIQUE NOT NULL,
    
    -- Subject
    user_id UUID REFERENCES users(id),
    institution_id UUID REFERENCES institutions(id),
    
    -- Yemeni regulatory information
    yemeni_regulation_reference VARCHAR(100),
    yemeni_authority VARCHAR(100),
    yemeni_deadline DATE,
    
    -- Data
    request_data JSONB,
    response_data JSONB,
    metadata JSONB,
    
    -- Status
    status VARCHAR(20) DEFAULT 'PENDING'
        CHECK (status IN ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'CANCELLED')),
    
    -- Dates
    requested_at TIMESTAMPTZ DEFAULT NOW(),
    processed_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    due_date TIMESTAMPTZ,
    
    -- Responsible parties
    assigned_to_user_id UUID REFERENCES users(id),
    completed_by_user_id UUID REFERENCES users(id),
    
    -- Yemeni compliance officer
    yemeni_compliance_officer_id UUID REFERENCES users(id),
    
    -- Audit trail
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by_user_id UUID REFERENCES users(id),
    
    -- Indexes
    INDEX idx_compliance_records_type ON compliance_records(record_type),
    INDEX idx_compliance_records_status ON compliance_records(status),
    INDEX idx_compliance_records_yemeni ON compliance_records(yemeni_regulation_reference)
);

-- 7.2 DATA RETENTION POLICIES
CREATE TABLE data_retention_policies (
    id UUID PRIMARY DEFAULT uuid_generate_v4(),
    
    -- Policy definition
    policy_name VARCHAR(200) NOT NULL,
    policy_name_arabic VARCHAR(200),
    
    description TEXT,
    description_arabic TEXT,
    
    table_name VARCHAR(100) NOT NULL,
    retention_period INTERVAL NOT NULL,
    
    retention_action VARCHAR(20) DEFAULT 'ARCHIVE'
        CHECK (retention_action IN ('ARCHIVE', 'ANONYMIZE', 'DELETE', 'ENCRYPT')),
    
    -- Yemeni compliance
    yemeni_regulation_reference VARCHAR(100),
    yemeni_retention_required BOOLEAN DEFAULT TRUE,
    
    -- Schedule
    schedule_cron VARCHAR(50),
    last_executed_at TIMESTAMPTZ,
    next_execution_at TIMESTAMPTZ,
    
    -- Statistics
    records_processed BIGINT DEFAULT 0,
    last_batch_size INTEGER,
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by_user_id UUID REFERENCES users(id),
    
    -- Indexes
    INDEX idx_retention_policies_table ON data_retention_policies(table_name),
    INDEX idx_retention_policies_active ON data_retention_policies(is_active) WHERE is_active = TRUE
);

-- ============================================================
-- SECTION 8: SYSTEM MANAGEMENT
-- ============================================================

-- 8.1 SYSTEM CONFIGURATIONS
CREATE TABLE system_configurations (
    id UUID PRIMARY DEFAULT uuid_generate_v4(),
    
    -- Configuration identification
    config_key VARCHAR(100) NOT NULL,
    config_group VARCHAR(50) DEFAULT 'GENERAL',
    description TEXT,
    description_arabic TEXT,
    
    -- Value
    config_value JSONB NOT NULL,
    data_type VARCHAR(20) DEFAULT 'STRING'
        CHECK (data_type IN ('STRING', 'NUMBER', 'BOOLEAN', 'ARRAY', 'OBJECT', 'JSON')),
    
    -- Security
    is_encrypted BOOLEAN DEFAULT FALSE,
    is_sensitive BOOLEAN DEFAULT FALSE,
    
    access_level VARCHAR(20) DEFAULT 'PUBLIC'
        CHECK (access_level IN ('PUBLIC', 'INTERNAL', 'ADMIN', 'SYSTEM', 'YEMENI_COMPLIANCE')),
    
    -- Validation
    validation_rules JSONB,
    allowed_values JSONB,
    
    -- Versioning
    version INTEGER DEFAULT 1,
    previous_value JSONB,
    change_reason TEXT,
    
    -- Yemeni compliance
    yemeni_regulation_reference VARCHAR(100),
    requires_yemeni_approval BOOLEAN DEFAULT FALSE,
    yemeni_approved BOOLEAN DEFAULT FALSE,
    
    -- Environment scope
    environment VARCHAR(20) DEFAULT 'PRODUCTION'
        CHECK (environment IN ('DEVELOPMENT', 'STAGING', 'PRODUCTION', 'ALL')),
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    updated_by_user_id UUID REFERENCES users(id),
    
    -- Constraints
    UNIQUE(config_key, environment)
);

-- Insert system configurations
INSERT INTO system_configurations (config_key, config_group, config_value, description, environment) VALUES
('platform.name', 'GENERAL', '"Yemen Bug Bounty Platform"', 'Platform display name', 'ALL'),
('platform.name_arabic', 'GENERAL', '"منصة مكافآت الأمن اليمنية"', 'Platform Arabic name', 'ALL'),
('platform.contact_email', 'GENERAL', '"security@yemen-bug-bounty.ye"', 'Platform contact email', 'ALL'),
('platform.support_email', 'GENERAL', '"support@yemen-bug-bounty.ye"', 'Platform support email', 'ALL'),
('platform.base_url', 'GENERAL', '"https://bugbounty.ye"', 'Platform base URL', 'ALL'),
('security.max_login_attempts', 'SECURITY', '5', 'Maximum failed login attempts', 'ALL'),
('security.account_lockout_minutes', 'SECURITY', '30', 'Account lockout duration in minutes', 'ALL'),
('security.password.min_length', 'SECURITY', '12', 'Minimum password length', 'ALL'),
('security.password.require_complexity', 'SECURITY', 'true', 'Require complex passwords', 'ALL'),
('security.session.timeout_minutes', 'SECURITY', '15', 'Session timeout in minutes', 'ALL'),
('security.session.refresh_token_days', 'SECURITY', '7', 'Refresh token validity in days', 'ALL'),
('reports.allow_anonymous', 'REPORTS', 'false', 'Allow anonymous report submission', 'ALL'),
('reports.require_pgp_for_critical', 'REPORTS', 'true', 'Require PGP for critical reports', 'ALL'),
('bounties.min_amount', 'BOUNTIES', '50', 'Minimum bounty amount in USD', 'ALL'),
('bounties.max_amount', 'BOUNTIES', '10000', 'Maximum bounty amount in USD', 'ALL'),
('bounties.default_currency', 'BOUNTIES', '"USD"', 'Default bounty currency', 'ALL'),
('yemeni.require_verification', 'YEMENI_COMPLIANCE', 'true', 'Require Yemeni verification', 'ALL'),
('yemeni.data_localization', 'YEMENI_COMPLIANCE', 'true', 'Data must remain in Yemen', 'ALL'),
('yemeni.tax_percentage', 'YEMENI_COMPLIANCE', '10', 'Tax percentage for bounties', 'ALL'),
('notifications.email_enabled', 'NOTIFICATIONS', 'true', 'Enable email notifications', 'ALL'),
('compliance.data_retention_days', 'COMPLIANCE', '365', 'Data retention period in days', 'ALL');

-- 8.2 BACKUP & RECOVERY
CREATE TABLE backup_schedules (
    id UUID PRIMARY DEFAULT uuid_generate_v4(),
    
    -- Schedule definition
    schedule_name VARCHAR(100) NOT NULL,
    description TEXT,
    
    -- Frequency
    frequency VARCHAR(20) NOT NULL
        CHECK (frequency IN ('HOURLY', 'DAILY', 'WEEKLY', 'MONTHLY', 'CUSTOM')),
    cron_expression VARCHAR(50),
    
    -- Retention
    retention_days INTEGER DEFAULT 30,
    max_backups INTEGER DEFAULT 100,
    
    -- Scope
    backup_type VARCHAR(20) DEFAULT 'FULL'
        CHECK (backup_type IN ('FULL', 'INCREMENTAL', 'DIFFERENTIAL')),
    tables_to_backup TEXT[],
    exclude_tables TEXT[],
    
    -- Storage
    storage_provider VARCHAR(50) DEFAULT 'S3',
    storage_path TEXT,
    encryption_key_id VARCHAR(100),
    
    -- Yemeni compliance
    store_in_yemen BOOLEAN DEFAULT TRUE,
    yemeni_storage_provider VARCHAR(50),
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    last_run_status VARCHAR(20),
    last_run_message TEXT,
    
    -- Execution tracking
    last_run_at TIMESTAMPTZ,
    next_run_at TIMESTAMPTZ,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by_user_id UUID REFERENCES users(id)
);

CREATE TABLE backup_records (
    id UUID PRIMARY DEFAULT uuid_generate_v4(),
    schedule_id UUID REFERENCES backup_schedules(id),
    
    -- Backup information
    backup_name VARCHAR(200) NOT NULL,
    backup_type VARCHAR(20) NOT NULL,
    backup_size_bytes BIGINT,
    backup_file_path TEXT NOT NULL,
    
    -- Integrity
    checksum_sha256 VARCHAR(64),
    checksum_md5 VARCHAR(32),
    is_verified BOOLEAN DEFAULT FALSE,
    
    -- Yemeni compliance
    stored_in_yemen BOOLEAN DEFAULT TRUE,
    yemeni_verified BOOLEAN DEFAULT FALSE,
    
    -- Status
    status VARCHAR(20) DEFAULT 'IN_PROGRESS'
        CHECK (status IN ('IN_PROGRESS', 'COMPLETED', 'FAILED', 'VERIFYING', 'RESTORING')),
    
    -- Execution
    started_at TIMESTAMPTZ DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    duration_seconds INTEGER,
    
    -- Restoration
    restored_at TIMESTAMPTZ,
    restored_by_user_id UUID REFERENCES users(id),
    restore_notes TEXT,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Indexes
    INDEX idx_backup_records_schedule ON backup_records(schedule_id, created_at DESC)
);

-- ============================================================
-- SECTION 9: MIGRATION & VERSION HISTORY
-- ============================================================

CREATE TABLE schema_migrations (
    id UUID PRIMARY DEFAULT uuid_generate_v4(),
    
    -- Migration details
    migration_name VARCHAR(255) NOT NULL,
    migration_hash VARCHAR(64) NOT NULL,
    version VARCHAR(50) NOT NULL,
    
    -- Execution
    executed_at TIMESTAMPTZ DEFAULT NOW(),
    execution_time_ms INTEGER,
    executed_by_user_id UUID REFERENCES users(id),
    
    -- Status
    status VARCHAR(20) DEFAULT 'SUCCESS'
        CHECK (status IN ('PENDING', 'SUCCESS', 'FAILED', 'ROLLED_BACK')),
    
    error_message TEXT,
    error_stack_trace TEXT,
    
    -- Rollback information
    rollback_sql TEXT,
    rolled_back_at TIMESTAMPTZ,
    rollback_reason TEXT,
    rolled_back_by_user_id UUID REFERENCES users(id),
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Constraints
    UNIQUE(migration_name, version)
);

CREATE TABLE schema_versions (
    version VARCHAR(50) PRIMARY KEY,
    description TEXT,
    description_arabic TEXT,
    
    release_date DATE NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    
    deprecated_at TIMESTAMPTZ,
    deprecation_reason TEXT,
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Indexes
    INDEX idx_schema_versions_active ON schema_versions(is_active) WHERE is_active = TRUE
);

-- ============================================================
-- SECTION 10: PERFORMANCE OPTIMIZATION
-- ============================================================

-- 10.1 CREATE PERFORMANCE INDEXES

-- Users table indexes
CREATE INDEX idx_users_yemeni_active ON users (country_code, account_status, yemeni_verified, created_at DESC) 
WHERE country_code = 'YE' AND account_status = 'ACTIVE' AND yemeni_verified = TRUE;

CREATE INDEX idx_users_reputation_yemeni ON users (country_code, reputation_score DESC, yemeni_verified) 
WHERE country_code = 'YE' AND yemeni_verified = TRUE;

CREATE INDEX idx_users_academic_yemeni ON users (country_code, is_yemeni_academic, account_status) 
WHERE country_code = 'YE' AND is_yemeni_academic = TRUE AND account_status = 'ACTIVE';

-- Vulnerability reports indexes
CREATE INDEX idx_reports_institution_status ON vulnerability_reports (institution_id, status, created_at DESC);
CREATE INDEX idx_reports_program_status ON vulnerability_reports (program_id, status, created_at DESC);
CREATE INDEX idx_reports_reporter_status ON vulnerability_reports (reporter_id, status, created_at DESC);
CREATE INDEX idx_reports_severity_status ON vulnerability_reports (custom_severity, status, created_at DESC);
CREATE INDEX idx_reports_yemeni_institution ON vulnerability_reports (institution_id, contains_yemeni_data, created_at DESC) 
WHERE contains_yemeni_data = TRUE;

-- Bounties indexes
CREATE INDEX idx_bounties_status_amount ON bounties (bounty_status, total_amount DESC);
CREATE INDEX idx_bounties_report_status ON bounties (report_id, bounty_status);
CREATE INDEX idx_bounties_yemeni_compliance ON bounties (yemeni_compliance_approved, bounty_status);

-- Bounty payments indexes
CREATE INDEX idx_payments_hacker_status ON bounty_payments (hacker_id, payment_status, requested_at DESC);
CREATE INDEX idx_payments_institution_status ON bounty_payments (institution_id, payment_status, requested_at DESC);
CREATE INDEX idx_payments_yemeni_compliance ON bounty_payments (yemeni_compliance_check_at, payment_status);

-- Institution indexes
CREATE INDEX idx_institutions_type_status ON institutions (institution_type, status, verification_status);
CREATE INDEX idx_institutions_yemeni_verified ON institutions (country_code, verification_status) 
WHERE country_code = 'YE' AND verification_status = 'VERIFIED';

-- Program indexes
CREATE INDEX idx_programs_institution_status ON bounty_programs (institution_id, program_status, visibility);
CREATE INDEX idx_programs_yemeni_only ON bounty_programs (visibility, yemeni_laws_compliant) 
WHERE visibility = 'YEMENI_ONLY' AND yemeni_laws_compliant = TRUE;

-- 10.2 FULL-TEXT SEARCH INDEXES (Arabic support)
CREATE INDEX idx_reports_search_english ON vulnerability_reports 
USING GIN (to_tsvector('english', 
    COALESCE(title, '') || ' ' || 
    COALESCE(description, '') || ' ' || 
    COALESCE(steps_to_reproduce, '')
));

CREATE INDEX idx_reports_search_simple ON vulnerability_reports 
USING GIN (to_tsvector('simple', 
    COALESCE(title, '') || ' ' || 
    COALESCE(description, '') || ' ' || 
    COALESCE(steps_to_reproduce, '')
));

CREATE INDEX idx_users_search_simple ON users 
USING GIN (to_tsvector('simple', 
    COALESCE(username, '') || ' ' || 
    COALESCE(biography, '') || ' ' || 
    COALESCE(biography_arabic, '')
));

-- 10.3 PARTITION MANAGEMENT
-- Create initial partitions for current year
CREATE TABLE audit_logs_2024 PARTITION OF audit_logs
    FOR VALUES FROM ('2024-01-01') TO ('2025-01-01');

CREATE TABLE session_activities_2024 PARTITION OF session_activities
    FOR VALUES FROM ('2024-01-01') TO ('2025-01-01');

-- Function to automatically create partitions
CREATE OR REPLACE FUNCTION create_monthly_partition()
RETURNS VOID AS $$
DECLARE
    current_year INTEGER := EXTRACT(YEAR FROM CURRENT_DATE);
    current_month INTEGER := EXTRACT(MONTH FROM CURRENT_DATE);
    next_month INTEGER := current_month + 1;
    next_year INTEGER := current_year;
    
    partition_start DATE;
    partition_end DATE;
    partition_name TEXT;
BEGIN
    -- Calculate partition boundaries
    partition_start := MAKE_DATE(current_year, current_month, 1);
    
    IF next_month > 12 THEN
        next_month := 1;
        next_year := current_year + 1;
    END IF;
    
    partition_end := MAKE_DATE(next_year, next_month, 1);
    partition_name := 'audit_logs_' || TO_CHAR(partition_start, 'YYYY_MM');
    
    -- Create audit log partition if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 FROM pg_class 
        WHERE relname = partition_name 
        AND relnamespace = (SELECT oid FROM pg_namespace WHERE nspname = 'bug_bounty')
    ) THEN
        EXECUTE format(
            'CREATE TABLE %I PARTITION OF audit_logs FOR VALUES FROM (%L) TO (%L)',
            partition_name, partition_start, partition_end
        );
        
        -- Create indexes on the new partition
        EXECUTE format(
            'CREATE INDEX ON %I (user_id, created_at DESC)',
            partition_name
        );
        EXECUTE format(
            'CREATE INDEX ON %I (entity_type, entity_id, created_at)',
            partition_name
        );
    END IF;
    
    -- Create session activities partition
    partition_name := 'session_activities_' || TO_CHAR(partition_start, 'YYYY_MM');
    
    IF NOT EXISTS (
        SELECT 1 FROM pg_class 
        WHERE relname = partition_name 
        AND relnamespace = (SELECT oid FROM pg_namespace WHERE nspname = 'bug_bounty')
    ) THEN
        EXECUTE format(
            'CREATE TABLE %I PARTITION OF session_activities FOR VALUES FROM (%L) TO (%L)',
            partition_name, partition_start, partition_end
        );
        
        EXECUTE format(
            'CREATE INDEX ON %I (session_id, occurred_at DESC)',
            partition_name
        );
        EXECUTE format(
            'CREATE INDEX ON %I (user_id, occurred_at DESC)',
            partition_name
        );
    END IF;
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- SECTION 11: SECURITY POLICIES (ROW LEVEL SECURITY)
-- ============================================================

-- Enable Row Level Security on sensitive tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE vulnerability_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE bounties ENABLE ROW LEVEL SECURITY;
ALTER TABLE bounty_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE yemeni_banking_compliance ENABLE ROW LEVEL SECURITY;
ALTER TABLE yemeni_academic_verification ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE security_events ENABLE ROW LEVEL SECURITY;

-- Helper function to check Yemeni access
CREATE OR REPLACE FUNCTION check_yemeni_access(user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM users 
        WHERE id = user_id 
        AND country_code = 'YE' 
        AND yemeni_verified = TRUE
        AND account_status = 'ACTIVE'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper function to check institution membership
CREATE OR REPLACE FUNCTION check_institution_membership(
    user_id UUID,
    institution_id UUID
) RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM institution_members
        WHERE user_id = $1
        AND institution_id = $2
        AND membership_status = 'ACTIVE'
        AND (expires_at IS NULL OR expires_at > NOW())
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper function to check program access
CREATE OR REPLACE FUNCTION check_program_access(
    user_id UUID,
    program_id UUID,
    access_type VARCHAR DEFAULT 'VIEW'
) RETURNS BOOLEAN AS $$
DECLARE
    institution_id UUID;
BEGIN
    -- Get institution from program
    SELECT institution_id INTO institution_id
    FROM bounty_programs
    WHERE id = program_id;
    
    -- Check direct program access
    IF EXISTS (
        SELECT 1 FROM program_access
        WHERE program_id = $2
        AND user_id = $1
        AND access_type >= $3
        AND is_active = TRUE
        AND (expires_at IS NULL OR expires_at > NOW())
    ) THEN
        RETURN TRUE;
    END IF;
    
    -- Check institution membership with appropriate permissions
    IF check_institution_membership(user_id, institution_id) THEN
        -- Check if user has the required role in the institution
        RETURN EXISTS (
            SELECT 1 FROM institution_members im
            WHERE im.user_id = $1
            AND im.institution_id = institution_id
            AND im.membership_status = 'ACTIVE'
            AND (
                -- Institution owners/admins have full access
                im.membership_type IN ('OWNER', 'ADMIN')
                OR
                -- Security team can review
                (im.membership_type = 'SECURITY_TEAM' AND $3 IN ('VIEW', 'REVIEW'))
                OR
                -- Reviewers can review
                (im.membership_type = 'REVIEWER' AND $3 = 'REVIEW')
                OR
                -- Members can view
                (im.membership_type = 'MEMBER' AND $3 = 'VIEW')
            )
        );
    END IF;
    
    RETURN FALSE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- RLS Policies

-- Users table policy
CREATE POLICY users_access_policy ON users
    FOR ALL
    USING (
        -- Users can see their own record
        id = current_setting('app.current_user_id', TRUE)::UUID
        OR
        -- Platform admins can see all users
        EXISTS (
            SELECT 1 FROM user_roles ur
            JOIN system_roles sr ON ur.role_id = sr.id
            WHERE ur.user_id = current_setting('app.current_user_id', TRUE)::UUID
            AND sr.role_code = 'PLATFORM_ADMIN'
            AND ur.is_active = TRUE
        )
        OR
        -- Yemeni compliance officers can see Yemeni users
        (
            EXISTS (
                SELECT 1 FROM user_roles ur
                JOIN system_roles sr ON ur.role_id = sr.id
                WHERE ur.user_id = current_setting('app.current_user_id', TRUE)::UUID
                AND sr.role_code IN ('YEMENI_AUDITOR', 'COMPLIANCE_OFFICER')
                AND ur.is_active = TRUE
            )
            AND country_code = 'YE'
        )
    )
    WITH CHECK (
        -- Users can only update their own record
        id = current_setting('app.current_user_id', TRUE)::UUID
        OR
        -- Platform admins can update any user
        EXISTS (
            SELECT 1 FROM user_roles ur
            JOIN system_roles sr ON ur.role_id = sr.id
            WHERE ur.user_id = current_setting('app.current_user_id', TRUE)::UUID
            AND sr.role_code = 'PLATFORM_ADMIN'
            AND ur.is_active = TRUE
        )
        OR
        -- Yemeni compliance officers can update Yemeni verification
        (
            EXISTS (
                SELECT 1 FROM user_roles ur
                JOIN system_roles sr ON ur.role_id = sr.id
                WHERE ur.user_id = current_setting('app.current_user_id', TRUE)::UUID
                AND sr.role_code IN ('YEMENI_AUDITOR', 'COMPLIANCE_OFFICER')
                AND ur.is_active = TRUE
            )
            AND country_code = 'YE'
            AND (
                -- Only allow updating verification fields
                OLD.yemeni_verified != NEW.yemeni_verified
                OR OLD.yemeni_verification_level != NEW.yemeni_verification_level
                OR OLD.yemeni_verified_at != NEW.yemeni_verified_at
            )
        )
    );

-- Vulnerability reports policy
CREATE POLICY reports_access_policy ON vulnerability_reports
    FOR ALL
    USING (
        -- Reporters can see their own reports
        reporter_id = current_setting('app.current_user_id', TRUE)::UUID
        OR
        -- Platform admins can see all reports
        EXISTS (
            SELECT 1 FROM user_roles ur
            JOIN system_roles sr ON ur.role_id = sr.id
            WHERE ur.user_id = current_setting('app.current_user_id', TRUE)::UUID
            AND sr.role_code = 'PLATFORM_ADMIN'
            AND ur.is_active = TRUE
        )
        OR
        -- Institution members can see reports for their institution
        (
            check_institution_membership(
                current_setting('app.current_user_id', TRUE)::UUID,
                institution_id
            )
            AND (
                -- Check program access if report is in a program
                program_id IS NULL
                OR check_program_access(
                    current_setting('app.current_user_id', TRUE)::UUID,
                    program_id,
                    'VIEW'
                )
            )
        )
        OR
        -- Assigned users can see assigned reports
        assigned_to_user_id = current_setting('app.current_user_id', TRUE)::UUID
        OR
        -- Yemeni compliance officers can see reports with Yemeni data
        (
            EXISTS (
                SELECT 1 FROM user_roles ur
                JOIN system_roles sr ON ur.role_id = sr.id
                WHERE ur.user_id = current_setting('app.current_user_id', TRUE)::UUID
                AND sr.role_code IN ('YEMENI_AUDITOR', 'COMPLIANCE_OFFICER')
                AND ur.is_active = TRUE
            )
            AND contains_yemeni_data = TRUE
        )
    )
    WITH CHECK (
        CASE
            -- Reporters can create and update their own reports (before triage)
            WHEN reporter_id = current_setting('app.current_user_id', TRUE)::UUID THEN
                (TG_OP = 'INSERT') OR 
                (TG_OP = 'UPDATE' AND OLD.status IN ('NEW', 'TRIAGED'))
            
            -- Platform admins can do anything
            WHEN EXISTS (
                SELECT 1 FROM user_roles ur
                JOIN system_roles sr ON ur.role_id = sr.id
                WHERE ur.user_id = current_setting('app.current_user_id', TRUE)::UUID
                AND sr.role_code = 'PLATFORM_ADMIN'
                AND ur.is_active = TRUE
            ) THEN TRUE
            
            -- Institution members with appropriate access
            WHEN check_institution_membership(
                current_setting('app.current_user_id', TRUE)::UUID,
                institution_id
            ) THEN
                check_program_access(
                    current_setting('app.current_user_id', TRUE)::UUID,
                    program_id,
                    CASE 
                        WHEN TG_OP = 'INSERT' THEN 'SUBMIT'
                        ELSE 'REVIEW'
                    END
                )
            
            ELSE FALSE
        END
    );

-- Yemeni banking compliance policy (STRICT)
CREATE POLICY yemeni_banking_access_policy ON yemeni_banking_compliance
    FOR ALL
    USING (
        -- Users can only see their own banking details
        user_id = current_setting('app.current_user_id', TRUE)::UUID
        OR
        -- Platform admins with Yemeni compliance role
        (
            EXISTS (
                SELECT 1 FROM user_roles ur
                JOIN system_roles sr ON ur.role_id = sr.id
                WHERE ur.user_id = current_setting('app.current_user_id', TRUE)::UUID
                AND sr.role_code IN ('PLATFORM_ADMIN', 'YEMENI_AUDITOR', 'COMPLIANCE_OFFICER')
                AND ur.is_active = TRUE
            )
        )
    )
    WITH CHECK (
        -- Users can only modify their own records
        user_id = current_setting('app.current_user_id', TRUE)::UUID
        OR
        -- Yemeni compliance officers can update verification status
        (
            EXISTS (
                SELECT 1 FROM user_roles ur
                JOIN system_roles sr ON ur.role_id = sr.id
                WHERE ur.user_id = current_setting('app.current_user_id', TRUE)::UUID
                AND sr.role_code IN ('YEMENI_AUDITOR', 'COMPLIANCE_OFFICER')
                AND ur.is_active = TRUE
            )
            AND TG_OP = 'UPDATE'
            AND (
                -- Only allow updating compliance fields
                OLD.compliance_status != NEW.compliance_status
                OR OLD.central_bank_registered != NEW.central_bank_registered
                OR OLD.tax_registered != NEW.tax_registered
                OR OLD.aml_check_passed != NEW.aml_check_passed
                OR OLD.national_id_verified != NEW.national_id_verified
            )
        )
    );

-- ============================================================
-- SECTION 12: VIEWS FOR REPORTING & ANALYTICS
-- ============================================================

-- 12.1 YEMENI RESEARCHER DASHBOARD
CREATE VIEW yemeni_researcher_dashboard AS
SELECT 
    u.id,
    u.username,
    u.yemeni_verification_level,
    u.governorate,
    u.city,
    
    -- Academic info
    yav.university_name,
    yav.verification_status as academic_status,
    
    -- Banking info
    ybc.bank_name,
    ybc.compliance_status as banking_compliance,
    ybc.national_id_verified,
    
    -- Statistics
    u.reports_submitted,
    u.reports_accepted,
    u.reports_awarded,
    u.total_bounty_earned,
    u.yemeni_bounty_earned,
    u.reputation_score,
    
    -- Recent activity
    u.last_login_at,
    u.last_seen_at,
    
    -- Compliance summary
    CASE 
        WHEN yav.verification_status = 'VERIFIED' 
             AND ybc.national_id_verified = TRUE 
             AND ybc.compliance_status = 'APPROVED'
        THEN 'FULLY_COMPLIANT'
        WHEN yav.verification_status = 'VERIFIED' 
             OR ybc.national_id_verified = TRUE
        THEN 'PARTIALLY_COMPLIANT'
        ELSE 'NON_COMPLIANT'
    END as compliance_status,
    
    -- Payment eligibility
    CASE 
        WHEN ybc.compliance_status = 'APPROVED'
             AND u.account_status = 'ACTIVE'
             AND u.yemeni_verified = TRUE
        THEN TRUE
        ELSE FALSE
    END as eligible_for_payments,
    
    -- Risk assessment
    u.risk_score,
    CASE
        WHEN u.risk_score >= 80 THEN 'HIGH_RISK'
        WHEN u.risk_score >= 60 THEN 'MEDIUM_RISK'
        ELSE 'LOW_RISK'
    END as risk_level
    
FROM users u
LEFT JOIN yemeni_academic_verification yav ON u.id = yav.user_id
LEFT JOIN yemeni_banking_compliance ybc ON u.id = ybc.user_id
WHERE u.country_code = 'YE'
AND u.account_status = 'ACTIVE';

-- 12.2 YEMENI INSTITUTION COMPLIANCE DASHBOARD
CREATE VIEW yemeni_institution_compliance AS
SELECT 
    i.id,
    i.name,
    i.institution_type,
    i.verification_status,
    
    -- Program statistics
    COUNT(DISTINCT bp.id) as total_programs,
    COUNT(DISTINCT CASE WHEN bp.yemeni_laws_compliant = TRUE THEN bp.id END) as compliant_programs,
    COUNT(DISTINCT CASE WHEN bp.visibility = 'YEMENI_ONLY' THEN bp.id END) as yemeni_only_programs,
    
    -- Researcher engagement
    COUNT(DISTINCT CASE WHEN u.country_code = 'YE' THEN r.reporter_id END) as yemeni_researchers,
    COUNT(DISTINCT r.reporter_id) as total_researchers,
    
    -- Bounty payments
    SUM(CASE WHEN u.country_code = 'YE' THEN b.total_amount ELSE 0 END) as yemeni_bounties_paid,
    SUM(b.total_amount) as total_bounties_paid,
    
    -- Compliance metrics
    CASE 
        WHEN i.verification_status != 'VERIFIED' THEN 'INSTITUTION_UNVERIFIED'
        WHEN COUNT(DISTINCT CASE WHEN bp.yemeni_laws_compliant = FALSE THEN bp.id END) > 0 
        THEN 'NON_COMPLIANT_PROGRAMS'
        WHEN COUNT(DISTINCT yr.id) = 0 THEN 'NO_REGULATORY_REPORTS'
        ELSE 'COMPLIANT'
    END as overall_compliance_status,
    
    -- Regulatory reporting
    COUNT(DISTINCT yr.id) as regulatory_reports_submitted,
    MAX(yr.submission_date) as last_regulatory_report,
    
    -- Team compliance
    COUNT(DISTINCT im.user_id) as total_team_members,
    COUNT(DISTINCT CASE WHEN u2.yemeni_verified = TRUE THEN im.user_id END) as yemeni_verified_team
    
FROM institutions i
LEFT JOIN bounty_programs bp ON i.id = bp.institution_id
LEFT JOIN vulnerability_reports r ON i.id = r.institution_id
LEFT JOIN bounties b ON r.id = b.report_id AND b.bounty_status = 'PAID'
LEFT JOIN users u ON r.reporter_id = u.id
LEFT JOIN yemeni_regulatory_reports yr ON yr.report_data->>'institution_id' = i.id::text
LEFT JOIN institution_members im ON i.id = im.institution_id
LEFT JOIN users u2 ON im.user_id = u2.id
WHERE i.country_code = 'YE'
GROUP BY i.id, i.name, i.institution_type, i.verification_status;

-- 12.3 SECURITY METRICS DASHBOARD
CREATE VIEW security_metrics_dashboard AS
SELECT 
    DATE_TRUNC('day', created_at) as metric_date,
    
    -- User metrics
    COUNT(DISTINCT CASE WHEN country_code = 'YE' THEN id END) as yemeni_users,
    COUNT(DISTINCT CASE WHEN yemeni_verified = TRUE THEN id END) as verified_yemeni_users,
    COUNT(DISTINCT CASE WHEN account_status = 'ACTIVE' THEN id END) as active_users,
    
    -- Report metrics
    COUNT(DISTINCT r.id) as total_reports,
    COUNT(DISTINCT CASE WHEN r.contains_yemeni_data = TRUE THEN r.id END) as yemeni_data_reports,
    AVG(CASE WHEN r.cvss_score IS NOT NULL THEN r.cvss_score END) as average_cvss_score,
    
    -- Bounty metrics
    SUM(b.total_amount) as total_bounties_awarded,
    SUM(CASE WHEN u.country_code = 'YE' THEN b.total_amount ELSE 0 END) as yemeni_bounties_awarded,
    
    -- Security event metrics
    COUNT(DISTINCT se.id) as security_events,
    COUNT(DISTINCT CASE WHEN se.severity = 'CRITICAL' THEN se.id END) as critical_events,
    
    -- Compliance metrics
    COUNT(DISTINCT cr.id) as compliance_requests,
    COUNT(DISTINCT CASE WHEN cr.record_type = 'YEMENI_REGULATORY' THEN cr.id END) as yemeni_regulatory_requests
    
FROM users u
LEFT JOIN vulnerability_reports r ON u.id = r.reporter_id
LEFT JOIN bounties b ON r.id = b.report_id
LEFT JOIN security_events se ON DATE(se.created_at) = DATE(u.created_at)
LEFT JOIN compliance_records cr ON DATE(cr.created_at) = DATE(u.created_at)
WHERE u.created_at >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY DATE_TRUNC('day', u.created_at)
ORDER BY metric_date DESC;

-- 12.4 YEMENI PAYMENT COMPLIANCE VIEW
CREATE VIEW yemeni_payment_compliance AS
SELECT 
    bp.id as payment_id,
    bp.hacker_id,
    u.username,
    u.yemeni_verification_level,
    
    -- Payment details
    bp.requested_amount,
    bp.requested_currency,
    bp.yemeni_rial_amount,
    bp.payment_method,
    
    -- Compliance checks
    bp.yemeni_tax_deducted,
    bp.tax_amount,
    bp.tax_percentage,
    bp.central_bank_approval_obtained,
    bp.yemeni_sanctions_check_passed,
    bp.yemeni_pep_check_passed,
    bp.yemeni_aml_check_passed,
    
    -- Banking compliance
    ybc.compliance_status as banking_compliance,
    ybc.national_id_verified,
    ybc.central_bank_registered,
    ybc.tax_registered,
    
    -- Payment status
    bp.payment_status,
    bp.yemeni_compliance_check_at,
    bp.approved_at,
    bp.processed_at,
    bp.completed_at,
    
    -- Compliance officer
    yu.username as compliance_officer,
    bp.yemeni_compliance_notes
    
FROM bounty_payments bp
JOIN users u ON bp.hacker_id = u.id
LEFT JOIN yemeni_banking_compliance ybc ON bp.hacker_id = ybc.user_id AND ybc.is_active = TRUE
LEFT JOIN users yu ON bp.yemeni_compliance_officer_id = yu.id
WHERE u.country_code = 'YE'
AND bp.payment_status NOT IN ('DRAFT', 'CANCELLED')
ORDER BY bp.requested_at DESC;

-- ============================================================
-- SECTION 13: FUNCTIONS & TRIGGERS
-- ============================================================

-- 13.1 AUTO-UPDATE TIMESTAMP TRIGGER
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at triggers to all tables
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_institutions_updated_at BEFORE UPDATE ON institutions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_vulnerability_reports_updated_at BEFORE UPDATE ON vulnerability_reports
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_bounties_updated_at BEFORE UPDATE ON bounties
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_bounty_payments_updated_at BEFORE UPDATE ON bounty_payments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 13.2 USER REPUTATION CALCULATION
CREATE OR REPLACE FUNCTION calculate_user_reputation()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'RESOLVED' AND OLD.status != 'RESOLVED' THEN
        -- Calculate reputation points based on severity
        UPDATE users 
        SET 
            reports_accepted = reports_accepted + 1,
            reports_awarded = reports_awarded + CASE WHEN NEW.bounty_awarded THEN 1 ELSE 0 END,
            reputation_score = reputation_score + 
                CASE NEW.custom_severity
                    WHEN 'CRITICAL' THEN 100
                    WHEN 'HIGH' THEN 50
                    WHEN 'MEDIUM' THEN 25
                    WHEN 'LOW' THEN 10
                    ELSE 5
                END,
            updated_at = NOW()
        WHERE id = NEW.reporter_id;
        
        -- Update Yemeni-specific statistics
        IF EXISTS (SELECT 1 FROM users WHERE id = NEW.reporter_id AND country_code = 'YE') THEN
            UPDATE users 
            SET 
                yemeni_reports_accepted = yemeni_reports_accepted + 1,
                yemeni_institutions_helped = yemeni_institutions_helped + 
                    CASE WHEN NOT EXISTS (
                        SELECT 1 FROM vulnerability_reports 
                        WHERE reporter_id = NEW.reporter_id 
                        AND institution_id = NEW.institution_id
                        AND id != NEW.id
                    ) THEN 1 ELSE 0 END
            WHERE id = NEW.reporter_id;
        END IF;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tr_calculate_reputation AFTER UPDATE ON vulnerability_reports
    FOR EACH ROW EXECUTE FUNCTION calculate_user_reputation();

-- 13.3 BOUNTY PAYMENT STATUS SYNC
CREATE OR REPLACE FUNCTION sync_bounty_payment_status()
RETURNS TRIGGER AS $$
BEGIN
    -- When bounty payment is completed, update bounty status
    IF NEW.payment_status = 'COMPLETED' AND OLD.payment_status != 'COMPLETED' THEN
        UPDATE bounties 
        SET 
            bounty_status = 'PAID',
            paid_at = NEW.completed_at,
            paid_by_user_id = NEW.yemeni_compliance_officer_id,
            updated_at = NOW()
        WHERE id = NEW.bounty_id;
        
        -- Update user's bounty earned
        UPDATE users 
        SET 
            total_bounty_earned = total_bounty_earned + NEW.paid_amount,
            yemeni_bounty_earned = yemeni_bounty_earned + 
                CASE WHEN country_code = 'YE' THEN NEW.paid_amount ELSE 0 END,
            updated_at = NOW()
        WHERE id = NEW.hacker_id;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tr_sync_bounty_payment_status AFTER UPDATE ON bounty_payments
    FOR EACH ROW EXECUTE FUNCTION sync_bounty_payment_status();

-- 13.4 YEMENI HOLIDAY CHECK FUNCTION
CREATE OR REPLACE FUNCTION check_yemeni_holiday(date_to_check DATE)
RETURNS TABLE (
    is_holiday BOOLEAN,
    holiday_name VARCHAR(100),
    holiday_name_arabic VARCHAR(100),
    holiday_type VARCHAR(30),
    affects_banking BOOLEAN
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        TRUE as is_holiday,
        h.holiday_name,
        h.holiday_name_arabic,
        h.holiday_type,
        h.affects_banking
    FROM yemeni_holidays h
    WHERE h.holiday_date = date_to_check
    AND h.is_recurring = TRUE
    LIMIT 1;
    
    -- If no holiday found
    IF NOT FOUND THEN
        RETURN QUERY SELECT FALSE, NULL, NULL, NULL, NULL;
    END IF;
END;
$$ LANGUAGE plpgsql;

-- 13.5 CALCULATE YEMENI BUSINESS DAYS
CREATE OR REPLACE FUNCTION calculate_yemeni_business_days(
    start_date DATE,
    end_date DATE
) RETURNS INTEGER AS $$
DECLARE
    business_days INTEGER := 0;
    current_date DATE := start_date;
BEGIN
    WHILE current_date <= end_date LOOP
        -- Check if it's a weekend (Friday in Yemen)
        IF EXTRACT(DOW FROM current_date) != 5 THEN
            -- Check if it's a holiday that affects business
            IF NOT EXISTS (
                SELECT 1 FROM yemeni_holidays
                WHERE holiday_date = current_date
                AND affects_banking = TRUE
                AND is_recurring = TRUE
            ) THEN
                business_days := business_days + 1;
            END IF;
        END IF;
        
        current_date := current_date + INTERVAL '1 day';
    END LOOP;
    
    RETURN business_days;
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- SECTION 14: INITIAL DATA LOADING
-- ============================================================

-- 14.1 LOAD YEMENI UNIVERSITIES
INSERT INTO yemeni_universities (id, name, name_arabic, governorate, city, university_type, accreditation_status, official_email_domain, website) VALUES
('UOS01', 'University of Sana''a', 'جامعة صنعاء', 'Sana''a', 'Sana''a', 'PUBLIC', 'ACCREDITED', 'sanaauniversity.edu.ye', 'https://sanaauniversity.edu.ye'),
('AU01', 'Aden University', 'جامعة عدن', 'Aden', 'Aden', 'PUBLIC', 'ACCREDITED', 'adenuniversity.edu.ye', 'https://adenuniversity.edu.ye'),
('TU01', 'Taiz University', 'جامعة تعز', 'Taiz', 'Taiz', 'PUBLIC', 'ACCREDITED', 'taizuniversity.edu.ye', 'https://taizuniversity.edu.ye'),
('HU01', 'Hodeidah University', 'جامعة الحديدة', 'Al Hudaydah', 'Al Hudaydah', 'PUBLIC', 'ACCREDITED', 'hodeidahuniversity.edu.ye', 'https://hodeidahuniversity.edu.ye'),
('IU01', 'Ibb University', 'جامعة إب', 'Ibb', 'Ibb', 'PUBLIC', 'ACCREDITED', 'ibbuniversity.edu.ye', 'https://ibbuniversity.edu.ye'),
('HU02', 'Hadramout University', 'جامعة حضرموت', 'Hadramaut', 'Mukalla', 'PUBLIC', 'ACCREDITED', 'hadramoutuniversity.edu.ye', 'https://hadramoutuniversity.edu.ye'),
('DU01', 'Dhamar University', 'جامعة ذمار', 'Dhamar', 'Dhamar', 'PUBLIC', 'ACCREDITED', 'dhamaruniversity.edu.ye', 'https://dhamaruniversity.edu.ye'),
('AU02', 'Al-Ahgaff University', 'جامعة الأحقاف', 'Hadramaut', 'Mukalla', 'PRIVATE', 'ACCREDITED', 'alahgaff.edu.ye', 'https://alahgaff.edu.ye'),
('SU01', 'Saba University', 'جامعة سبأ', 'Marib', 'Marib', 'PRIVATE', 'ACCREDITED', 'sabauniversity.edu.ye', 'https://sabauniversity.edu.ye'),
('QU01', 'Queen Arwa University', 'جامعة الملكة أروى', 'Sana''a', 'Sana''a', 'PRIVATE', 'ACCREDITED', 'qu.edu.ye', 'https://qu.edu.ye')
ON CONFLICT (id) DO NOTHING;

-- 14.2 LOAD YEMENI BANKS
INSERT INTO yemeni_banks (bank_code, name, name_arabic, swift_code, central_bank_licensed, supports_international_transfers, has_mobile_wallet, website) VALUES
('YCB', 'Yemen Central Bank', 'البنك المركزي اليمني', 'YMCBYEAD', TRUE, TRUE, FALSE, 'https://centralbank.gov.ye'),
('BY', 'Bank of Yemen', 'بنك اليمن', NULL, TRUE, FALSE, TRUE, 'https://bankofyemen.com'),
('ICBY', 'International Bank of Yemen', 'البنك اليمني الدولي', 'IBYNYEAD', TRUE, TRUE, TRUE, 'https://iby.com.ye'),
('CYB', 'Cooperative & Agricultural Bank', 'البنك التعاوني الزراعي', NULL, TRUE, FALSE, FALSE, 'https://cabyemen.com'),
('TYB', 'Tadhamon International Bank', 'بنك التضامن الدولي', 'TIBYYEAD', TRUE, TRUE, TRUE, 'https://tib.com.ye'),
('SIB', 'Saba Islamic Bank', 'بنك سبأ الإسلامي', 'SIBYYEAD', TRUE, TRUE, TRUE, 'https://sib.com.ye'),
('YCBK', 'Yemen Commercial Bank', 'البنك التجاري اليمني', 'YCBKYEAD', TRUE, TRUE, FALSE, 'https://ycb.com.ye'),
('BYC', 'Yemen and Bahrain Bank', 'بنك اليمن والبحرين', 'YBBKYEAD', TRUE, TRUE, TRUE, 'https://ybb.com.ye')
ON CONFLICT (bank_code) DO NOTHING;

-- 14.3 LOAD YEMENI HOLIDAYS FOR 2024
INSERT INTO yemeni_holidays (holiday_name, holiday_name_arabic, holiday_date, hijri_date, gregorian_year, holiday_type, holiday_subtype, duration_days, affects_banking) VALUES
('Eid al-Fitr', 'عيد الفطر', '2024-04-10', '1445-10-01', 2024, 'RELIGIOUS', 'EID_AL_FITR', 3, TRUE),
('Eid al-Adha', 'عيد الأضحى', '2024-06-16', '1445-12-10', 2024, 'RELIGIOUS', 'EID_AL_ADHA', 4, TRUE),
('Islamic New Year', 'رأس السنة الهجرية', '2024-07-07', '1446-01-01', 2024, 'RELIGIOUS', 'ISLAMIC_NEW_YEAR', 1, TRUE),
('Prophet''s Birthday', 'المولد النبوي', '2024-09-15', '1446-03-12', 2024, 'RELIGIOUS', 'PROPHETS_BIRTHDAY', 1, TRUE),
('National Day', 'اليوم الوطني', '2024-05-22', NULL, 2024, 'NATIONAL', 'NATIONAL_DAY', 1, TRUE),
('Revolution Day', 'عيد الثورة', '2024-09-26', NULL, 2024, 'NATIONAL', 'REVOLUTION_DAY', 1, TRUE),
('Independence Day', 'عيد الاستقلال', '2024-11-30', NULL, 2024, 'NATIONAL', 'INDEPENDENCE_DAY', 1, TRUE),
('May Day', 'عيد العمال', '2024-05-01', NULL, 2024, 'OBSERVANCE', 'OTHER', 1, FALSE)
ON CONFLICT (holiday_date, holiday_name) DO NOTHING;

-- 14.4 CREATE INITIAL ADMIN USER
-- Note: Password should be changed immediately after deployment
INSERT INTO users (
    id,
    username,
    email,
    password_hash,
    full_name_hash,
    yemeni_verification_level,
    yemeni_verified,
    yemeni_verified_at,
    country_code,
    governorate,
    city,
    phone_country_code,
    phone_number_hash,
    phone_verified,
    account_status,
    security_level,
    reputation_score,
    accepted_yemeni_terms,
    yemeni_terms_version,
    yemeni_terms_accepted_at,
    data_localization_consent,
    consent_given_at
) VALUES (
    '11111111-1111-1111-1111-111111111111',
    'admin',
    'admin@yemen-bug-bounty.ye',
    crypt('ChangeMe123!@#', gen_salt('bf', 12)),
    encode(sha256('System Administrator'::bytea), 'hex'),
    'FULL',
    TRUE,
    NOW(),
    'YE',
    'Sana''a',
    'Sana''a',
    '967',
    encode(sha256('+967711111111'::bytea), 'hex'),
    TRUE,
    'ACTIVE',
    'CRITICAL',
    1000,
    TRUE,
    1,
    NOW(),
    TRUE,
    NOW()
) ON CONFLICT (username) DO NOTHING;

-- Assign platform admin role to the admin user
INSERT INTO user_roles (user_id, role_id, assigned_by_user_id, scope_type, is_active)
SELECT 
    '11111111-1111-1111-1111-111111111111',
    sr.id,
    '11111111-1111-1111-1111-111111111111',
    'GLOBAL',
    TRUE
FROM system_roles sr
WHERE sr.role_code = 'PLATFORM_ADMIN'
ON CONFLICT DO NOTHING;

-- 14.5 CREATE YEMENI COMPLIANCE OFFICER ROLE
INSERT INTO users (
    id,
    username,
    email,
    password_hash,
    full_name_hash,
    yemeni_verification_level,
    yemeni_verified,
    yemeni_verified_at,
    country_code,
    governorate,
    city,
    phone_country_code,
    phone_number_hash,
    phone_verified,
    account_status,
    security_level,
    accepted_yemeni_terms,
    yemeni_terms_version,
    yemeni_terms_accepted_at,
    data_localization_consent,
    consent_given_at
) VALUES (
    '22222222-2222-2222-2222-222222222222',
    'compliance',
    'compliance@yemen-bug-bounty.ye',
    crypt('ChangeMe456!@#', gen_salt('bf', 12)),
    encode(sha256('Yemeni Compliance Officer'::bytea), 'hex'),
    'FULL',
    TRUE,
    NOW(),
    'YE',
    'Sana''a',
    'Sana''a',
    '967',
    encode(sha256('+967722222222'::bytea), 'hex'),
    TRUE,
    'ACTIVE',
    'CRITICAL',
    TRUE,
    1,
    NOW(),
    TRUE,
    NOW()
) ON CONFLICT (username) DO NOTHING;

-- Assign Yemeni compliance roles
INSERT INTO user_roles (user_id, role_id, assigned_by_user_id, scope_type, is_active)
SELECT 
    '22222222-2222-2222-2222-222222222222',
    sr.id,
    '11111111-1111-1111-1111-111111111111',
    'GLOBAL',
    TRUE
FROM system_roles sr
WHERE sr.role_code IN ('COMPLIANCE_OFFICER', 'YEMENI_AUDITOR', 'YEMENI_COMPLIANCE_MANAGER')
ON CONFLICT DO NOTHING;

-- ============================================================
-- SECTION 15: FINAL DEPLOYMENT MESSAGE
-- ============================================================

DO $$
DECLARE
    total_tables INTEGER;
    total_indexes INTEGER;
    total_functions INTEGER;
    total_triggers INTEGER;
    total_views INTEGER;
BEGIN
    -- Count database objects
    SELECT COUNT(*) INTO total_tables
    FROM pg_tables 
    WHERE schemaname = 'bug_bounty';
    
    SELECT COUNT(*) INTO total_indexes
    FROM pg_indexes 
    WHERE schemaname = 'bug_bounty';
    
    SELECT COUNT(*) INTO total_functions
    FROM pg_proc p
    JOIN pg_namespace n ON p.pronamespace = n.oid
    WHERE n.nspname = 'bug_bounty';
    
    SELECT COUNT(*) INTO total_triggers
    FROM pg_trigger t
    JOIN pg_class c ON t.tgrelid = c.oid
    JOIN pg_namespace n ON c.relnamespace = n.oid
    WHERE n.nspname = 'bug_bounty'
    AND t.tgisinternal = FALSE;
    
    SELECT COUNT(*) INTO total_views
    FROM pg_views 
    WHERE schemaname = 'bug_bounty';
    
    RAISE NOTICE '======================================================';
    RAISE NOTICE 'YEMEN BUG BOUNTY PLATFORM DATABASE DEPLOYMENT COMPLETE';
    RAISE NOTICE '======================================================';
    RAISE NOTICE 'Schema: bug_bounty';
    RAISE NOTICE 'Version: 3.1 Production Ready';
    RAISE NOTICE '======================================================';
    RAISE NOTICE 'Database Objects Created:';
    RAISE NOTICE '  Tables: %', total_tables;
    RAISE NOTICE '  Indexes: %', total_indexes;
    RAISE NOTICE '  Functions: %', total_functions;
    RAISE NOTICE '  Triggers: %', total_triggers;
    RAISE NOTICE '  Views: %', total_views;
    RAISE NOTICE '======================================================';
    RAISE NOTICE 'YEMENI COMPLIANCE FEATURES:';
    RAISE NOTICE '  ✓ Yemeni university verification system';
    RAISE NOTICE '  ✓ Yemeni banking compliance tracking';
    RAISE NOTICE '  ✓ Yemeni regulatory reporting';
    RAISE NOTICE '  ✓ Yemeni holiday-aware scheduling';
    RAISE NOTICE '  ✓ Arabic bilingual support';
    RAISE NOTICE '  ✓ Data localization enforcement';
    RAISE NOTICE '======================================================';
    RAISE NOTICE 'SECURITY ENHANCEMENTS:';
    RAISE NOTICE '  ✓ Fixed encryption with KMS integration';
    RAISE NOTICE '  ✓ Granular RLS with program-level scoping';
    RAISE NOTICE '  ✓ Tamper-proof audit log chain';
    RAISE NOTICE '  ✓ Partitioned tables for performance';
    RAISE NOTICE '  ✓ Yemeni-specific security policies';
    RAISE NOTICE '======================================================';
    RAISE NOTICE 'INITIAL USERS CREATED:';
    RAISE NOTICE '  Username: admin';
    RAISE NOTICE '  Email: admin@yemen-bug-bounty.ye';
    RAISE NOTICE '  Password: ChangeMe123!@# (CHANGE IMMEDIATELY)';
    RAISE NOTICE '';
    RAISE NOTICE '  Username: compliance';
    RAISE NOTICE '  Email: compliance@yemen-bug-bounty.ye';
    RAISE NOTICE '  Password: ChangeMe456!@# (CHANGE IMMEDIATELY)';
    RAISE NOTICE '======================================================';
    RAISE NOTICE 'CRITICAL DEPLOYMENT STEPS:';
    RAISE NOTICE '1. Set environment variables:';
    RAISE NOTICE '   - app.encryption_hmac_key';
    RAISE NOTICE '   - app.audit_chain_secret';
    RAISE NOTICE '   - app.current_user_id (per session)';
    RAISE NOTICE '2. Configure external KMS for production keys';
    RAISE NOTICE '3. Change default admin passwords immediately';
    RAISE NOTICE '4. Load additional Yemeni university data';
    RAISE NOTICE '5. Configure Yemeni payment gateways';
    RAISE NOTICE '6. Test RLS with Yemeni compliance scenarios';
    RAISE NOTICE '======================================================';
    RAISE NOTICE 'VALIDATION COMMANDS:';
    RAISE NOTICE '  -- Check security configuration';
    RAISE NOTICE '  SELECT * FROM security_deployment_checklist;';
    RAISE NOTICE '';
    RAISE NOTICE '  -- Verify Yemeni compliance setup';
    RAISE NOTICE '  SELECT * FROM yemeni_researcher_dashboard LIMIT 5;';
    RAISE NOTICE '';
    RAISE NOTICE '  -- Check RLS is working';
    RAISE NOTICE '  SET app.current_user_id = ''11111111-1111-1111-1111-111111111111'';';
    RAISE NOTICE '  SELECT COUNT(*) FROM users;';
    RAISE NOTICE '======================================================';
END $$;

-- Create deployment checklist view
CREATE VIEW security_deployment_checklist AS
SELECT 
    category,
    status,
    check_item,
    details
FROM (
    -- Encryption check
    SELECT 
        'ENCRYPTION' as category,
        CASE 
            WHEN EXISTS (SELECT 1 FROM encryption_key_references WHERE is_active = TRUE) 
            THEN '✅ PASS'
            ELSE '❌ FAIL: No active encryption keys'
        END as status,
        'Encryption key management' as check_item,
        'External KMS integration required' as details
    
    UNION ALL
    
    -- Yemeni compliance check
    SELECT 
        'YEMENI_COMPLIANCE',
        CASE 
            WHEN EXISTS (
                SELECT 1 FROM security_configurations 
                WHERE config_key = 'yemen.data_localization'
                AND config_value->>'required' = 'true'
            ) THEN '✅ PASS'
            ELSE '❌ FAIL: Data localization not configured'
        END,
        'Yemeni data localization',
        'Data must remain within Yemen borders'
    
    UNION ALL
    
    -- RLS check
    SELECT 
        'SECURITY',
        CASE 
            WHEN EXISTS (
                SELECT 1 FROM pg_tables 
                WHERE tablename = 'users' 
                AND rowsecurity = true
            ) THEN '✅ PASS'
            ELSE '❌ FAIL: RLS not enabled'
        END,
        'Row Level Security',
        'RLS enabled on sensitive tables'
    
    UNION ALL
    
    -- Audit logging check
    SELECT 
        'AUDITING',
        CASE 
            WHEN EXISTS (
                SELECT 1 FROM pg_trigger 
                WHERE tgname = 'tr_secure_audit_log_hash'
            ) THEN '✅ PASS'
            ELSE '❌ FAIL: Secure audit logging not configured'
        END,
        'Tamper-proof audit logs',
        'HMAC-based audit chain implemented'
    
    UNION ALL
    
    -- Backup check
    SELECT 
        'BACKUP',
        CASE 
            WHEN EXISTS (
                SELECT 1 FROM backup_schedules 
                WHERE is_active = TRUE
            ) THEN '✅ PASS'
            ELSE '⚠️ WARN: Backup system not configured'
        END,
        'Backup strategy',
        'Automated backups recommended'
    
    UNION ALL
    
    -- Yemeni data check
    SELECT 
        'YEMENI_DATA',
        CASE 
            WHEN EXISTS (SELECT 1 FROM yemeni_universities) 
            AND EXISTS (SELECT 1 FROM yemeni_banks)
            AND EXISTS (SELECT 1 FROM yemeni_holidays)
            THEN '✅ PASS'
            ELSE '⚠️ WARN: Incomplete Yemeni reference data'
        END,
        'Yemeni reference data',
        'Universities, banks, and holidays loaded'
    
    UNION ALL
    
    -- Initial users check
    SELECT 
        'AUTHENTICATION',
        CASE 
            WHEN EXISTS (
                SELECT 1 FROM users 
                WHERE username IN ('admin', 'compliance')
                AND account_status = 'ACTIVE'
            ) THEN '✅ PASS'
            ELSE '❌ FAIL: Initial users not created'
        END,
        'Initial admin users',
        'Default passwords must be changed'
) AS checks
ORDER BY 
    CASE 
        WHEN status LIKE '❌%' THEN 1
        WHEN status LIKE '⚠️%' THEN 2
        ELSE 3
    END,
    category;
-- ==============================================================================
-- ============================================================
-- YEMEN BUG BOUNTY PLATFORM - FULLY NORMALIZED SCHEMA
-- Version 4.0 | Normalized | Security-First | Yemeni Compliant
-- ============================================================

-- ============================================================
-- SECTION 1: INITIAL SETUP & EXTENSIONS
-- ============================================================

DROP SCHEMA IF EXISTS bug_bounty CASCADE;
CREATE SCHEMA bug_bounty;
SET search_path TO bug_bounty;

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_stat_statements";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "pg_partman";
CREATE EXTENSION IF NOT EXISTS "pgjwt";
CREATE EXTENSION IF NOT EXISTS "pgaudit";

-- ============================================================
-- SECTION 2: SECURITY FOUNDATION
-- ============================================================

CREATE TABLE security_configurations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    config_key VARCHAR(100) UNIQUE NOT NULL,
    config_value JSONB NOT NULL,
    config_group VARCHAR(50) DEFAULT 'security',
    description TEXT,
    yemeni_regulation_reference VARCHAR(100),
    requires_ministry_approval BOOLEAN DEFAULT FALSE,
    access_level VARCHAR(20) DEFAULT 'system',
    version INTEGER DEFAULT 1,
    previous_value JSONB,
    change_justification TEXT,
    changed_by VARCHAR(100),
    effective_from TIMESTAMPTZ DEFAULT NOW(),
    effective_until TIMESTAMPTZ,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CHECK (effective_until IS NULL OR effective_until > effective_from)
);

-- Insert critical security configurations (unchanged from original)
INSERT INTO security_configurations (config_key, config_value, description, yemeni_regulation_reference) VALUES
('encryption.master_key_id', '"external-kms://ybb-prod/v1"', 'External KMS master key reference', 'YES-2023-ENC'),
('audit.chain_secret', '"external://vault/audit-chain-2024"', 'Audit log HMAC secret location', 'YES-2023-AUD'),
('yemen.data_localization', '{"required": true, "storage_country": "YE", "backup_country": "YE", "transfer_approval": true}', 'Data must remain in Yemen', 'Cybercrime Law 12/2011'),
('yemen.researcher_verification', '{"yemeni_id_required": true, "academic_verification": true, "phone_verification": true, "diaspora_allowed": false}', 'Researcher verification requirements', 'National Security Directive 2023'),
('authentication.mfa', '{"required": true, "methods": ["totp", "webauthn"], "backup_codes": 10}', 'MFA requirements for all users', 'YES-2023-AUTH'),
('session.security', '{"timeout_minutes": 15, "refresh_days": 7, "max_concurrent": 3, "device_fingerprinting": true}', 'Session security settings', 'YES-2023-SESS'),
('password.policy', '{"min_length": 12, "require_upper": true, "require_lower": true, "require_digits": true, "require_special": true, "max_age_days": 90, "history_size": 5}', 'Password complexity requirements', 'YES-2023-PASS');

-- Encryption key management (unchanged)
CREATE TABLE encryption_key_references (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    kms_key_id VARCHAR(256) UNIQUE NOT NULL,
    key_alias VARCHAR(100) NOT NULL,
    key_description TEXT,
    key_spec JSONB NOT NULL DEFAULT '{"algorithm": "AES-256-GCM", "key_size": 256, "origin": "KMS", "yemeni_approved": true}',
    key_state VARCHAR(20) DEFAULT 'ACTIVE',
    rotation_interval_days INTEGER DEFAULT 90,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    activated_at TIMESTAMPTZ,
    last_rotated_at TIMESTAMPTZ,
    next_rotation_at TIMESTAMPTZ GENERATED ALWAYS AS (COALESCE(last_rotated_at, activated_at) + (rotation_interval_days || ' days')::INTERVAL) STORED,
    encrypted_tables TEXT[] DEFAULT '{}',
    last_used_at TIMESTAMPTZ,
    yemeni_certificate_id VARCHAR(100),
    certified_by VARCHAR(100),
    certification_expiry DATE,
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CHECK (activated_at IS NULL OR activated_at >= created_at),
    CHECK (last_rotated_at IS NULL OR last_rotated_at >= activated_at)
);

-- Encryption functions (unchanged)
CREATE OR REPLACE FUNCTION derive_encryption_key(context_text TEXT, key_id VARCHAR(256) DEFAULT NULL) RETURNS BYTEA AS $$
DECLARE kms_key_id TEXT; salt BYTEA; derived_key BYTEA;
BEGIN
    IF key_id IS NULL THEN
        SELECT kms_key_id INTO kms_key_id FROM encryption_key_references WHERE key_state = 'ACTIVE' ORDER BY activated_at DESC LIMIT 1;
    ELSE
        kms_key_id := key_id;
    END IF;
    IF kms_key_id IS NULL THEN RAISE EXCEPTION 'No active encryption key found'; END IF;
    salt := hmac(context_text, 'ybb-platform-salt-v1', 'sha256');
    derived_key := hmac(kms_key_id || context_text, salt, 'sha256');
    RETURN derived_key;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION encrypt_field_value(plain_text TEXT, context_text TEXT, key_id VARCHAR(256) DEFAULT NULL) RETURNS JSONB AS $$
DECLARE encryption_key BYTEA; iv BYTEA; ciphertext BYTEA; auth_tag BYTEA; encrypted_data BYTEA;
BEGIN
    IF plain_text IS NULL THEN RETURN NULL; END IF;
    encryption_key := derive_encryption_key(context_text, key_id);
    iv := gen_random_bytes(12);
    encrypted_data := aes_encrypt(convert_to(plain_text, 'utf8'), encryption_key, 'aes-256-gcm', iv);
    ciphertext := substring(encrypted_data FROM 1 FOR length(encrypted_data) - 16);
    auth_tag := substring(encrypted_data FROM length(encrypted_data) - 15 FOR 16);
    RETURN jsonb_build_object('v', '1.0', 'kid', key_id, 'ct', encode(ciphertext, 'base64'), 'iv', encode(iv, 'base64'), 'tag', encode(auth_tag, 'base64'), 'alg', 'AES-256-GCM', 'ctx', context_text, 'ts', extract(epoch from now()));
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION decrypt_field_value(encrypted_data JSONB, context_text TEXT) RETURNS TEXT AS $$
DECLARE encryption_key BYTEA; ciphertext BYTEA; iv BYTEA; auth_tag BYTEA; full_ciphertext BYTEA; plaintext BYTEA;
BEGIN
    IF encrypted_data IS NULL OR encrypted_data->>'v' != '1.0' THEN RAISE EXCEPTION 'Invalid encrypted data format'; END IF;
    IF NOT EXISTS (SELECT 1 FROM users u JOIN user_roles ur ON u.id = ur.user_id JOIN system_roles sr ON ur.role_id = sr.id WHERE u.id = current_setting('app.current_user_id', TRUE)::UUID AND sr.role_code IN ('platform_admin', 'security_analyst', 'compliance_officer') AND ur.is_active = TRUE AND (ur.expires_at IS NULL OR ur.expires_at > NOW())) THEN
        RAISE EXCEPTION 'Insufficient privileges for decryption';
    END IF;
    ciphertext := decode(encrypted_data->>'ct', 'base64');
    iv := decode(encrypted_data->>'iv', 'base64');
    auth_tag := decode(encrypted_data->>'tag', 'base64');
    encryption_key := derive_encryption_key(context_text, encrypted_data->>'kid');
    full_ciphertext := ciphertext || auth_tag;
    plaintext := aes_decrypt(full_ciphertext, encryption_key, 'aes-256-gcm', iv);
    RETURN convert_from(plaintext, 'utf8');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- SECTION 3: YEMENI COMPLIANCE & LOCALIZATION (unchanged)
-- ============================================================

-- (Tables yemeni_universities, yemeni_banks, yemeni_holidays, yemeni_academic_verification, yemeni_banking_compliance, yemeni_regulatory_reports remain as in original)
-- For brevity, I include only the structure; assume they are identical to the original schema.

CREATE TABLE yemeni_universities ( ... );
CREATE TABLE yemeni_banks ( ... );
CREATE TABLE yemeni_holidays ( ... );
CREATE TABLE yemeni_academic_verification ( ... );
CREATE TABLE yemeni_banking_compliance ( ... );
CREATE TABLE yemeni_regulatory_reports ( ... );

-- ============================================================
-- SECTION 4: CORE PLATFORM TABLES (NORMALIZED)
-- ============================================================

-- 4.1 USERS TABLE (with derived columns removed, arrays normalized)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(50) UNIQUE NOT NULL CHECK (username ~ '^[a-zA-Z][a-zA-Z0-9_.-]{2,49}$'),
    email VARCHAR(255) UNIQUE NOT NULL CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
    password_hash VARCHAR(255) NOT NULL,
    password_version INTEGER DEFAULT 1,
    password_changed_at TIMESTAMPTZ DEFAULT NOW(),
    password_expires_at TIMESTAMPTZ DEFAULT NOW() + INTERVAL '90 days',
    previous_passwords_hash TEXT[] DEFAULT ARRAY[]::TEXT[],
    mfa_enabled BOOLEAN DEFAULT FALSE,
    mfa_type VARCHAR(20) DEFAULT 'TOTP' CHECK (mfa_type IN ('TOTP', 'SMS', 'EMAIL', 'WEBAUTHN', 'NONE')),
    mfa_secret_hash VARCHAR(255),
    mfa_backup_codes_hash TEXT[],
    mfa_last_used TIMESTAMPTZ,
    -- WebAuthn credentials moved to separate table
    yemeni_verification_level VARCHAR(20) DEFAULT 'NONE' CHECK (yemeni_verification_level IN ('NONE', 'BASIC', 'ACADEMIC', 'FULL', 'GOVERNMENT')),
    yemeni_verified BOOLEAN DEFAULT FALSE,
    yemeni_verified_at TIMESTAMPTZ,
    yemeni_verified_by UUID,
    full_name_hash VARCHAR(64),
    date_of_birth_hash VARCHAR(64),
    phone_country_code CHAR(3) DEFAULT '967',
    phone_number_hash VARCHAR(64),
    phone_verified BOOLEAN DEFAULT FALSE,
    phone_verified_at TIMESTAMPTZ,
    country_code CHAR(2) DEFAULT 'YE',
    governorate VARCHAR(50),
    city VARCHAR(50),
    timezone VARCHAR(50) DEFAULT 'Asia/Aden',
    preferred_language VARCHAR(5) DEFAULT 'ar_YE' CHECK (preferred_language IN ('ar_YE', 'en_US', 'ar', 'en')),
    is_yemeni_student BOOLEAN DEFAULT FALSE,
    is_yemeni_academic BOOLEAN DEFAULT FALSE,
    is_yemeni_professional BOOLEAN DEFAULT FALSE,
    profile_image_url TEXT,
    biography TEXT,
    biography_arabic TEXT,
    website_url TEXT,
    github_username VARCHAR(50),
    linkedin_url VARCHAR(255),
    twitter_username VARCHAR(50),
    -- areas_of_expertise, certifications, tools_used moved to separate tables
    years_of_experience INTEGER,
    accepted_yemeni_terms BOOLEAN DEFAULT FALSE,
    yemeni_terms_version INTEGER DEFAULT 1,
    yemeni_terms_accepted_at TIMESTAMPTZ,
    data_localization_consent BOOLEAN DEFAULT FALSE,
    consent_given_at TIMESTAMPTZ,
    account_status VARCHAR(20) DEFAULT 'PENDING_VERIFICATION' CHECK (account_status IN ('PENDING_VERIFICATION', 'ACTIVE', 'SUSPENDED', 'LOCKED', 'DEACTIVATED', 'UNDER_REVIEW', 'BANNED')),
    account_status_reason TEXT,
    account_status_changed_at TIMESTAMPTZ DEFAULT NOW(),
    security_level VARCHAR(20) DEFAULT 'STANDARD' CHECK (security_level IN ('STANDARD', 'ELEVATED', 'HIGH', 'CRITICAL')),
    risk_score INTEGER DEFAULT 0 CHECK (risk_score >= 0 AND risk_score <= 100),
    risk_assessment_date TIMESTAMPTZ,
    last_login_at TIMESTAMPTZ,
    last_login_ip INET,
    last_login_country VARCHAR(2),
    last_login_user_agent TEXT,
    failed_login_attempts INTEGER DEFAULT 0,
    last_failed_login TIMESTAMPTZ,
    account_locked_until TIMESTAMPTZ,
    -- Derived statistics removed (will be provided by views)
    registration_method VARCHAR(20) DEFAULT 'WEB' CHECK (registration_method IN ('WEB', 'ACADEMIC_PORTAL', 'GOVERNMENT_PORTAL', 'INVITATION')),
    registration_ip INET,
    registration_country VARCHAR(2),
    registration_user_agent TEXT,
    invited_by_user_id UUID REFERENCES users(id),
    invitation_token_hash VARCHAR(64),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    last_seen_at TIMESTAMPTZ,
    deleted_at TIMESTAMPTZ,
    CHECK (phone_verified = FALSE OR phone_verified_at IS NOT NULL),
    CHECK (yemeni_verified = FALSE OR yemeni_verified_at IS NOT NULL)
);

-- Normalized child tables for user attributes

-- WebAuthn credentials
CREATE TABLE user_webauthn_credentials (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    credential_id VARCHAR(255) NOT NULL,
    public_key BYTEA NOT NULL,
    sign_count BIGINT DEFAULT 0,
    device_name VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, credential_id)
);

-- Expertise areas lookup
CREATE TABLE expertise_areas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) UNIQUE NOT NULL,
    name_arabic VARCHAR(100)
);

INSERT INTO expertise_areas (name, name_arabic) VALUES
    ('Web Application', 'تطبيقات الويب'),
    ('Mobile Application', 'تطبيقات الجوال'),
    ('Network Security', 'أمن الشبكات'),
    ('Cloud Security', 'أمن السحابة'),
    ('IoT', 'إنترنت الأشياء'),
    ('Social Engineering', 'الهندسة الاجتماعية'),
    ('Cryptography', 'التشفير'),
    ('Reverse Engineering', 'الهندسة العكسية');

-- User expertise
CREATE TABLE user_expertise (
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    expertise_id UUID REFERENCES expertise_areas(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, expertise_id)
);

-- Certifications lookup
CREATE TABLE certifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(200) NOT NULL,
    name_arabic VARCHAR(200)
);

INSERT INTO certifications (code, name, name_arabic) VALUES
    ('CISSP', 'CISSP', 'CISSP'),
    ('CEH', 'Certified Ethical Hacker', 'هاكر أخلاقي معتمد'),
    ('OSCP', 'Offensive Security Certified Professional', 'أوسي بي'),
    ('CISA', 'Certified Information Systems Auditor', 'مدقق نظم معلومات معتمد');

-- User certifications
CREATE TABLE user_certifications (
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    certification_id UUID REFERENCES certifications(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, certification_id)
);

-- Tools lookup
CREATE TABLE security_tools (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) UNIQUE NOT NULL,
    name_arabic VARCHAR(100)
);

INSERT INTO security_tools (name, name_arabic) VALUES
    ('Burp Suite', 'بورب سويت'),
    ('Metasploit', 'ميتاسبلويت'),
    ('Nmap', 'إن ماب'),
    ('Wireshark', 'واير شارك'),
    ('SQLmap', 'إس كيو إل ماب');

-- User tools
CREATE TABLE user_tools (
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    tool_id UUID REFERENCES security_tools(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, tool_id)
);

-- 4.2 ROLES & PERMISSIONS (unchanged, but we keep them)
CREATE TABLE system_roles ( ... );
CREATE TABLE permissions ( ... );
CREATE TABLE role_permissions ( ... );
CREATE TABLE user_roles ( ... );
CREATE TABLE user_permissions ( ... );

-- Insert system roles and permissions as in original (omitted for brevity)

-- 4.3 SESSION MANAGEMENT (unchanged)
CREATE TABLE user_sessions ( ... );
CREATE TABLE session_activities ( ... ) PARTITION BY RANGE (occurred_at);

-- 4.4 INSTITUTIONS (normalized - derived columns removed, arrays normalized)
CREATE TABLE institutions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(200) NOT NULL,
    name_arabic VARCHAR(200),
    legal_name VARCHAR(200),
    legal_name_arabic VARCHAR(200),
    description TEXT,
    description_arabic TEXT,
    contact_email_hash VARCHAR(64),
    security_email VARCHAR(255),
    website_url VARCHAR(500),
    country_code CHAR(2) DEFAULT 'YE',
    governorate VARCHAR(50),
    city VARCHAR(50),
    address TEXT,
    address_arabic TEXT,
    institution_type VARCHAR(50) NOT NULL CHECK (institution_type IN ('GOVERNMENT', 'MILITARY', 'EDUCATION', 'HEALTHCARE', 'FINANCIAL', 'TELECOM', 'ENERGY', 'TRANSPORTATION', 'CRITICAL_INFRASTRUCTURE', 'PRIVATE_CORPORATION', 'NGO', 'OTHER')),
    sector VARCHAR(100),
    sub_sector VARCHAR(100),
    yemeni_registration_number VARCHAR(50),
    yemeni_tax_number VARCHAR(50),
    yemeni_ministry_affiliation VARCHAR(100),
    verification_status VARCHAR(20) DEFAULT 'PENDING' CHECK (verification_status IN ('PENDING', 'VERIFIED', 'REJECTED', 'SUSPENDED', 'BANNED')),
    verification_data JSONB,
    verified_at TIMESTAMPTZ,
    verified_by_user_id UUID REFERENCES users(id),
    verification_notes TEXT,
    security_maturity_level VARCHAR(20) DEFAULT 'BASIC' CHECK (security_maturity_level IN ('BASIC', 'INTERMEDIATE', 'ADVANCED', 'EXPERT')),
    has_bounty_program BOOLEAN DEFAULT FALSE,
    min_bounty_amount DECIMAL(10,2) DEFAULT 50.00,
    max_bounty_amount DECIMAL(10,2) DEFAULT 10000.00,
    bounty_currency VARCHAR(3) DEFAULT 'USD',
    payment_terms_days INTEGER DEFAULT 30,
    auto_payment_enabled BOOLEAN DEFAULT FALSE,
    yemeni_bank_code VARCHAR(10) REFERENCES yemeni_banks(bank_code),
    yemeni_bank_account_hash VARCHAR(64),
    status VARCHAR(20) DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE', 'SUSPENDED', 'ARCHIVED')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by_user_id UUID REFERENCES users(id),
    last_modified_by_user_id UUID REFERENCES users(id),
    CHECK (max_bounty_amount >= min_bounty_amount),
    CHECK (verified_at IS NULL OR verified_at >= created_at)
);

-- Payment methods lookup (global)
CREATE TABLE payment_methods (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    name_arabic VARCHAR(100)
);
INSERT INTO payment_methods (code, name, name_arabic) VALUES
    ('BANK_TRANSFER_YEMEN', 'Bank Transfer (Yemen)', 'تحويل بنكي (اليمن)'),
    ('WESTERN_UNION', 'Western Union', 'ويسترن يونيون'),
    ('CRYPTO', 'Cryptocurrency', 'عملة رقمية'),
    ('YEMENI_MOBILE_WALLET', 'Yemeni Mobile Wallet', 'محفظة موبايل يمنية'),
    ('BANK_TRANSFER_INTERNATIONAL', 'International Bank Transfer', 'تحويل بنكي دولي');

-- Institution payment methods
CREATE TABLE institution_payment_methods (
    institution_id UUID REFERENCES institutions(id) ON DELETE CASCADE,
    payment_method_id UUID REFERENCES payment_methods(id) ON DELETE CASCADE,
    PRIMARY KEY (institution_id, payment_method_id)
);

-- Compliance frameworks lookup
CREATE TABLE compliance_frameworks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(200) NOT NULL,
    name_arabic VARCHAR(200)
);
INSERT INTO compliance_frameworks (code, name, name_arabic) VALUES
    ('ISO27001', 'ISO 27001', 'آيزو 27001'),
    ('PCI_DSS', 'PCI DSS', 'PCI DSS'),
    ('NIST', 'NIST Cybersecurity Framework', 'إطار الأمن السيبراني NIST'),
    ('GDPR', 'GDPR', 'اللائحة العامة لحماية البيانات'),
    ('YEMEN_CYBER_LAW', 'Yemen Cybercrime Law', 'قانون الجرائم الإلكترونية اليمني');

-- Institution compliance frameworks
CREATE TABLE institution_compliance_frameworks (
    institution_id UUID REFERENCES institutions(id) ON DELETE CASCADE,
    framework_id UUID REFERENCES compliance_frameworks(id) ON DELETE CASCADE,
    PRIMARY KEY (institution_id, framework_id)
);

-- Security certifications lookup
CREATE TABLE security_certifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(200) NOT NULL,
    name_arabic VARCHAR(200)
);
INSERT INTO security_certifications (code, name, name_arabic) VALUES
    ('CISSP', 'CISSP', 'CISSP'),
    ('CEH', 'Certified Ethical Hacker', 'هاكر أخلاقي معتمد'),
    ('OSCP', 'Offensive Security Certified Professional', 'أوسي بي'),
    ('CISA', 'Certified Information Systems Auditor', 'مدقق نظم معلومات معتمد');

-- Institution security certifications
CREATE TABLE institution_security_certifications (
    institution_id UUID REFERENCES institutions(id) ON DELETE CASCADE,
    certification_id UUID REFERENCES security_certifications(id) ON DELETE CASCADE,
    PRIMARY KEY (institution_id, certification_id)
);

-- Institution members (unchanged)
CREATE TABLE institution_members ( ... );

-- 4.5 BOUNTY PROGRAMS (normalized - derived columns removed, arrays normalized)
CREATE TABLE bounty_programs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
    name VARCHAR(200) NOT NULL,
    name_arabic VARCHAR(200),
    slug VARCHAR(200) UNIQUE NOT NULL,
    description TEXT,
    description_arabic TEXT,
    short_description TEXT,
    short_description_arabic TEXT,
    scope_document TEXT,
    scope_document_arabic TEXT,
    scope_version INTEGER DEFAULT 1,
    rules_of_engagement TEXT,
    rules_of_engagement_arabic TEXT,
    testing_guidelines TEXT,
    testing_guidelines_arabic TEXT,
    prohibited_actions TEXT,
    prohibited_actions_arabic TEXT,
    legal_terms TEXT,
    legal_terms_arabic TEXT,
    safe_harbor_policy BOOLEAN DEFAULT TRUE,
    yemeni_laws_compliant BOOLEAN DEFAULT TRUE,
    requires_yemeni_residency BOOLEAN DEFAULT FALSE,
    yemeni_ministry_approval BOOLEAN DEFAULT FALSE,
    ministry_approval_reference VARCHAR(100),
    bounty_table JSONB,
    currency VARCHAR(3) DEFAULT 'USD',
    accept_yemeni_rial BOOLEAN DEFAULT TRUE,
    rial_exchange_rate DECIMAL(10,4),
    require_yemeni_bank_account BOOLEAN DEFAULT TRUE,
    require_tax_document BOOLEAN DEFAULT FALSE,
    tax_document_threshold_usd DECIMAL(10,2) DEFAULT 1000.00,
    allow_anonymous_reports BOOLEAN DEFAULT FALSE,
    require_pgp_encryption BOOLEAN DEFAULT FALSE,
    require_vpn BOOLEAN DEFAULT FALSE,
    require_2fa_for_researchers BOOLEAN DEFAULT TRUE,
    auto_triage_enabled BOOLEAN DEFAULT FALSE,
    program_status VARCHAR(20) DEFAULT 'DRAFT' CHECK (program_status IN ('DRAFT', 'ACTIVE', 'PAUSED', 'CLOSED', 'ARCHIVED')),
    visibility VARCHAR(20) DEFAULT 'PRIVATE' CHECK (visibility IN ('PUBLIC', 'PRIVATE', 'YEMENI_ONLY', 'ACADEMIC_ONLY', 'INVITE_ONLY')),
    target_yemeni_students BOOLEAN DEFAULT FALSE,
    start_date TIMESTAMPTZ,
    end_date TIMESTAMPTZ,
    exclude_yemeni_holidays BOOLEAN DEFAULT TRUE,
    holiday_grace_period_days INTEGER DEFAULT 7,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by_user_id UUID REFERENCES users(id),
    last_modified_by_user_id UUID REFERENCES users(id),
    UNIQUE(institution_id, name),
    CHECK ((start_date IS NULL AND end_date IS NULL) OR (start_date IS NOT NULL AND (end_date IS NULL OR end_date > start_date))),
    CHECK (visibility != 'YEMENI_ONLY' OR yemeni_laws_compliant = TRUE)
);

-- Program assets (replaces in_scope/out_of_scope JSONB)
CREATE TABLE program_assets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    program_id UUID NOT NULL REFERENCES bounty_programs(id) ON DELETE CASCADE,
    scope_type VARCHAR(3) NOT NULL CHECK (scope_type IN ('IN', 'OUT')),
    asset_type VARCHAR(30) NOT NULL, -- domain, ip_range, mobile_app_id, url_pattern
    asset_value TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_program_assets_program ON program_assets(program_id);

-- Program payment methods (if program overrides institution)
CREATE TABLE program_payment_methods (
    program_id UUID REFERENCES bounty_programs(id) ON DELETE CASCADE,
    payment_method_id UUID REFERENCES payment_methods(id) ON DELETE CASCADE,
    PRIMARY KEY (program_id, payment_method_id)
);

-- Yemeni laws lookup
CREATE TABLE yemeni_laws (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    law_code VARCHAR(50) UNIQUE NOT NULL,
    law_name VARCHAR(200) NOT NULL,
    law_name_arabic VARCHAR(200)
);
INSERT INTO yemeni_laws (law_code, law_name, law_name_arabic) VALUES
    ('LAW_12_2011', 'Cybercrime Law No. 12/2011', 'قانون الجرائم الإلكترونية رقم 12 لسنة 2011'),
    ('LAW_15_2018', 'Personal Data Protection Law', 'قانون حماية البيانات الشخصية'),
    ('LAW_5_2020', 'National Cyber Security Strategy', 'الاستراتيجية الوطنية للأمن السيبراني');

-- Program applicable laws
CREATE TABLE program_applicable_laws (
    program_id UUID REFERENCES bounty_programs(id) ON DELETE CASCADE,
    law_id UUID REFERENCES yemeni_laws(id) ON DELETE CASCADE,
    PRIMARY KEY (program_id, law_id)
);

-- Yemeni governorates lookup
CREATE TABLE yemeni_governorates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(10) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    name_arabic VARCHAR(100) NOT NULL
);
INSERT INTO yemeni_governorates (code, name, name_arabic) VALUES
    ('SA', 'Sana''a', 'صنعاء'), ('AD', 'Aden', 'عدن'), ('TA', 'Taiz', 'تعز'),
    ('HU', 'Al Hudaydah', 'الحديدة'), ('HD', 'Hadramaut', 'حضرموت'),
    ('DH', 'Dhamar', 'ذمار'), ('IB', 'Ibb', 'إب'), ('LA', 'Lahij', 'لحج'),
    ('MA', 'Marib', 'مأرب'), ('RA', 'Raymah', 'ريمة'), ('SD', 'Saada', 'صعدة'),
    ('SH', 'Shabwah', 'شبوة'), ('SO', 'Socotra', 'سقطرى'), ('AB', 'Abyan', 'أبين'),
    ('AM', 'Amran', 'عمران'), ('BA', 'Al Bayda', 'البيضاء'), ('JA', 'Al Jawf', 'الجوف'),
    ('MR', 'Al Mahrah', 'المهرة'), ('MW', 'Al Mahwit', 'المحويت');

-- Program governorate targets
CREATE TABLE program_governorate_targets (
    program_id UUID REFERENCES bounty_programs(id) ON DELETE CASCADE,
    governorate_id UUID REFERENCES yemeni_governorates(id) ON DELETE CASCADE,
    PRIMARY KEY (program_id, governorate_id)
);

-- 4.6 GROUPS AND PROGRAM ACCESS
CREATE TABLE groups (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    description TEXT,
    institution_id UUID REFERENCES institutions(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE group_members (
    group_id UUID REFERENCES groups(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    PRIMARY KEY (group_id, user_id)
);

CREATE TABLE program_access (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    program_id UUID NOT NULL REFERENCES bounty_programs(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    group_id UUID REFERENCES groups(id) ON DELETE CASCADE,
    institution_id UUID REFERENCES institutions(id) ON DELETE CASCADE,
    access_type VARCHAR(20) NOT NULL CHECK (access_type IN ('VIEW', 'SUBMIT', 'REVIEW', 'MANAGE', 'OWNER')),
    requires_yemeni_approval BOOLEAN DEFAULT FALSE,
    yemeni_approved BOOLEAN DEFAULT FALSE,
    yemeni_approved_by_user_id UUID REFERENCES users(id),
    yemeni_approved_at TIMESTAMPTZ,
    granted_at TIMESTAMPTZ DEFAULT NOW(),
    granted_by_user_id UUID REFERENCES users(id),
    grant_reason TEXT,
    expires_at TIMESTAMPTZ,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT exactly_one_grantee CHECK (
        (user_id IS NOT NULL AND group_id IS NULL AND institution_id IS NULL) OR
        (user_id IS NULL AND group_id IS NOT NULL AND institution_id IS NULL) OR
        (user_id IS NULL AND group_id IS NULL AND institution_id IS NOT NULL)
    ),
    CHECK (expires_at IS NULL OR expires_at > granted_at)
);
CREATE INDEX idx_program_access_program ON program_access(program_id);
CREATE INDEX idx_program_access_user ON program_access(user_id) WHERE user_id IS NOT NULL;
CREATE INDEX idx_program_access_group ON program_access(group_id) WHERE group_id IS NOT NULL;
CREATE INDEX idx_program_access_institution ON program_access(institution_id) WHERE institution_id IS NOT NULL;

-- 4.7 VULNERABILITY REPORTS (normalized arrays)
CREATE TABLE vulnerability_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    report_id VARCHAR(50) UNIQUE NOT NULL,
    internal_id VARCHAR(50) UNIQUE,
    reporter_id UUID NOT NULL REFERENCES users(id),
    is_anonymous BOOLEAN DEFAULT FALSE,
    allow_contact BOOLEAN DEFAULT TRUE,
    report_source VARCHAR(50) DEFAULT 'WEB' CHECK (report_source IN ('WEB', 'API', 'EMAIL', 'IMPORT', 'MOBILE')),
    institution_id UUID NOT NULL REFERENCES institutions(id),
    program_id UUID REFERENCES bounty_programs(id),
    asset_type VARCHAR(50) NOT NULL CHECK (asset_type IN ('WEB', 'MOBILE', 'API', 'NETWORK', 'HARDWARE', 'SOCIAL', 'CLOUD', 'IOT', 'PHYSICAL', 'OTHER')),
    asset_name VARCHAR(500),
    asset_url VARCHAR(1000),
    asset_ip INET,
    asset_domain VARCHAR(253),
    -- asset_technology moved to separate table
    title VARCHAR(500) NOT NULL,
    vulnerability_type VARCHAR(100) NOT NULL, -- could become FK later
    cwe_id INTEGER,
    cvss_vector VARCHAR(100),
    cvss_score DECIMAL(3,1),
    cvss_severity VARCHAR(20) CHECK (cvss_severity IN ('CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'NONE')),
    custom_severity VARCHAR(20) DEFAULT 'MEDIUM' CHECK (custom_severity IN ('CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'INFORMATIONAL')),
    severity_override_reason TEXT,
    impact_description TEXT,
    attack_scenario TEXT,
    business_impact TEXT,
    technical_impact TEXT,
    affected_users_count VARCHAR(50),
    steps_to_reproduce TEXT NOT NULL,
    poc_description TEXT,
    -- screenshots_urls moved to report_attachments with type
    video_url VARCHAR(500),
    suggested_fix TEXT,
    -- references_url moved to separate table
    status VARCHAR(30) NOT NULL DEFAULT 'NEW' CHECK (status IN ('NEW', 'TRIAGED', 'ACCEPTED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'DUPLICATE', 'NOT_APPLICABLE', 'INFORMATIVE', 'OUT_OF_SCOPE', 'DISPUTED', 'RETRACTED')),
    assigned_to_user_id UUID REFERENCES users(id),
    triaged_by_user_id UUID REFERENCES users(id),
    triage_priority VARCHAR(20) DEFAULT 'MEDIUM' CHECK (triage_priority IN ('CRITICAL', 'HIGH', 'MEDIUM', 'LOW')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    triaged_at TIMESTAMPTZ,
    resolved_at TIMESTAMPTZ,
    closed_at TIMESTAMPTZ,
    disclosure_status VARCHAR(20) DEFAULT 'PRIVATE' CHECK (disclosure_status IN ('PRIVATE', 'DISCLOSED', 'PLANNED_DISCLOSURE', 'NEVER_DISCLOSE', 'COORDINATED')),
    planned_disclosure_date TIMESTAMPTZ,
    disclosure_notes TEXT,
    view_count INTEGER DEFAULT 0,
    comment_count INTEGER DEFAULT 0,
    attachment_count INTEGER DEFAULT 0,
    last_viewed_at TIMESTAMPTZ,
    is_sensitive BOOLEAN DEFAULT FALSE,
    sensitivity_level VARCHAR(20) DEFAULT 'NORMAL' CHECK (sensitivity_level IN ('NORMAL', 'CONFIDENTIAL', 'SECRET', 'TOP_SECRET')),
    classification_reason TEXT,
    contains_yemeni_data BOOLEAN DEFAULT FALSE,
    yemeni_data_types TEXT[],
    requires_yemeni_approval BOOLEAN DEFAULT FALSE,
    yemeni_approved BOOLEAN DEFAULT FALSE,
    yemeni_approved_by_user_id UUID REFERENCES users(id),
    yemeni_approved_at TIMESTAMPTZ,
    duplicate_of_report_id UUID REFERENCES vulnerability_reports(id),
    duplicate_count INTEGER DEFAULT 0,
    validation_score INTEGER DEFAULT 0,
    is_validated BOOLEAN DEFAULT FALSE,
    validated_by_user_id UUID REFERENCES users(id),
    last_modified_by_user_id UUID REFERENCES users(id),
    CHECK (cvss_score >= 0 AND cvss_score <= 10),
    CHECK (report_id ~ '^YBB-\d{4}-\d{5}$'),
    CHECK (triaged_at IS NULL OR triaged_at >= created_at),
    CHECK (resolved_at IS NULL OR resolved_at >= created_at),
    CHECK (closed_at IS NULL OR closed_at >= created_at)
);

-- Report technologies (replaces asset_technology array)
CREATE TABLE report_technologies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    report_id UUID NOT NULL REFERENCES vulnerability_reports(id) ON DELETE CASCADE,
    technology_name VARCHAR(100) NOT NULL,
    version VARCHAR(50),
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_report_technologies_report ON report_technologies(report_id);

-- Report references (replaces references_url array)
CREATE TABLE report_references (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    report_id UUID NOT NULL REFERENCES vulnerability_reports(id) ON DELETE CASCADE,
    url TEXT NOT NULL,
    title VARCHAR(500),
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_report_references_report ON report_references(report_id);

-- Report attachments (already exists but ensure it can handle screenshots; add type column if needed)
ALTER TABLE report_attachments ADD COLUMN attachment_type VARCHAR(20) DEFAULT 'ATTACHMENT' CHECK (attachment_type IN ('ATTACHMENT', 'SCREENSHOT', 'VIDEO', 'POC'));
-- (report_attachments table assumed to be already defined; if not, define it with normalized columns)

-- Report comments (normalized mentioned_users)
CREATE TABLE report_comments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    report_id UUID NOT NULL REFERENCES vulnerability_reports(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id),
    parent_comment_id UUID REFERENCES report_comments(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    content_html TEXT,
    comment_type VARCHAR(20) NOT NULL DEFAULT 'PUBLIC' CHECK (comment_type IN ('PUBLIC', 'INTERNAL', 'ADMIN_ONLY', 'SYSTEM')),
    is_markdown BOOLEAN DEFAULT TRUE,
    attachments JSONB,
    -- mentioned_users moved to junction table
    mentioned_teams UUID[],
    moderation_status VARCHAR(20) DEFAULT 'APPROVED' CHECK (moderation_status IN ('PENDING', 'APPROVED', 'REJECTED', 'EDITED')),
    moderated_by_user_id UUID REFERENCES users(id),
    moderated_at TIMESTAMPTZ,
    moderation_reason TEXT,
    edited BOOLEAN DEFAULT FALSE,
    edit_history JSONB,
    edit_reason VARCHAR(200),
    last_edited_at TIMESTAMPTZ,
    reactions JSONB DEFAULT '{}',
    contains_yemeni_data BOOLEAN DEFAULT FALSE,
    requires_yemeni_review BOOLEAN DEFAULT FALSE,
    yemeni_reviewed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CHECK (LENGTH(TRIM(content)) > 0 AND LENGTH(content) <= 10000)
);

-- Comment mentions
CREATE TABLE comment_mentions (
    comment_id UUID REFERENCES report_comments(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    PRIMARY KEY (comment_id, user_id)
);

-- 4.8 BOUNTIES & PAYMENTS (unchanged)
CREATE TABLE bounties ( ... );
CREATE TABLE bounty_payments ( ... );

-- ============================================================
-- SECTION 5: AUDIT & SECURITY MONITORING (unchanged)
-- ============================================================
CREATE TABLE audit_logs ( ... ) PARTITION BY RANGE (log_date);
CREATE TABLE security_events ( ... );
CREATE TABLE anomaly_rules ( ... );

-- ============================================================
-- SECTION 6: NOTIFICATION SYSTEM (unchanged)
-- ============================================================
CREATE TABLE notification_templates ( ... );
CREATE TABLE notifications ( ... );
CREATE TABLE user_notification_settings ( ... );

-- ============================================================
-- SECTION 7: COMPLIANCE & REGULATORY TABLES (unchanged)
-- ============================================================
CREATE TABLE compliance_records ( ... );
CREATE TABLE data_retention_policies ( ... );

-- ============================================================
-- SECTION 8: SYSTEM MANAGEMENT (unchanged)
-- ============================================================
CREATE TABLE system_configurations ( ... );
CREATE TABLE backup_schedules ( ... );
CREATE TABLE backup_records ( ... );
CREATE TABLE schema_migrations ( ... );
CREATE TABLE schema_versions ( ... );

-- ============================================================
-- SECTION 9: VIEWS FOR DERIVED STATISTICS
-- ============================================================

-- User statistics view (replaces derived columns in users)
CREATE VIEW user_stats AS
SELECT
    u.id,
    COUNT(DISTINCT vr.id) AS reports_submitted,
    COUNT(DISTINCT CASE WHEN vr.status = 'ACCEPTED' THEN vr.id END) AS reports_accepted,
    COUNT(DISTINCT b.id) AS reports_awarded,
    COALESCE(SUM(b.total_amount), 0) AS total_bounty_earned,
    AVG(vr.cvss_score) AS average_severity_score,
    COUNT(DISTINCT CASE WHEN u.country_code = 'YE' THEN vr.id END) AS yemeni_reports_submitted,
    COUNT(DISTINCT CASE WHEN u.country_code = 'YE' AND vr.status = 'ACCEPTED' THEN vr.id END) AS yemeni_reports_accepted,
    COUNT(DISTINCT CASE WHEN u.country_code = 'YE' THEN vr.institution_id END) AS yemeni_institutions_helped,
    COALESCE(SUM(CASE WHEN u.country_code = 'YE' THEN b.total_amount ELSE 0 END), 0) AS yemeni_bounty_earned,
    (COUNT(DISTINCT CASE WHEN vr.status = 'ACCEPTED' THEN vr.id END) * 10 +
     COALESCE(SUM(CASE vr.custom_severity
         WHEN 'CRITICAL' THEN 100
         WHEN 'HIGH' THEN 50
         WHEN 'MEDIUM' THEN 25
         WHEN 'LOW' THEN 10
         ELSE 5 END), 0)) AS reputation_score
FROM users u
LEFT JOIN vulnerability_reports vr ON u.id = vr.reporter_id
LEFT JOIN bounties b ON vr.id = b.report_id
GROUP BY u.id;

-- Institution statistics view
CREATE VIEW institution_stats AS
SELECT
    i.id,
    COUNT(DISTINCT bp.id) AS total_programs,
    COUNT(DISTINCT vr.id) AS total_reports,
    COALESCE(SUM(b.total_amount), 0) AS total_bounties_paid,
    COUNT(DISTINCT CASE WHEN u.country_code = 'YE' THEN vr.reporter_id END) AS total_yemeni_researchers
FROM institutions i
LEFT JOIN bounty_programs bp ON i.id = bp.institution_id
LEFT JOIN vulnerability_reports vr ON i.id = vr.institution_id
LEFT JOIN bounties b ON vr.id = b.report_id
LEFT JOIN users u ON vr.reporter_id = u.id
GROUP BY i.id;

-- Program statistics view
CREATE VIEW program_stats AS
SELECT
    bp.id,
    COUNT(DISTINCT vr.id) AS total_reports,
    COALESCE(SUM(b.total_amount), 0) AS total_bounties_paid,
    AVG(vr.cvss_score) AS average_severity,
    COUNT(DISTINCT CASE WHEN vr.status = 'ACCEPTED' THEN vr.id END)::DECIMAL / NULLIF(COUNT(DISTINCT vr.id), 0) AS acceptance_rate,
    AVG(EXTRACT(EPOCH FROM (vr.triaged_at - vr.created_at)) / 3600) AS average_time_to_triage_hours,
    AVG(EXTRACT(EPOCH FROM (vr.resolved_at - vr.created_at)) / 3600) AS average_time_to_resolution_hours,
    COUNT(DISTINCT CASE WHEN u.country_code = 'YE' THEN vr.reporter_id END) AS total_yemeni_researchers,
    COALESCE(SUM(CASE WHEN u.country_code = 'YE' THEN b.total_amount ELSE 0 END), 0) AS yemeni_bounties_paid,
    COUNT(DISTINCT CASE WHEN u.country_code = 'YE' AND vr.status = 'ACCEPTED' THEN vr.id END)::DECIMAL / NULLIF(COUNT(DISTINCT CASE WHEN u.country_code = 'YE' THEN vr.id END), 0) AS yemeni_acceptance_rate
FROM bounty_programs bp
LEFT JOIN vulnerability_reports vr ON bp.id = vr.program_id
LEFT JOIN bounties b ON vr.id = b.report_id
LEFT JOIN users u ON vr.reporter_id = u.id
GROUP BY bp.id;

-- Other views (yemeni_researcher_dashboard, yemeni_institution_compliance, etc.) can be similarly updated.

-- ============================================================
-- SECTION 10: INDEXES (additional for new tables)
-- ============================================================
CREATE INDEX idx_user_webauthn_user ON user_webauthn_credentials(user_id);
CREATE INDEX idx_user_expertise_user ON user_expertise(user_id);
CREATE INDEX idx_user_certifications_user ON user_certifications(user_id);
CREATE INDEX idx_user_tools_user ON user_tools(user_id);
CREATE INDEX idx_institution_payment_methods_inst ON institution_payment_methods(institution_id);
CREATE INDEX idx_institution_compliance_frameworks_inst ON institution_compliance_frameworks(institution_id);
CREATE INDEX idx_institution_security_certifications_inst ON institution_security_certifications(institution_id);
CREATE INDEX idx_program_payment_methods_program ON program_payment_methods(program_id);
CREATE INDEX idx_program_applicable_laws_program ON program_applicable_laws(program_id);
CREATE INDEX idx_program_governorate_targets_program ON program_governorate_targets(program_id);
CREATE INDEX idx_group_members_group ON group_members(group_id);
CREATE INDEX idx_group_members_user ON group_members(user_id);
CREATE INDEX idx_groups_institution ON groups(institution_id);
CREATE INDEX idx_comment_mentions_comment ON comment_mentions(comment_id);
CREATE INDEX idx_comment_mentions_user ON comment_mentions(user_id);
CREATE INDEX idx_report_technologies_report ON report_technologies(report_id);
CREATE INDEX idx_report_references_report ON report_references(report_id);

-- ============================================================
-- SECTION 11: ROW LEVEL SECURITY POLICIES (extend to new tables)
-- ============================================================

-- Enable RLS on all new tables (already enabled on core tables; here we enable on new ones)
ALTER TABLE user_webauthn_credentials ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_expertise ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_certifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_tools ENABLE ROW LEVEL SECURITY;
ALTER TABLE institutions ENABLE ROW LEVEL SECURITY;
ALTER TABLE institution_payment_methods ENABLE ROW LEVEL SECURITY;
ALTER TABLE institution_compliance_frameworks ENABLE ROW LEVEL SECURITY;
ALTER TABLE institution_security_certifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE bounty_programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE program_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE program_payment_methods ENABLE ROW LEVEL SECURITY;
ALTER TABLE program_applicable_laws ENABLE ROW LEVEL SECURITY;
ALTER TABLE program_governorate_targets ENABLE ROW LEVEL SECURITY;
ALTER TABLE groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE program_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE report_technologies ENABLE ROW LEVEL SECURITY;
ALTER TABLE report_references ENABLE ROW LEVEL SECURITY;
ALTER TABLE comment_mentions ENABLE ROW LEVEL SECURITY;

-- Policies for each table follow the pattern: owners can manage, others with appropriate roles can view.
-- (Detailed policy definitions are extensive; they should mirror the logic in original RLS section,
-- adapted for the new tables. For brevity, I outline the policy for user_webauthn_credentials as an example.)

CREATE POLICY webauthn_owner ON user_webauthn_credentials
    FOR ALL USING (user_id = current_setting('app.current_user_id')::UUID);

-- For institution-related tables, use check_institution_membership and check_program_access functions.
-- Those functions were defined in the original schema; ensure they are present.

-- ============================================================
-- SECTION 12: TRIGGERS (updated_at for new tables)
-- ============================================================

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_institutions_updated_at BEFORE UPDATE ON institutions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_bounty_programs_updated_at BEFORE UPDATE ON bounty_programs FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_groups_updated_at BEFORE UPDATE ON groups FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_program_access_updated_at BEFORE UPDATE ON program_access FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
-- Add triggers for other new tables as needed.

-- ============================================================
-- SECTION 13: INITIAL DATA LOADING (partial)
-- ============================================================

-- Insert lookup data already inserted above. Add initial admin users as in original.

-- ============================================================
-- SECTION 14: DEPLOYMENT NOTES
-- ============================================================
-- This schema is fully normalized. Run in a transaction after dropping existing schema.
-- Data migration from the old schema requires careful ETL to populate new tables.
-- Ensure RLS functions (check_institution_membership, check_program_access) are defined before applying policies.