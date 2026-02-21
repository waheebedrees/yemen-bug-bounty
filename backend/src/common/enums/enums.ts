export enum YemenGovernorate {
  ADEN = 'Aden',
  AMRAN = 'Amran',
  ABYAN = 'Abyan',
  AL_BAYDA = 'Al_Bayda',
  AL_DHALEE = 'Al_Dhalee',
  AL_HUDAYDAH = 'Al_Hudaydah',
  AL_JAWF = 'Al_Jawf',
  AL_MAHRAH = 'Al_Mahrah',
  AL_MAHWIT = 'Al_Mahwit',
  AMANAT_AL_ASIMAH = 'Amanat_Al_Asimah',
  DHAMAR = 'Dhamar',
  HADRAMOUT = 'Hadramaut',
  HAJJAH = 'Hajjah',
  IBB = 'Ibb',
  LAHIJ = 'Lahij',
  MARIB = 'Marib',
  RAYMAH = 'Raymah',
  SAADA = 'Saada',
  SANAA = 'Sanaa',
  SHABWAH = 'Shabwah',
  SOCOTRA = 'Socotra',
  TAIZ = 'Taiz',
}

export enum YemenInstitutionType {
  GOVERNMENT_MINISTRY = 'government_ministry',
  GOVERNMENT_AGENCY = 'government_agency',
  MILITARY = 'military',
  SECURITY_FORCES = 'security_forces',
  CENTRAL_BANK = 'central_bank',
  COMMERCIAL_BANK = 'commercial_bank',
  TELECOM = 'telecom',
  ENERGY_OIL_GAS = 'energy_oil_gas',
  WATER_SANITATION = 'water_sanitation',
  HEALTH_HOSPITAL = 'health_hospital',
  EDUCATION_UNIVERSITY = 'education_university',
  TRANSPORTATION = 'transportation',
  CRITICAL_INFRASTRUCTURE = 'critical_infrastructure',
  PRIVATE_CORPORATION = 'private_corporation',
  NGO_INTERNATIONAL = 'ngo_international',
  OTHER = 'other',
}

export enum YemenComplianceStatus {
  PENDING = 'pending',
  UNDER_REVIEW = 'under_review',
  NCA_APPROVED = 'nca_approved',
  CB_APPROVED = 'cb_approved',
  COMPLIANCE_MET = 'compliance_met',
  NON_COMPLIANT = 'non_compliant',
  SUSPENDED = 'suspended',
}

export enum YemenPaymentMethod {
  BANK_TRANSFER_YER = 'bank_transfer_yer',
  BANK_TRANSFER_USD = 'bank_transfer_usd',
  WESTERN_UNION = 'western_union',
  MONEYGRAM = 'moneygram',
  HAWALA = 'hawala',
  CRYPTO = 'crypto',
  PAYPAL = 'paypal',
  CASH_DELIVERY = 'cash_delivery',
  OTHER = 'other',
}

export enum YemenClassificationLevel {
  PUBLIC = 'public',
  INTERNAL = 'internal',
  CONFIDENTIAL = 'confidential',
  SECRET = 'secret',
  TOP_SECRET = 'top_secret',
  RESTRICTED = 'restricted',
}

export enum AccountStatus {
  PENDING_VERIFICATION = 'pending_verification',
  ACTIVE = 'active',
  SUSPENDED = 'suspended',
  LOCKED = 'locked',
  DEACTIVATED = 'deactivated',
  UNDER_REVIEW = 'under_review',
}

export enum SecurityLevel {
  STANDARD = 'standard',
  ELEVATED = 'elevated',
  HIGH = 'high',
  CRITICAL = 'critical',
}

export enum MFAType {
  TOTP = 'totp',
  SMS = 'sms',
  EMAIL = 'email',
  WEBAUTHN = 'webauthn',
}

export enum ReportSource {
  WEB = 'web',
  API = 'api',
  EMAIL = 'email',
  IMPORT = 'import',
  MOBILE = 'mobile',
}

export enum AssetType {
  WEB = 'web',
  MOBILE = 'mobile',
  API = 'api',
  NETWORK = 'network',
  HARDWARE = 'hardware',
  SOCIAL = 'social',
  CLOUD = 'cloud',
  IOT = 'iot',
  PHYSICAL = 'physical',
  OTHER = 'other',
}

export enum ReportStatus {
  NEW = 'new',
  TRIAGED = 'triaged',
  ACCEPTED = 'accepted',
  IN_PROGRESS = 'in_progress',
  RESOLVED = 'resolved',
  CLOSED = 'closed',
  DUPLICATE = 'duplicate',
  NOT_APPLICABLE = 'not_applicable',
  INFORMATIVE = 'informative',
  OUT_OF_SCOPE = 'out_of_scope',
  DISPUTED = 'disputed',
  RETRACTED = 'retracted',
}

export enum SeverityLevel {
  CRITICAL = 'critical',
  HIGH = 'high',
  MEDIUM = 'medium',
  LOW = 'low',
  INFORMATIONAL = 'informational',
}

export enum BountyStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  PAID = 'paid',
  CANCELLED = 'cancelled',
  DISPUTED = 'disputed',
  ON_HOLD = 'on_hold',
}

export enum PaymentStatus {
  DRAFT = 'draft',
  PENDING_APPROVAL = 'pending_approval',
  APPROVED = 'approved',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
  REVERSED = 'reversed',
  REFUNDED = 'refunded',
}

export enum InstitutionStatus {
  PENDING_APPROVAL = 'pending_approval',
  ACTIVE = 'active',
  SUSPENDED = 'suspended',
  BANNED = 'banned',
  INACTIVE = 'inactive',
}

export enum MembershipStatus {
  PENDING = 'pending',
  ACTIVE = 'active',
  SUSPENDED = 'suspended',
  REMOVED = 'removed',
  INVITED = 'invited',
}

export enum ProgramStatus {
  DRAFT = 'draft',
  ACTIVE = 'active',
  PAUSED = 'paused',
  CLOSED = 'closed',
  ARCHIVED = 'archived',
}

export enum ProgramVisibility {
  PUBLIC = 'public',
  PRIVATE = 'private',
  INVITE_ONLY = 'invite_only',
  VIP_ONLY = 'vip_only',
}
