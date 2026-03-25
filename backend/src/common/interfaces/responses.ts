// import {
//   BountyStatus,
//   BulkOperationStatus,
//   ComplianceRecordStatus,
//   ComplianceRecordType,
//   DataRetentionAction,
//   DisputePriority,
//   DisputeStatus,
//   FileCategory,
//   FileScanStatus,
//   JobStatus,
//   JobType,
//   NotificationChannel,
//   PaymentGatewayProvider,
//   PaymentMethodType,
//   PaymentTransactionStatus,
//   PermissionRiskLevel,
//   ProgramStatus,
//   ProgramVisibility,
//   ReportStatus,
//   SearchEntityType,
//   SecurityEventCategory,
//   SecurityEventSeverity,
//   SecurityEventStatus,
//   Severity,
//   SupportTicketCategory,
//   SupportTicketStatus,
//   YemeniVerificationLevel,
// } from './enum';

// export interface UserProfile {
//   id: string;
//   username: string;
//   email?: string;
//   profileImageUrl?: string;
//   bio?: string;
//   bioArabic?: string;
//   countryCode: string;
//   governorate?: string;
//   city?: string;
//   yemeniVerified: boolean;
//   yemeniVerificationLevel: YemeniVerificationLevel;

//   isYemeniStudent: boolean;
//   isYemeniAcademic: boolean;
//   isYemeniProfessional: boolean;
//   areasOfExpertise?: string[];
//   certifications?: string[];
//   reputationScore: number;
//   reportsSubmitted: number;
//   reportsAccepted: number;
//   totalBountyEarned: number;
//   createdAt: string;
// }

// export interface NotificationTemplate {
//   id: string;
//   templateKey: string;
//   templateName: string;
//   templateNameArabic?: string;
//   description?: string;
//   subjectTemplate?: string;
//   subjectTemplateArabic?: string;
//   bodyTemplate: string;
//   bodyTemplateArabic?: string;
//   bodyHtmlTemplate?: string;
//   bodyHtmlTemplateArabic?: string;
//   channels: NotificationChannel[];
//   category?: string;
//   isActive: boolean;
//   version: number;
//   createdAt: string;
//   updatedAt: string;
// }

// // New response interfaces
// export interface SecurityConfiguration {
//   id: string;
//   configKey: string;
//   configGroup: string;
//   description?: string;
//   configValue: any;
//   version: number;
//   previousValue?: any;
//   changeReason?: string;
//   updatedAt: string;
//   updatedBy?: string;
// }

// export interface SchemaMigration {
//   id: string;
//   migrationName: string;
//   migrationHash: string;
//   version: string;
//   executedAt: string;
//   executionTimeMs: number;
//   status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'ROLLED_BACK';
//   errorMessage?: string;
// }

// export interface SchemaVersion {
//   version: string;
//   description?: string;
//   releaseDate: string;
//   isActive: boolean;
// }

// export interface EncryptionKeyReference {
//   id: string;
//   kmsKeyId: string;
//   keyAlias: string;
//   keyDescription?: string;
//   keySpec: {
//     algorithm: string;
//     keySize: number;
//     origin: string;
//     yemeniApproved: boolean;
//   };
//   keyState: 'CREATING' | 'ACTIVE' | 'ROTATING' | 'INACTIVE' | 'DELETED';
//   rotationIntervalDays: number;
//   createdAt: string;
//   activatedAt?: string;
//   lastRotatedAt?: string;
//   nextRotationAt?: string;
//   encryptedTables: string[];
//   lastUsedAt?: string;
//   yemeniCertificateId?: string;
//   certifiedBy?: string;
//   certificationExpiry?: string;
// }

// export interface UserSession {
//   id: string;
//   userId: string;
//   deviceName?: string;
//   deviceType: string;
//   ipAddress: string;
//   ipCountry?: string;
//   userAgent: string;
//   issuedAt: string;
//   lastActivityAt: string;
//   expiresAt: string;
//   isRevoked: boolean;
// }
// /**
//  * Result of verifying the audit log hash chain.
//  */
// export interface AuditChainVerificationResult {
//   valid: boolean; // True if the entire chain (or specified range) is valid
//   firstInvalidBlock?: number; // Block number of the first inconsistency, if any
//   blocksChecked: number; // Number of blocks that were verified
//   error?: string; // Description of the error, if validation failed
// }

// /**
//  * Latest block information in the audit log chain.
//  */
// export interface AuditChainTip {
//   blockNumber: number; // Highest block number
//   hash: string; // Hash of the latest log entry
//   timestamp: string; // Timestamp of the latest log entry
// }

// export interface UserDetail extends UserProfile {
//   phone?: string;
//   email: string;
//   mfaEnabled: boolean;
//   accountStatus: string;
//   securityLevel: string;
//   riskScore: number;
//   lastLoginAt?: string;
//   yemeniReportsSubmitted: number;
//   yemeniReportsAccepted: number;
//   yemeniInstitutionsHelped: number;
//   yemeniBountyEarned: number;
//   paymentMethods?: PaymentMethod[];
//   notificationSettings?: NotificationSettings;
// }

// export interface PaymentMethod {
//   id: string;
//   type: PaymentMethodType;
//   label: string;
//   isDefault: boolean;
//   details: any;
//   verified: boolean;
//   createdAt: string;
// }

// export interface NotificationSettings {
//   emailEnabled: boolean;
//   smsEnabled: boolean;
//   inAppEnabled: boolean;
//   categories: {
//     reportUpdates: boolean;
//     bountyUpdates: boolean;
//     systemAlerts: boolean;
//     yemeniCompliance: boolean;
//     marketing: boolean;
//     community: boolean;
//   };
//   quietHoursEnabled: boolean;
//   quietHoursStart?: string;
//   quietHoursEnd?: string;
//   pauseOnYemeniHolidays: boolean;
//   maxDailyEmails?: number;
// }

// export interface InstitutionProfile {
//   id: string;
//   name: string;
//   nameArabic?: string;
//   description?: string;
//   descriptionArabic?: string;
//   logoUrl?: string;
//   websiteUrl?: string;
//   institutionType: string;
//   countryCode: string;
//   governorate?: string;
//   city?: string;
//   verificationStatus: 'PENDING' | 'VERIFIED' | 'REJECTED' | 'SUSPENDED';
//   hasBountyProgram: boolean;
//   totalPrograms: number;
//   totalReports: number;
//   totalBountiesPaid: number;
//   createdAt: string;
// }

// export interface InstitutionDetail extends InstitutionProfile {
//   legalName?: string;
//   legalNameArabic?: string;
//   securityEmail?: string;
//   contactEmail?: string;
//   address?: string;
//   addressArabic?: string;
//   sector?: string;
//   subSector?: string;
//   yemeniRegistrationNumber?: string;
//   yemeniTaxNumber?: string;
//   securityMaturityLevel: string;
//   complianceFrameworks: string[];
//   securityCertifications: string[];
//   acceptedPaymentMethods: string[];
//   paymentTermsDays: number;
//   autoPaymentEnabled: boolean;
//   yemeniBankCode?: string;
//   yemeniBankAccountLast4?: string;
//   status: string;
//   members?: InstitutionMember[];
// }

// export interface InstitutionMember {
//   userId: string;
//   username: string;
//   email?: string;
//   profileImageUrl?: string;
//   membershipType: string;
//   title?: string;
//   department?: string;
//   canManagePrograms: boolean;
//   canManageMembers: boolean;
//   canViewReports: boolean;
//   canTriageReports: boolean;
//   canPayBounties: boolean;
//   canManageSettings: boolean;
//   membershipStatus: string;
//   joinedAt: string;
// }

// export interface BountyProgramSummary {
//   id: string;
//   institutionId: string;
//   institutionName: string;
//   name: string;
//   nameArabic?: string;
//   slug: string;
//   shortDescription?: string;
//   shortDescriptionArabic?: string;
//   logoUrl?: string;
//   programStatus: ProgramStatus;
//   visibility: ProgramVisibility;
//   currency: string;
//   minBounty: number;
//   maxBounty: number;
//   totalReports: number;
//   totalBountiesPaid: number;
//   averageSeverity?: string;
//   acceptanceRate: number;
//   createdAt: string;
//   startDate?: string;
//   endDate?: string;
// }

// export interface PaymentTransactionDetail {
//   id: string;
//   userId: string;
//   amount: number;
//   currency: string;
//   provider: PaymentGatewayProvider;
//   status: PaymentTransactionStatus;
//   providerTransactionId?: string;
//   relatedEntityId?: string;
//   description?: string;
//   errorMessage?: string;
//   refundedAmount?: number;
//   metadata?: Record<string, any>;
//   initiatedAt: string;
//   completedAt?: string;
//   failedAt?: string;
//   refundedAt?: string;
// }

// export interface AnomalyRule {
//   id: string;
//   ruleName: string;
//   ruleNameArabic?: string;
//   ruleDescription?: string;
//   ruleDescriptionArabic?: string;
//   ruleType: string;
//   conditions: any;
//   timeWindow?: string;
//   appliesToYemeniOnly: boolean;
//   yemeniGovernorates?: string[];
//   yemeniInstitutionTypes?: string[];
//   actions: any;
//   severity: SecurityEventSeverity;
//   isActive: boolean;
//   isSystemRule: boolean;
//   triggerCount: number;
//   lastTriggeredAt?: string;
//   falsePositiveCount: number;
//   truePositiveCount: number;
//   yemeniRegulationReference?: string;
//   requiresYemeniApproval: boolean;
//   yemeniApproved: boolean;
//   createdAt: string;
//   updatedAt: string;
//   createdBy?: string;
// }

// export interface SearchResultItem {
//   entityType: SearchEntityType;
//   entityId: string;
//   score: number;
//   title: string;
//   description?: string;
//   url?: string;
//   highlights?: Record<string, string[]>; // field -> snippets
//   data?: any; // partial entity data
// }

// export interface SearchResponse {
//   total: number;
//   items: SearchResultItem[];
//   aggregations?: Record<string, any>; // facet counts
//   took: number; // ms
// }

// export interface BackupVerificationResult {
//   backupId: string;
//   verified: boolean;
//   checksumMatch: boolean;
//   integrityCheckPassed: boolean;
//   verificationDetails?: any;
//   verifiedAt: string;
// }

// export interface SecurityEvent {
//   id: string;
//   eventType: string;
//   eventCategory: SecurityEventCategory;
//   eventSubtype?: string;
//   severity: SecurityEventSeverity;
//   confidenceScore: number;
//   sourceIp?: string;
//   sourceCountry?: string;
//   sourceUserAgent?: string;
//   userId?: string;
//   sessionId?: string;
//   affectedResource?: string;
//   affectedEndpoint?: string;
//   affectedEntityType?: string;
//   affectedEntityId?: string;
//   description?: string;
//   rawEvent?: any;
//   normalizedEvent?: any;
//   indicatorsOfCompromise?: any;
//   involvesYemeniData: boolean;
//   requiresYemeniReporting: boolean;
//   yemeniReportSubmitted: boolean;
//   actionTaken?: string;
//   automatedResponse: boolean;
//   responseDetails?: any;
//   status: SecurityEventStatus;
//   resolvedAt?: string;
//   resolvedBy?: string;
//   resolutionNotes?: string;
//   alertSent: boolean;
//   alertSentAt?: string;
//   alertChannels?: string[];
//   alertRecipients?: string[];
//   createdAt: string;
//   updatedAt: string;
// }

// export interface BountyProgramDetail extends BountyProgramSummary {
//   description?: string;
//   descriptionArabic?: string;
//   scopeDocument?: string;
//   scopeDocumentArabic?: string;
//   inScopeAssets?: any;
//   outOfScopeAssets?: any;
//   rulesOfEngagement?: string;
//   rulesOfEngagementArabic?: string;
//   testingGuidelines?: string;
//   testingGuidelinesArabic?: string;
//   prohibitedActions?: string;
//   prohibitedActionsArabic?: string;
//   legalTerms?: string;
//   legalTermsArabic?: string;
//   safeHarborPolicy: boolean;
//   yemeniLawsCompliant: boolean;
//   applicableYemeniLaws: string[];
//   requiresYemeniResidency: boolean;
//   requireYemeniBankAccount: boolean;
//   requireTaxDocument: boolean;
//   taxDocumentThresholdUsd: number;
//   allowAnonymousReports: boolean;
//   requirePgpEncryption: boolean;
//   requireVpn: boolean;
//   require2faForResearchers: boolean;
//   autoTriageEnabled: boolean;
//   bountyTable?: any;
//   acceptYemeniRial: boolean;
//   rialExchangeRate?: number;
//   acceptedPaymentMethods: string[];
//   targetYemeniStudents: boolean;
//   targetYemeniUniversities?: string[];
//   yemeniGovernorateTarget?: string[];
//   excludeYemeniHolidays: boolean;
//   holidayGracePeriodDays: number;
// }

// export interface ComplianceRecord {
//   id: string;
//   recordType: ComplianceRecordType;
//   referenceId?: string;
//   userId?: string;
//   institutionId?: string;
//   yemeniRegulationReference?: string;
//   yemeniAuthority?: string;
//   yemeniDeadline?: string;
//   requestData?: any;
//   responseData?: any;
//   metadata?: any;
//   status: ComplianceRecordStatus;
//   requestedAt: string;
//   processedAt?: string;
//   completedAt?: string;
//   dueDate?: string;
//   assignedToUserId?: string;
//   completedByUserId?: string;
//   yemeniComplianceOfficerId?: string;
//   createdAt: string;
//   updatedAt: string;
//   createdByUserId?: string;
// }

// export interface ReportSummary {
//   id: string;
//   reportId: string;
//   title: string;
//   severity: Severity;
//   status: ReportStatus;
//   createdAt: string;
//   updatedAt: string;
//   reporter: {
//     id: string;
//     username: string;
//     yemeniVerified: boolean;
//   };
//   institution: {
//     id: string;
//     name: string;
//   };
//   program?: {
//     id: string;
//     name: string;
//   };
//   bountyAmount?: number;
//   currency?: string;
//   commentCount: number;
//   attachmentCount: number;
//   isSensitive: boolean;
// }
// export interface UserNotification {
//   id: string;
//   title: string;
//   message: string;
//   isRead: boolean;
//   createdAt: string;
//   actionUrl?: string;
//   type?: string;
// }

// export interface ReportDetail extends ReportSummary {
//   assetType: string;
//   assetUrl?: string;
//   assetIp?: string;
//   assetDomain?: string;
//   assetTechnology?: string[];
//   vulnerabilityType: string;
//   cweId?: number;
//   cvssVector?: string;
//   cvssScore?: number;
//   cvssSeverity?: string;
//   impactDescription?: string;
//   attackScenario?: string;
//   businessImpact?: string;
//   technicalImpact?: string;
//   affectedUsersCount?: string;
//   stepsToReproduce: string;
//   pocDescription?: string;
//   screenshotsUrls?: string[];
//   videoUrl?: string;
//   suggestedFix?: string;
//   referencesUrl?: string[];
//   reporterNotes?: string;
//   triageNotes?: string;
//   internalNotes?: string;
//   assignedTo?: {
//     id: string;
//     username: string;
//   };
//   triagedBy?: {
//     id: string;
//     username: string;
//   };
//   triagePriority?: string;
//   triagedAt?: string;
//   resolvedAt?: string;
//   closedAt?: string;
//   disclosureStatus: string;
//   plannedDisclosureDate?: string;
//   disclosureNotes?: string;
//   isDuplicate: boolean;
//   duplicateOf?: string;
//   duplicateCount: number;
//   containsYemeniData: boolean;
//   yemeniDataTypes?: string[];
//   requiresYemeniApproval: boolean;
//   yemeniApproved: boolean;
//   yemeniApprovedAt?: string;
//   comments: ReportComment[];
//   attachments: ReportAttachment[];
//   bounty?: BountySummary;
// }

// export interface ReportComment {
//   id: string;
//   userId: string;
//   username: string;
//   profileImageUrl?: string;
//   content: string;
//   contentType: 'PUBLIC' | 'INTERNAL' | 'ADMIN_ONLY';
//   isSystem: boolean;
//   createdAt: string;
//   edited: boolean;
//   reactions?: Record<string, number>;
// }

// export interface ReportAttachment {
//   id: string;
//   fileName: string;
//   fileSize: number;
//   mimeType: string;
//   url: string;
//   uploadedAt: string;
//   uploadedBy: {
//     id: string;
//     username: string;
//   };
// }

// export interface BountySummary {
//   id: string;
//   reportId: string;
//   baseAmount: number;
//   bonusAmount: number;
//   totalAmount: number;
//   currency: string;
//   yemeniRialAmount?: number;
//   status: BountyStatus;
//   approvedAt?: string;
//   paidAt?: string;
//   paymentMethod?: string;
// }

// export interface BountyDetail extends BountySummary {
//   approvedBy?: {
//     id: string;
//     username: string;
//   };
//   approvalNotes?: string;
//   yemeniComplianceApproved: boolean;
//   yemeniComplianceOfficer?: {
//     id: string;
//     username: string;
//   };
//   yemeniComplianceNotes?: string;
//   rejectedBy?: {
//     id: string;
//     username: string;
//   };
//   rejectionReason?: string;
//   paidBy?: {
//     id: string;
//     username: string;
//   };
//   paymentReference?: string;
//   transactionId?: string;
//   paymentProofUrl?: string;
//   payments?: PaymentTransaction[];
// }

// export interface PaymentTransaction {
//   id: string;
//   amount: number;
//   currency: string;
//   yemeniRialAmount?: number;
//   exchangeRate?: number;
//   method: string;
//   provider?: string;
//   status: string;
//   reference?: string;
//   transactionId?: string;
//   processedAt?: string;
//   notes?: string;
// }

// export interface YemeniBankingInfo {
//   bankCode: string;
//   bankName: string;
//   accountLast4: string;
//   accountHolderName?: string;
//   nationalIdLast4: string;
//   complianceStatus: string;
//   centralBankRegistered: boolean;
//   taxRegistered: boolean;
//   amlCheckPassed: boolean;
//   kycCompleted: boolean;
//   kycLevel: string;
//   monthlyLimit: number;
//   singleTransactionLimit: number;
//   annualLimit: number;
// }

// export interface YemeniAcademicInfo {
//   universityId: string;
//   universityName: string;
//   studentIdLast4: string;
//   academicProgram?: string;
//   enrollmentYear?: number;
//   expectedGraduationYear?: number;
//   verificationStatus: string;
//   verificationMethod: string;
//   verifiedAt?: string;
//   expiresAt?: string;
// }

// export interface Notification {
//   id: string;
//   title: string;
//   titleArabic?: string;
//   message: string;
//   messageArabic?: string;
//   type: string;
//   isRead: boolean;
//   isActionable: boolean;
//   actionUrl?: string;
//   actionLabel?: string;
//   actionLabelArabic?: string;
//   priority: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
//   createdAt: string;
//   expiresAt?: string;
// }

// export interface AuthResponse {
//   user: UserProfile;
//   token: string;
//   refreshToken: string;
//   expiresIn: number;
//   mfaRequired?: boolean;
//   mfaMethod?: string;
// }

// export interface MfaSetupResponse {
//   secret?: string;
//   qrCode?: string;
//   backupCodes?: string[];
//   method: string;
// }

// export interface ActiveSession {
//   id: string;
//   deviceName?: string;
//   deviceType?: string;
//   ipAddress: string;
//   location?: string;
//   lastActive: string;
//   createdAt: string;
//   isCurrent: boolean;
// }

// export interface UserStats {
//   reports: {
//     submitted: number;
//     accepted: number;
//     awarded: number;
//     averageSeverity?: number;
//     bySeverity: Record<string, number>;
//   };
//   bounties: {
//     totalEarned: number;
//     currency: string;
//     byYear: Record<string, number>;
//     pending: number;
//     paid: number;
//   };
//   institutions: {
//     helped: number;
//     unique: number;
//   };
//   reputation: {
//     score: number;
//     rank?: number;
//     level: string;
//   };
//   activity: {
//     lastMonthReports: number;
//     lastMonthComments: number;
//     lastMonthBounties: number;
//   };
//   yemeniSpecific?: {
//     verified: boolean;
//     academicVerified: boolean;
//     bankingCompliant: boolean;
//     totalYemeniBounty: number;
//   };
// }

// export interface ActivityItem {
//   id: string;
//   type:
//     | 'report_submitted'
//     | 'report_updated'
//     | 'comment_added'
//     | 'bounty_received'
//     | 'status_changed';
//   description: string;
//   descriptionArabic?: string;
//   timestamp: string;
//   reportId?: string;
//   reportTitle?: string;
//   amount?: number;
//   currency?: string;
//   icon?: string;
// }

// export interface YemeniComplianceStatus {
//   overallStatus: 'NON_COMPLIANT' | 'PARTIALLY_COMPLIANT' | 'FULLY_COMPLIANT';
//   academic?: YemeniAcademicInfo;
//   banking?: YemeniBankingInfo;
//   nationalIdVerified: boolean;
//   taxRegistered: boolean;
//   eligibleForPayments: boolean;
//   monthlyLimitRemaining?: number;
//   annualLimitRemaining?: number;
// }

// export interface InstitutionCompliance {
//   yemeniRegistrationVerified: boolean;
//   taxRegistered: boolean;
//   centralBankRegistered: boolean;
//   sanctionsCheckPassed: boolean;
//   amlCompliant: boolean;
//   dataLocalizationCompliant: boolean;
//   requiredActions: string[];
//   lastAuditDate?: string;
//   nextAuditDue?: string;
// }

// export interface InstitutionStats {
//   programs: {
//     total: number;
//     active: number;
//     drafts: number;
//     closed: number;
//   };
//   reports: {
//     total: number;
//     byStatus: Record<string, number>;
//     bySeverity: Record<string, number>;
//     averageTimeToTriage?: number;
//     averageTimeToResolution?: number;
//   };
//   bounties: {
//     totalPaid: number;
//     currency: string;
//     averageBounty: number;
//     byMonth: Array<{ month: string; amount: number }>;
//   };
//   researchers: {
//     total: number;
//     yemeni: number;
//     active: number;
//   };
//   activity: {
//     lastWeekReports: number;
//     lastWeekComments: number;
//     lastWeekBounties: number;
//   };
// }

// export interface ProgramStats {
//   totalReports: number;
//   openReports: number;
//   averageSeverity: string;
//   acceptanceRate: number;
//   averageBounty: number;
//   totalBountiesPaid: number;
//   topResearchers: Array<{
//     userId: string;
//     username: string;
//     reportCount: number;
//     totalBounty: number;
//   }>;
//   reportsOverTime: Array<{ date: string; count: number }>;
//   bountiesOverTime: Array<{ date: string; amount: number }>;
// }

// export interface ProgramAccess {
//   userId: string;
//   username: string;
//   email?: string;
//   grantedAt: string;
//   grantedBy: string;
//   expiresAt?: string;
// }

// export interface ReportActivityItem {
//   id: string;
//   type: string;
//   description: string;
//   descriptionArabic?: string;
//   userId: string;
//   username: string;
//   timestamp: string;
//   data?: any;
// }

// export interface GlobalBountyStats {
//   totalBountiesPaid: number;
//   totalAmountPaid: number;
//   currency: string;
//   averageBounty: number;
//   byMonth: Array<{ month: string; count: number; amount: number }>;
//   byInstitution: Array<{
//     institutionId: string;
//     institutionName: string;
//     count: number;
//     amount: number;
//   }>;
//   byResearcher: Array<{
//     researcherId: string;
//     username: string;
//     count: number;
//     amount: number;
//   }>;
//   bySeverity: Record<string, { count: number; amount: number }>;
// }

// export interface YemeniBountyCompliance {
//   bountyId: string;
//   researcher: {
//     yemeniVerified: boolean;
//     bankingCompliant: boolean;
//     taxRegistered: boolean;
//   };
//   paymentMethodCompliant: boolean;
//   amountWithinLimits: boolean;
//   centralBankApprovalRequired: boolean;
//   centralBankApprovalObtained: boolean;
//   taxDeducted: boolean;
//   taxAmount?: number;
//   taxPercentage?: number;
//   sanctionsCheckPassed: boolean;
//   amlCheckPassed: boolean;
//   pepCheckPassed: boolean;
//   overallCompliant: boolean;
//   requiredActions: string[];
//   notes?: string;
// }

// export interface YemeniComplianceDetail {
//   user: UserProfile;
//   academic?: YemeniAcademicInfo;
//   banking?: YemeniBankingInfo;
//   nationalIdVerified: boolean;
//   nationalIdLast4?: string;
//   taxRegistered: boolean;
//   taxNumberLast4?: string;
//   sanctionsCheckPassed: boolean;
//   amlCheckPassed: boolean;
//   pepCheckPassed: boolean;
//   overallStatus: string;
//   verifiedAt?: string;
//   verifiedBy?: string;
//   expiryDate?: string;
//   requiredActions: string[];
//   notes?: string;
// }

// export interface RegulatoryReportSummary {
//   id: string;
//   type: string;
//   periodStart: string;
//   periodEnd: string;
//   generatedAt: string;
//   generatedBy: string;
//   status: string;
//   format: string;
//   size?: number;
// }

// export interface YemeniHoliday {
//   id: string;
//   name: string;
//   nameArabic: string;
//   date: string;
//   hijriDate?: string;
//   type: string;
//   subtype?: string;
//   durationDays: number;
//   affectsBanking: boolean;
//   isRecurring: boolean;
// }

// export interface YemeniBank {
//   code: string;
//   name: string;
//   nameArabic: string;
//   swiftCode?: string;
//   supportsInternational: boolean;
//   hasMobileWallet: boolean;
//   mobileWalletName?: string;
//   logoUrl?: string;
// }

// export interface YemeniUniversity {
//   id: string;
//   name: string;
//   nameArabic: string;
//   governorate: string;
//   city: string;
//   type: string;
//   accreditationStatus: string;
//   website?: string;
//   emailDomain?: string;
// }

// export interface SystemStats {
//   users: {
//     total: number;
//     active: number;
//     yemeniVerified: number;
//     newLastMonth: number;
//   };
//   institutions: {
//     total: number;
//     verified: number;
//     withPrograms: number;
//   };
//   reports: {
//     total: number;
//     open: number;
//     resolved: number;
//     averageTimeToResolution: number;
//   };
//   bounties: {
//     totalPaid: number;
//     currency: string;
//     averageBounty: number;
//     pendingPayments: number;
//   };
//   payments: {
//     totalProcessed: number;
//     totalAmount: number;
//     byMethod: Record<string, number>;
//   };
//   compliance: {
//     pendingAcademicVerifications: number;
//     pendingBankingVerifications: number;
//     pendingBountyApprovals: number;
//     flaggedReports: number;
//   };
// }

// export interface AuditLogEntry {
//   id: string;
//   timestamp: string;
//   userId?: string;
//   username?: string;
//   action: string;
//   entityType: string;
//   entityId: string;
//   oldValues?: any;
//   newValues?: any;
//   ipAddress?: string;
//   userAgent?: string;
// }

// export interface SystemConfig {
//   [key: string]: any;
// }

// export interface Country {
//   code: string;
//   name: string;
//   nameArabic?: string;
//   dialCode: string;
//   flag?: string;
// }

// export interface Governorate {
//   id: string;
//   name: string;
//   nameArabic: string;
//   cities?: string[];
// }

// export interface Currency {
//   code: string;
//   name: string;
//   symbol: string;
//   decimals: number;
// }

// export interface CweItem {
//   id: number;
//   name: string;
//   description?: string;
// }

// export interface Message {
//   id: string;
//   senderId: string;
//   senderUsername: string;
//   recipientId: string;
//   content: string;
//   attachments?: MessageAttachment[];
//   isRead: boolean;
//   readAt?: string;
//   createdAt: string;
//   updatedAt: string;
//   inReplyTo?: string;
// }

// export interface MessageAttachment {
//   id: string;
//   fileName: string;
//   fileSize: number;
//   url: string;
// }

// export interface Conversation {
//   otherUserId: string;
//   otherUsername: string;
//   otherProfileImage?: string;
//   lastMessage: Message;
//   unreadCount: number;
//   updatedAt: string;
// }

// export interface Dispute {
//   id: string;
//   caseNumber: string;
//   relatedEntityType: string;
//   relatedEntityId: string;
//   relatedEntityTitle?: string;
//   createdBy: {
//     id: string;
//     username: string;
//     role: 'REPORTER' | 'INSTITUTION' | 'ADMIN';
//   };
//   againstParty: {
//     id: string;
//     username: string;
//     role: string;
//   };
//   reason: string;
//   description: string;
//   status: DisputeStatus;
//   priority: DisputePriority;
//   createdAt: string;
//   updatedAt: string;
//   resolvedAt?: string;
//   resolvedBy?: string;
//   outcome?: string;
// }

// export interface DisputeDetail extends Dispute {
//   messages: DisputeMessage[];
//   evidence: DisputeEvidence[];
//   timeline: DisputeEvent[];
//   adminNotes?: string;
// }

// export interface DisputeMessage {
//   id: string;
//   userId: string;
//   username: string;
//   content: string;
//   attachments?: string[];
//   createdAt: string;
// }

// export interface DisputeEvidence {
//   id: string;
//   fileName: string;
//   fileSize: number;
//   mimeType: string;
//   url: string;
//   description?: string;
//   uploadedBy: string;
//   uploadedAt: string;
// }

// export interface DisputeEvent {
//   id: string;
//   type: string;
//   description: string;
//   userId: string;
//   username: string;
//   timestamp: string;
//   data?: any;
// }

// export interface Collaborator {
//   userId: string;
//   username: string;
//   profileImage?: string;
//   role: 'OWNER' | 'CO_AUTHOR' | 'REVIEWER';
//   invitedBy?: string;
//   invitedAt: string;
//   joinedAt?: string;
//   permissions: {
//     canEdit: boolean;
//     canAddComments: boolean;
//     canUploadAttachments: boolean;
//     canInvite: boolean;
//   };
// }

// export interface LeaderboardEntry {
//   rank: number;
//   userId: string;
//   username: string;
//   profileImage?: string;
//   countryCode: string;
//   yemeniVerified: boolean;
//   score: number;
//   reportsAccepted: number;
//   totalBounty: number;
//   reputation: number;
// }

// export interface InstitutionLeaderboardEntry {
//   rank: number;
//   institutionId: string;
//   name: string;
//   logoUrl?: string;
//   countryCode: string;
//   score: number;
//   totalBountiesPaid: number;
//   reportsResolved: number;
//   averageSeverity?: string;
// }

// export interface BadgeDefinition {
//   id: string;
//   name: string;
//   nameArabic?: string;
//   description: string;
//   descriptionArabic?: string;
//   iconUrl: string;
//   category: string;
//   tier?: 'bronze' | 'silver' | 'gold' | 'platinum';
//   criteria: string;
//   points: number;
// }

// export interface UserBadge {
//   badge: BadgeDefinition;
//   earnedAt: string;
//   context?: string;
//   isFeatured: boolean;
// }

// export interface AchievementProgress {
//   achievementId: string;
//   name: string;
//   description: string;
//   progress: number;
//   target: number;
//   percentage: number;
//   completed: boolean;
//   completedAt?: string;
//   reward?: {
//     points: number;
//     badge?: BadgeDefinition;
//   };
// }

// export interface LevelInfo {
//   currentLevel: number;
//   currentXP: number;
//   nextLevelXP: number;
//   progress: number;
//   totalXP: number;
//   title?: string;
//   titleArabic?: string;
// }

// export interface ReputationHistoryPoint {
//   date: string;
//   score: number;
//   change: number;
// }

// export interface StreakInfo {
//   currentSubmissionStreak: number;
//   longestSubmissionStreak: number;
//   currentCommentStreak: number;
//   longestCommentStreak: number;
//   lastSubmissionDate?: string;
//   lastCommentDate?: string;
// }

// export interface Webhook {
//   id: string;
//   url: string;
//   description?: string;
//   events: string[];
//   isActive: boolean;
//   createdAt: string;
//   updatedAt: string;
//   lastTriggeredAt?: string;
//   lastSuccessAt?: string;
//   lastFailureAt?: string;
//   failureCount: number;
// }

// export interface WebhookDetail extends Webhook {
//   secret?: string;
//   headers?: Record<string, string>;
//   deliveries?: WebhookDelivery[];
// }

// export interface WebhookDelivery {
//   id: string;
//   webhookId: string;
//   event: string;
//   payload: any;
//   responseStatus?: number;
//   responseBody?: string;
//   success: boolean;
//   attempt: number;
//   durationMs: number;
//   createdAt: string;
// }

// export interface ApiKey {
//   id: string;
//   name: string;
//   prefix: string;
//   createdAt: string;
//   expiresAt?: string;
//   lastUsedAt?: string;
//   permissions: string[];
//   key?: string;
// }

// export interface OAuthClient {
//   id: string;
//   clientId: string;
//   clientSecret?: string;
//   name: string;
//   redirectUris: string[];
//   allowedGrants: string[];
//   logoUrl?: string;
//   description?: string;
//   createdAt: string;
//   createdBy: string;
//   isActive: boolean;
// }

// export interface EventTypeDefinition {
//   name: string;
//   description: string;
//   category: string;
//   samplePayload?: any;
// }

// export interface Ticket {
//   id: string;
//   ticketNumber: string;
//   subject: string;
//   category: SupportTicketCategory;
//   priority: DisputePriority;
//   status: SupportTicketStatus;
//   createdBy: {
//     id: string;
//     username: string;
//   };
//   assignedTo?: {
//     id: string;
//     username: string;
//   };
//   createdAt: string;
//   updatedAt: string;
//   resolvedAt?: string;
//   closedAt?: string;
//   messageCount: number;
//   lastMessageAt?: string;
// }

// export interface TicketDetail extends Ticket {
//   messages: TicketMessage[];
//   attachments: TicketAttachment[];
//   internalNotes?: string[];
// }

// export interface TicketMessage {
//   id: string;
//   userId: string;
//   username: string;
//   content: string;
//   attachments?: string[];
//   isInternal: boolean;
//   createdAt: string;
// }

// export interface TicketAttachment {
//   id: string;
//   fileName: string;
//   fileSize: number;
//   url: string;
// }

// export interface FaqItem {
//   id: string;
//   question: string;
//   questionArabic?: string;
//   answer: string;
//   answerArabic?: string;
//   category: string;
//   order: number;
// }

// export interface ExportJob {
//   id: string;
//   type: string;
//   format: string;
//   status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
//   progress: number;
//   createdAt: string;
//   completedAt?: string;
//   expiresAt?: string;
//   fileSize?: number;
//   recordCount?: number;
//   errorMessage?: string;
// }

// export interface ExportJobDetail extends ExportJob {
//   downloadUrl?: string;
//   filters: any;
//   includedFields?: string[];
// }

// export interface BulkOperationJob {
//   id: string;
//   type: string;
//   status: BulkOperationStatus;
//   totalItems: number;
//   processedItems: number;
//   succeeded: number;
//   failed: number;
//   createdAt: string;
//   completedAt?: string;
//   createdBy: string;
// }

// export interface BulkOperationJobDetail extends BulkOperationJob {
//   items: BulkOperationItem[];
//   summary?: any;
//   errorLog?: string;
// }

// export interface BulkOperationItem {
//   id: string;
//   status: 'SUCCESS' | 'FAILED';
//   result?: any;
//   error?: string;
// }

// export interface ReportDraft {
//   id: string;
//   userId: string;
//   institutionId?: string;
//   programId?: string;
//   title?: string;
//   vulnerabilityType?: string;
//   stepsToReproduce?: string;
//   impactDescription?: string;
//   severity?: string;
//   attachments: string[];
//   isAnonymous: boolean;
//   lastSavedAt: string;
//   createdAt: string;
//   updatedAt: string;
// }

// export interface TimeSeriesData {
//   timestamp: string;
//   value: number;
//   [key: string]: any;
// }

// export interface CategoryCount {
//   category: string;
//   count: number;
//   percentage?: number;
//   value?: number;
// }

// export interface InstitutionBountyStats {
//   institutionId: string;
//   institutionName: string;
//   totalBounties: number;
//   totalAmount: number;
//   currency: string;
//   averageBounty: number;
//   reportCount: number;
// }

// export interface PaymentIntentResponse {
//   transactionId: string;
//   status: PaymentTransactionStatus;
//   providerTransactionId?: string;
//   redirectUrl?: string; // if provider requires redirect
//   qrCode?: string; // for mobile wallets
//   expiresAt?: string;
// }
// export interface YemeniComplianceStats {
//   totalYemeniUsers: number;
//   verifiedAcademic: number;
//   verifiedBanking: number;
//   fullyCompliant: number;
//   pendingVerification: number;
//   averageMonthlyLimit: number;
//   totalBountiesToYemeni: number;
// }

// export interface Suggestion {
//   text: string;
//   entityType?: SearchEntityType;
//   entityId?: string;
//   score: number;
// }

// export interface InstitutionPerformance {
//   institutionId: string;
//   period: string;
//   reportsReceived: number;
//   reportsTriaged: number;
//   reportsAccepted: number;
//   averageTimeToTriage: number;
//   averageTimeToBounty: number;
//   totalBountiesPaid: number;
//   averageBountyAmount: number;
//   researcherSatisfaction?: number;
//   topResearchers: Array<{
//     userId: string;
//     username: string;
//     reports: number;
//     bounties: number;
//   }>;
// }

// export interface ResearcherPerformance {
//   userId: string;
//   period: string;
//   reportsSubmitted: number;
//   reportsAccepted: number;
//   acceptanceRate: number;
//   totalBountiesEarned: number;
//   averageBountyPerReport: number;
//   averageSeverity: string;
//   topInstitutions: Array<{
//     institutionId: string;
//     name: string;
//     reports: number;
//     bounties: number;
//   }>;
// }

// export interface ModerationItem {
//   id: string;
//   entityType: string;
//   entityId: string;
//   entitySummary: string;
//   reportedBy: {
//     id: string;
//     username: string;
//   };
//   reportedAt: string;
//   reason: string;
//   description?: string;
//   status: 'PENDING' | 'IN_REVIEW' | 'RESOLVED' | 'DISMISSED';
//   priority: 'LOW' | 'MEDIUM' | 'HIGH';
//   flags: string[];
//   attachments?: string[];
// }

// export interface ContentPolicy {
//   version: string;
//   lastUpdated: string;
//   sections: Array<{
//     title: string;
//     titleArabic?: string;
//     content: string;
//     contentArabic?: string;
//   }>;
// }

// // ============================================================================
// // AUTHORIZATION SERVICE INTERFACE
// // ============================================================================

// export interface AuthorizationScope {
//   institutionId?: string;
//   programId?: string;
// }

// export interface RoleAssignmentOptions {
//   scopeType?: 'GLOBAL' | 'INSTITUTION' | 'PROGRAM';
//   scopeId?: string;
//   expiresAt?: Date;
//   reason?: string;
// }

// export interface PermissionGrantOptions {
//   scopeType?: 'GLOBAL' | 'INSTITUTION' | 'PROGRAM';
//   scopeId?: string;
//   expiresAt?: Date;
//   isDeny?: boolean;
//   reason?: string;
// }

// export interface UserRoleAssignment {
//   roleId: string;
//   roleCode: string;
//   roleName: string;
//   scopeType: string;
//   scopeId?: string;
//   assignedAt: Date;
//   expiresAt?: Date | null;
//   assignedBy: string;
// }

// export interface PermissionInterface {
//   id: string;
//   code: string;
//   name: string;
//   nameArabic?: string;
//   description?: string;
//   descriptionArabic?: string;
//   category: string;
//   riskLevel: PermissionRiskLevel;
//   requiresYemeniApproval: boolean;
//   isActive: boolean;
//   createdAt: Date;
//   updatedAt: Date;
// }

// export interface RoleInterface {
//   id: string;
//   code: string;
//   name: string;
//   nameArabic?: string;
//   description?: string;
//   descriptionArabic?: string;
//   allowedScopeTypes: Array<'GLOBAL' | 'INSTITUTION' | 'PROGRAM'>;
//   isSystemRole: boolean;
//   isDefaultRole: boolean;
//   precedenceLevel: number;
//   requiresYemeniVerification: boolean;
//   verificationLevelRequired:
//     | 'NONE'
//     | 'BASIC'
//     | 'ACADEMIC'
//     | 'FULL'
//     | 'GOVERNMENT';
//   isActive: boolean;
//   createdAt: Date;
//   updatedAt: Date;
// }

// export interface PermissionFilters {
//   category?: string;
//   riskLevel?: string;
//   search?: string;
//   isActive?: boolean;
// }

// export interface RoleFilters {
//   isSystemRole?: boolean;
//   isDefaultRole?: boolean;
//   isActive?: boolean;
//   search?: string;
//   allowedScopeType?: 'GLOBAL' | 'INSTITUTION' | 'PROGRAM';
// }

// export interface CreateRoleRequest {
//   code: string;
//   name: string;
//   nameArabic?: string;
//   description?: string;
//   descriptionArabic?: string;
//   allowedScopeTypes?: Array<'GLOBAL' | 'INSTITUTION' | 'PROGRAM'>;
//   isSystemRole?: boolean;
//   isDefaultRole?: boolean;
//   precedenceLevel?: number;
//   requiresYemeniVerification?: boolean;
//   verificationLevelRequired?:
//     | 'NONE'
//     | 'BASIC'
//     | 'ACADEMIC'
//     | 'FULL'
//     | 'GOVERNMENT';
// }

// export interface UpdateRoleRequest {
//   name?: string;
//   nameArabic?: string;
//   description?: string;
//   descriptionArabic?: string;
//   allowedScopeTypes?: Array<'GLOBAL' | 'INSTITUTION' | 'PROGRAM'>;
//   isDefaultRole?: boolean;
//   precedenceLevel?: number;
//   requiresYemeniVerification?: boolean;
//   verificationLevelRequired?:
//     | 'NONE'
//     | 'BASIC'
//     | 'ACADEMIC'
//     | 'FULL'
//     | 'GOVERNMENT';
//   isActive?: boolean;
// }

// export interface RoleInheritance {
//   inheritsFromRoleId?: string;
//   inheritedPermissions: string[];
// }

// export interface DataRetentionPolicy {
//   id: string;
//   policyName: string;
//   policyNameArabic?: string;
//   description?: string;
//   descriptionArabic?: string;
//   tableName: string;
//   retentionPeriod: string; // interval string
//   retentionAction: DataRetentionAction;
//   yemeniRegulationReference?: string;
//   yemeniRetentionRequired: boolean;
//   scheduleCron?: string;
//   lastExecutedAt?: string;
//   nextExecutionAt?: string;
//   recordsProcessed: number;
//   lastBatchSize?: number;
//   isActive: boolean;
//   createdAt: string;
//   updatedAt: string;
//   createdBy?: string;
// }

// export interface FileInfo {
//   id: string;
//   fileName: string;
//   fileSize: number;
//   mimeType: string;
//   category: FileCategory;
//   scanStatus: FileScanStatus;
//   uploadedBy: string;
//   uploadedAt: string;
//   url?: string; // temporary signed URL
//   relatedEntityId?: string;
//   description?: string;
// }

// export class ApiResponse<T = any> {
//   success: boolean;
//   data?: T;
//   error?: {
//     code: string;
//     message: string;
//     details?: any;
//   };
//   meta?: {
//     page?: number;
//     limit?: number;
//     total?: number;
//     totalPages?: number;
//   };

//   constructor(success: boolean, data?: T, error?: any, meta?: any) {
//     this.success = success;
//     this.data = data;
//     this.error = error;
//     this.meta = meta;
//   }

//   static success<T>(data?: T, meta?: any): ApiResponse<T> {
//     return new ApiResponse<T>(true, data, undefined, meta);
//   }

//   static error(
//     code: string,
//     message: string,
//     details?: any,
//   ): ApiResponse<never> {
//     return new ApiResponse<never>(false, undefined, { code, message, details });
//   }
// }

// export interface NotificationMessage {
//   id: string;
//   userId: string;
//   channel: NotificationChannel;
//   status: 'PENDING' | 'SENT' | 'DELIVERED' | 'FAILED' | 'OPENED';
//   subject?: string;
//   content?: string;
//   sentAt?: string;
//   deliveredAt?: string;
//   openedAt?: string;
//   error?: string;
//   metadata?: Record<string, any>;
//   createdAt: string;
// }

// export interface AuditLogEntry {
//   id: string;
//   timestamp: string;
//   userId?: string;
//   username?: string;
//   action: string;
//   entityType: string;
//   entityId: string;
//   oldValues?: any;
//   newValues?: any;
//   ipAddress?: string;
//   userAgent?: string;
// }

// export interface JobInfo {
//   id: string;
//   jobType: JobType;
//   status: JobStatus;
//   payload: Record<string, any>;
//   priority: number;
//   scheduledAt?: string;
//   startedAt?: string;
//   completedAt?: string;
//   failedAt?: string;
//   cancelledAt?: string;
//   retryCount: number;
//   maxRetries: number;
//   error?: string;
//   result?: any;
//   createdBy?: string;
//   createdAt: string;
//   updatedAt: string;
// }

import {
  AnomalyRuleType,
  BackupFrequency,
  BackupStatus,
  BackupType,
  BountyStatus,
  BulkOperationStatus,
  CommentType,
  ComplianceRecordStatus,
  ComplianceRecordType,
  DataRetentionAction,
  DisclosureStatus,
  DisputePriority,
  DisputeStatus,
  FileCategory,
  FileScanStatus,
  InstitutionVerificationStatus,
  JobStatus,
  JobType,
  KeyState,
  MfaType,
  NotificationChannel,
  NotificationStatus,
  PaymentGatewayProvider,
  PaymentMethodType,
  PaymentTransactionStatus,
  PermissionRiskLevel,
  ProgramStatus,
  ProgramVisibility,
  ReportStatus,
  ScopeType,
  SearchEntityType,
  SecurityEventCategory,
  SecurityEventSeverity,
  SecurityEventStatus,
  Severity,
  SupportTicketCategory,
  SupportTicketStatus,
  YemeniVerificationLevel,
} from '../enums';

export interface MulterFile {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  size: number;
  destination?: string;
  filename?: string;
  path?: string;
  buffer?: Buffer;
}

export interface UserProfile {
  id: string;
  username: string;
  email?: string; // masked unless owner or admin
  profileImageUrl?: string | null;
  bio?: string;
  bioArabic?: string;
  countryCode: string;
  governorate?: string;
  city?: string;
  yemeniVerified: boolean;
  yemeniVerificationLevel: YemeniVerificationLevel;
  isYemeniStudent: boolean;
  isYemeniAcademic: boolean;
  isYemeniProfessional: boolean;
  areasOfExpertise?: string[];
  certifications?: string[];
  reputationScore: number;
  reportsSubmitted: number;
  reportsAccepted: number;
  totalBountyEarned: number;
  createdAt: string;
  // Additional Yemeni stats
  yemeniReportsSubmitted?: number;
  yemeniReportsAccepted?: number;
  yemeniInstitutionsHelped?: number;
  yemeniBountyEarned?: number;
  securityLevel?: string;
  riskScore?: number;
  lastSeenAt?: string;
  role: any;
  permissions: any;
}

export interface UserDetail extends UserProfile {
  phone?: string; // masked, e.g., last 4 digits
  email: string; // full only if authorized
  mfaEnabled: boolean;
  accountStatus: string;
  securityLevel: string;
  riskScore: number;
  lastLoginAt?: string;
  yemeniReportsSubmitted: number;
  yemeniReportsAccepted: number;
  yemeniInstitutionsHelped: number;
  yemeniBountyEarned: number;
  paymentMethods?: PaymentMethod[];
  notificationSettings?: NotificationSettings;
}

export interface UserNotification {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  actionUrl?: string;
  type?: string;
}

export interface PaymentMethod {
  id: string;
  type: PaymentMethodType;
  label: string;
  isDefault: boolean;
  details: any; // masked
  verified: boolean;
  createdAt: string;
}

export interface NotificationSettings {
  emailEnabled: boolean;
  smsEnabled: boolean;
  inAppEnabled: boolean;
  telegramEnabled?: boolean;
  webhookEnabled?: boolean;
  categories: {
    reportUpdates: boolean;
    bountyUpdates: boolean;
    systemAlerts: boolean;
    yemeniCompliance: boolean;
    marketing: boolean;
    community: boolean;
  };
  quietHoursEnabled: boolean;
  quietHoursStart?: string;
  quietHoursEnd?: string;
  pauseOnYemeniHolidays: boolean;
  maxDailyEmails?: number;
  maxDailySms?: number;
}

export interface InstitutionProfile {
  id: string;
  name: string;
  nameArabic?: string;
  description?: string;
  descriptionArabic?: string;
  // logoUrl?: string;
  websiteUrl?: string;
  institutionType: string;
  countryCode: string;
  governorate?: string;
  city?: string;
  verificationStatus: InstitutionVerificationStatus;
  hasBountyProgram: boolean;
  totalPrograms: number;
  totalReports: number;
  totalBountiesPaid: number;
  createdAt: string;
}

export interface InstitutionDetail extends InstitutionProfile {
  legalName?: string;
  legalNameArabic?: string;
  securityEmail?: string; // masked
  contactEmail?: string; // masked
  address?: string;
  addressArabic?: string;
  sector?: string;
  subSector?: string;
  yemeniRegistrationNumber?: string; // last 4
  yemeniTaxNumber?: string; // last 4
  securityMaturityLevel: string;
  complianceFrameworks: string[];
  securityCertifications: string[];
  acceptedPaymentMethods: PaymentMethodType;
  paymentTermsDays: number;
  autoPaymentEnabled: boolean;
  yemeniBankCode?: string;
  yemeniBankAccountLast4?: string;
  status: string;
  programs: any;
  stats: any;
  members?: InstitutionMember[];
}

export interface InstitutionMember {
  userId: string;
  username: string;
  email?: string; // masked
  profileImageUrl?: string;
  membershipType: string;
  title?: string;
  department?: string;
  canManagePrograms: boolean;
  canManageMembers: boolean;
  canViewReports: boolean;
  canTriageReports: boolean;
  canPayBounties: boolean;
  canManageSettings: boolean;
  membershipStatus: string;
  joinedAt: string;
}

export interface BountyProgramSummary {
  id: string;
  institutionId: string;
  institutionName: string;
  name: string;
  nameArabic?: string;
  slug: string;
  shortDescription?: string;
  shortDescriptionArabic?: string;
  // logoUrl?: string;
  programStatus: ProgramStatus;
  visibility: ProgramVisibility;
  currency: string;
  // minBounty: number;
  // maxBounty: number;
  totalReports: number;
  totalBountiesPaid: number;
  averageSeverity?: string;
  acceptanceRate: number;
  createdAt: string;
  startDate?: string;
  endDate?: string;
}

export interface BountyProgramDetail extends BountyProgramSummary {
  description?: string;
  descriptionArabic?: string;
  scopeDocument?: string;
  scopeDocumentArabic?: string;
  inScopeAssets?: any; // AssetScopeItem[]
  outOfScopeAssets?: any;
  rulesOfEngagement?: string;
  rulesOfEngagementArabic?: string;
  testingGuidelines?: string;
  testingGuidelinesArabic?: string;
  prohibitedActions?: string;
  prohibitedActionsArabic?: string;
  legalTerms?: string;
  legalTermsArabic?: string;
  safeHarborPolicy: boolean;
  yemeniLawsCompliant: boolean;
  applicableYemeniLaws: string[];
  requiresYemeniResidency: boolean;
  requireYemeniBankAccount: boolean;
  requireTaxDocument: boolean;
  taxDocumentThresholdUsd: number;
  allowAnonymousReports: boolean;
  requirePgpEncryption: boolean;
  requireVpn: boolean;
  require2faForResearchers: boolean;
  autoTriageEnabled: boolean;
  bountyTable?: any; // BountyTable
  acceptYemeniRial: boolean;
  rialExchangeRate?: number;
  acceptedPaymentMethods: PaymentMethodType;
  targetYemeniStudents: boolean;
  targetYemeniUniversities?: string[];
  yemeniGovernorateTarget?: string[];
  excludeYemeniHolidays: boolean;
  holidayGracePeriodDays: number;
  yemeniMinistryApproval?: boolean;
  ministryApprovalReference?: string;
}

export interface ReportSummary {
  id: string;
  reportId: string;
  title: string;
  severity: Severity;
  status: ReportStatus;
  createdAt: string;
  updatedAt: string;
  reporter: {
    id: string;
    username: string;
    yemeniVerified: boolean;
  };
  institution: {
    id: string;
    name: string;
  };
  program?: {
    id: string;
    name: string;
  };
  bountyAmount?: number;
  currency?: string;
  commentCount: number;
  attachmentCount: number;
  isSensitive: boolean;
  containsYemeniData?: boolean;
  yemeniDataTypes?: string[];
}

export interface ReportDetail extends ReportSummary {
  assetType: string;
  assetUrl?: string;
  assetIp?: string;
  assetDomain?: string;
  assetTechnology?: string[];
  vulnerabilityType: string;
  cweId?: number;
  cvssVector?: string;
  cvssScore?: number;
  cvssSeverity?: string;
  impactDescription?: string;
  attackScenario?: string;
  businessImpact?: string;
  technicalImpact?: string;
  affectedUsersCount?: string;
  stepsToReproduce: string;
  pocDescription?: string;
  screenshotsUrls?: string[];
  videoUrl?: string;
  suggestedFix?: string;
  referencesUrl?: string[];
  reporterNotes?: string;
  // triageNotes?: string;
  // internalNotes?: string; // only for authorized
  assignedTo?: {
    id: string;
    username: string;
  };
  triagedBy?: {
    id: string;
    username: string;
  };
  triagePriority?: string;
  triagedAt?: string;
  resolvedAt?: string;
  closedAt?: string;
  disclosureStatus: DisclosureStatus;
  plannedDisclosureDate?: string;
  disclosureNotes?: string;
  isDuplicate: boolean;
  duplicateOf?: string;
  duplicateCount: number;
  containsYemeniData: boolean;
  yemeniDataTypes?: string[];
  requiresYemeniApproval: boolean;
  yemeniApproved: boolean;
  yemeniApprovedAt?: string;
  comments: ReportComment[];
  attachments: ReportAttachment[];
  bounty?: BountySummary;
}

export interface ReportComment {
  id: string;
  userId: string;
  username: string;
  profileImageUrl?: string;
  content: string;
  commentType: CommentType;
  isSystem: boolean;
  createdAt: string;
  edited: boolean;
  reactions?: Record<string, number>;
}

export interface ReportAttachment {
  id: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  url: string; // temporary signed URL
  uploadedAt: string;
  uploadedBy: {
    id: string;
    username: string;
  };
}

export interface BountySummary {
  id: string;
  reportId: string;
  baseAmount: number;
  bonusAmount: number;
  totalAmount: number;
  currency: string;
  yemeniRialAmount?: number;
  status: BountyStatus;
  approvedAt?: string;
  paidAt?: string;
  paymentMethod?: string;
}

export interface BountyDetail extends BountySummary {
  approvedBy?: {
    id: string;
    username: string;
  };
  approvalNotes?: string;
  yemeniComplianceApproved: boolean;
  yemeniComplianceOfficer?: {
    id: string;
    username: string;
  };
  yemeniComplianceNotes?: string;
  rejectedBy?: {
    id: string;
    username: string;
  };
  rejectionReason?: string;
  paidBy?: {
    id: string;
    username: string;
  };
  paymentReference?: string;
  transactionId?: string;
  paymentProofUrl?: string;
  payments?: PaymentTransaction[];
}

export interface PaymentTransaction {
  id: string;
  amount: number;
  currency: string;
  yemeniRialAmount?: number;
  exchangeRate?: number;
  method: string;
  provider?: string;
  status: string;
  reference?: string;
  transactionId?: string;
  processedAt?: string;
  notes?: string;
}

export interface YemeniBankingInfo {
  bankCode: string;
  bankName: string;
  accountLast4: string;
  accountHolderName?: string;
  nationalIdLast4: string;
  complianceStatus: string;
  centralBankRegistered: boolean;
  taxRegistered: boolean;
  amlCheckPassed: boolean;
  kycCompleted: boolean;
  kycLevel: string;
  monthlyLimit: number;
  singleTransactionLimit: number;
  annualLimit: number;
}

export interface YemeniAcademicInfo {
  universityId: string;
  universityName: string;
  studentIdLast4: string;
  academicProgram?: string;
  enrollmentYear?: number;
  expectedGraduationYear?: number;
  verificationStatus: string;
  verificationMethod: string;
  verifiedAt?: string;
  expiresAt?: string;
}

export interface YemeniComplianceStatus {
  overallStatus: 'NON_COMPLIANT' | 'PARTIALLY_COMPLIANT' | 'FULLY_COMPLIANT';
  academic?: YemeniAcademicInfo;
  banking?: YemeniBankingInfo;
  nationalIdVerified: boolean;
  taxRegistered: boolean;
  eligibleForPayments: boolean;
  monthlyLimitRemaining?: number;
  annualLimitRemaining?: number;
}

export interface Notification {
  id: string;
  title: string;
  titleArabic?: string;
  message: string;
  messageArabic?: string;
  type: string;
  isRead: boolean;
  isActionable: boolean;
  actionUrl?: string;
  actionLabel?: string;
  actionLabelArabic?: string;
  priority: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
  createdAt: string;
  expiresAt?: string;
}

export interface MFAMethod {
  methodId: string;
  methodType: MfaType;
}

export interface AuthResponse {
  user: UserProfile;
  token?: string | null;
  expiresIn?: number | null;
  mfaRequired?: boolean | null;
  mfaMethod?: MFAMethod;
}

export interface MfaSetupResponse {
  secret?: string;
  qrCode?: string;
  backupCodes?: string[];
  method: string;
}

export interface ActiveSession {
  id: string;
  deviceName?: string;
  deviceType?: string;
  ipAddress: string;
  location?: string;
  lastActive: string;
  createdAt: string;
  isCurrent: boolean;
}

export interface UserStats {
  reports: {
    submitted: number;
    accepted: number;
    awarded: number;
    averageSeverity?: number;
    bySeverity: Record<string, number>;
  };
  bounties: {
    totalEarned: number;
    currency: string;
    byYear: Record<string, number>;
    pending: number;
    paid: number;
  };
  institutions: {
    helped: number;
    unique: number;
  };
  reputation: {
    score: number;
    rank?: number;
    level: string;
  };
  activity: {
    lastMonthReports: number;
    lastMonthComments: number;
    lastMonthBounties: number;
  };
  yemeniSpecific?: {
    verified: boolean;
    academicVerified: boolean;
    bankingCompliant: boolean;
    totalYemeniBounty: number;
  };
}

export interface ActivityItem {
  id: string;
  type:
    | 'report_submitted'
    | 'report_updated'
    | 'comment_added'
    | 'bounty_received'
    | 'status_changed';
  description: string;
  descriptionArabic?: string;
  timestamp: string;
  reportId?: string;
  reportTitle?: string;
  amount?: number;
  currency?: string;
  icon?: string;
}

export interface InstitutionCompliance {
  yemeniRegistrationVerified: boolean;
  taxRegistered: boolean;
  centralBankRegistered: boolean;
  sanctionsCheckPassed: boolean;
  amlCompliant: boolean;
  dataLocalizationCompliant: boolean;
  requiredActions: string[];
  lastAuditDate?: string;
  nextAuditDue?: string;
}

export interface InstitutionStats {
  programs: {
    total: number;
    active: number;
    drafts: number;
    closed: number;
  };
  reports: {
    total: number;
    byStatus: Record<string, number>;
    bySeverity: Record<string, number>;
    averageTimeToTriage?: number;
    averageTimeToResolution?: number;
  };
  bounties: {
    totalPaid: number;
    currency: string;
    averageBounty: number;
    byMonth: Array<{ month: string; amount: number }>;
  };
  researchers: {
    total: number;
    yemeni: number;
    active: number;
  };
  activity: {
    lastWeekReports: number;
    lastWeekComments: number;
    lastWeekBounties: number;
  };
}

export interface ProgramStats {
  totalReports: number;
  openReports: number;
  averageSeverity: string;
  acceptanceRate: number;
  averageBounty: number;
  totalBountiesPaid: number;
  topResearchers: Array<{
    userId: string;
    username: string;
    reportCount: number;
    totalBounty: number;
  }>;
  reportsOverTime: Array<{ date: string; count: number }>;
  bountiesOverTime: Array<{ date: string; amount: number }>;
}

export interface ProgramAccess {
  userId: string;
  username: string;
  email?: string;
  grantedAt: string;
  grantedBy: string;
  expiresAt?: string;
}

export interface ReportActivityItem {
  id: string;
  type: string;
  description: string;
  descriptionArabic?: string;
  userId: string;
  username: string;
  timestamp: string;
  data?: any;
}

export interface GlobalBountyStats {
  totalBountiesPaid: number;
  totalAmountPaid: number;
  currency: string;
  averageBounty: number;
  byMonth: Array<{ month: string; count: number; amount: number }>;
  byInstitution: Array<{
    institutionId: string;
    institutionName: string;
    count: number;
    amount: number;
  }>;
  byResearcher: Array<{
    researcherId: string;
    username: string;
    count: number;
    amount: number;
  }>;
  bySeverity: Record<string, { count: number; amount: number }>;
}

export interface YemeniBountyCompliance {
  bountyId: string;
  researcher: {
    yemeniVerified: boolean;
    bankingCompliant: boolean;
    taxRegistered: boolean;
  };
  paymentMethodCompliant: boolean;
  amountWithinLimits: boolean;
  centralBankApprovalRequired: boolean;
  centralBankApprovalObtained: boolean;
  taxDeducted: boolean;
  taxAmount?: number;
  taxPercentage?: number;
  sanctionsCheckPassed: boolean;
  amlCheckPassed: boolean;
  pepCheckPassed: boolean;
  overallCompliant: boolean;
  requiredActions: string[];
  notes?: string;
}

export interface YemeniComplianceDetail {
  user: UserProfile;
  academic?: YemeniAcademicInfo;
  banking?: YemeniBankingInfo;
  nationalIdVerified: boolean;
  nationalIdLast4?: string;
  taxRegistered: boolean;
  taxNumberLast4?: string;
  sanctionsCheckPassed: boolean;
  amlCheckPassed: boolean;
  pepCheckPassed: boolean;
  overallStatus: string;
  verifiedAt?: string;
  verifiedBy?: string;
  expiryDate?: string;
  requiredActions: string[];
  notes?: string;
}

export interface RegulatoryReportSummary {
  id: string;
  type: string;
  periodStart: string;
  periodEnd: string;
  generatedAt: string;
  generatedBy: string;
  status: string;
  format: string;
  size?: number;
}

export interface YemeniHoliday {
  id: string;
  name: string;
  nameArabic: string;
  date: string;
  hijriDate?: string;
  type: string;
  subtype?: string;
  durationDays: number;
  affectsBanking: boolean;
  isRecurring: boolean;
}

export interface YemeniBank {
  code: string;
  name: string;
  nameArabic: string;
  swiftCode?: string;
  supportsInternational: boolean;
  hasMobileWallet: boolean;
  mobileWalletName?: string;
  logoUrl?: string;
}

export interface YemeniUniversity {
  id: string;
  name: string;
  nameArabic: string;
  governorate: string;
  city: string;
  type: string;
  accreditationStatus: string;
  website?: string;
  emailDomain?: string;
}

export interface SystemStats {
  users: {
    total: number;
    active: number;
    yemeniVerified: number;
    newLastMonth: number;
  };
  institutions: {
    total: number;
    verified: number;
    withPrograms: number;
  };
  reports: {
    total: number;
    open: number;
    resolved: number;
    averageTimeToResolution: number;
  };
  bounties: {
    totalPaid: number;
    currency: string;
    averageBounty: number;
    pendingPayments: number;
  };
  payments: {
    totalProcessed: number;
    totalAmount: number;
    byMethod: Record<string, number>;
  };
  compliance: {
    pendingAcademicVerifications: number;
    pendingBankingVerifications: number;
    pendingBountyApprovals: number;
    flaggedReports: number;
  };
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  userId?: string | null;
  username?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  oldValues?: any | null; // Only when decrypted and authorized
  newValues?: any | null;
  ipAddress?: string | null;
  userAgent?: string | null;
}

export interface AuditHashData {
  userId?: string | null;
  action: string;
  entityType: string;
  entityId: string;
  oldValues?: any;
  newValues?: any;
  userAgent?: string | null;
}
export interface CreateAuditLogDto {
  userId?: string | null;
  action: string;
  entityType: string;
  entityId: string;
  oldValues?: any;
  newValues?: any;
  ipAddress?: string | null;
  userAgent?: string | null;
}

export interface SystemConfig {
  [key: string]: any;
}

export interface SystemConfiguration {
  id: string;
  configKey: string;
  configGroup: string;
  description?: string;
  descriptionArabic?: string;
  configValue: any;
  dataType: string;
  isEncrypted: boolean;
  isSensitive: boolean;
  accessLevel: string;
  version: number;
  previousValue?: any;
  changeReason?: string;
  yemeniRegulationReference?: string;
  environment: string;
  createdAt: string;
  updatedAt: string;
  updatedBy?: string;
}

export interface BackupSchedule {
  id: string;
  scheduleName: string;
  description?: string;
  frequency: BackupFrequency;
  cronExpression?: string;
  retentionDays: number;
  maxBackups: number;
  backupType: BackupType;
  tablesToBackup?: string[];
  excludeTables?: string[];
  storageProvider: string;
  storagePath?: string;
  encryptionKeyId?: string;
  storeInYemen: boolean;
  yemeniStorageProvider?: string;
  isActive: boolean;
  lastRunStatus?: string;
  lastRunMessage?: string;
  lastRunAt?: string;
  nextRunAt?: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
}

export interface BackupRecord {
  id: string;
  scheduleId?: string;
  backupName: string;
  backupType: BackupType;
  backupSizeBytes?: number;
  backupFilePath: string;
  checksumSha256?: string;
  checksumMd5?: string;
  isVerified: boolean;
  storedInYemen: boolean;
  yemeniVerified: boolean;
  status: BackupStatus;
  startedAt: string;
  completedAt?: string;
  durationSeconds?: number;
  restoredAt?: string;
  restoredBy?: string;
  restoreNotes?: string;
  createdAt: string;
}

export interface EncryptionKeyReference {
  id: string;
  kmsKeyId: string;
  keyAlias: string;
  keyDescription?: string;
  keySpec: {
    algorithm: string;
    keySize: number;
    origin: string;
    yemeniApproved: boolean;
  };
  keyState: KeyState;
  rotationIntervalDays: number;
  createdAt: string;
  activatedAt?: string;
  lastRotatedAt?: string;
  nextRotationAt?: string;
  encryptedTables: string[];
  lastUsedAt?: string;
  yemeniCertificateId?: string;
  certifiedBy?: string;
  certificationExpiry?: string;
}

export interface NotificationTemplate {
  id: string;
  templateKey: string;
  templateName: string;
  templateNameArabic?: string;
  description?: string;
  descriptionArabic?: string;
  subjectTemplate?: string;
  subjectTemplateArabic?: string;
  bodyTemplate: string;
  bodyTemplateArabic?: string;
  bodyHtmlTemplate?: string;
  bodyHtmlTemplateArabic?: string;
  channels: NotificationChannel[];
  category?: string;
  isActive: boolean;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface UserSession {
  id: string;
  userId: string;
  deviceName?: string;
  deviceType: string;
  ipAddress: string;
  ipCountry?: string;
  userAgent: string;
  issuedAt: string;
  lastActivityAt: string;
  expiresAt: string;
  isRevoked: boolean;
}

export interface AuditChainVerificationResult {
  valid: boolean;
  firstInvalidBlock?: number;
  blocksChecked: number;
  error?: string;
}

export interface AuditChainTip {
  blockNumber?: number | null;
  hash: string;
  timestamp: string;
}

export interface BackupVerificationResult {
  backupId: string;
  verified: boolean;
  checksumMatch: boolean;
  integrityCheckPassed: boolean;
  verificationDetails?: any;
  verifiedAt: string;
}

export interface SecurityEvent {
  id: string;
  eventType: string;
  eventCategory: SecurityEventCategory;
  eventSubtype?: string;
  severity: SecurityEventSeverity;
  confidenceScore: number;
  sourceIp?: string;
  sourceCountry?: string;
  sourceUserAgent?: string;
  userId?: string;
  sessionId?: string;
  affectedResource?: string;
  affectedEndpoint?: string;
  affectedEntityType?: string;
  affectedEntityId?: string;
  description?: string;
  rawEvent?: any;
  normalizedEvent?: any;
  indicatorsOfCompromise?: any;
  involvesYemeniData: boolean;
  requiresYemeniReporting: boolean;
  yemeniReportSubmitted: boolean;
  actionTaken?: string;
  automatedResponse: boolean;
  responseDetails?: any;
  status: SecurityEventStatus;
  resolvedAt?: string;
  resolvedBy?: string;
  resolutionNotes?: string;
  alertSent: boolean;
  alertSentAt?: string;
  alertChannels?: string[];
  alertRecipients?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface AnomalyRule {
  id: string;
  ruleName: string;
  ruleNameArabic?: string;
  ruleDescription?: string;
  ruleDescriptionArabic?: string;
  ruleType: AnomalyRuleType;
  conditions: any;
  timeWindow?: string;
  appliesToYemeniOnly: boolean;
  yemeniGovernorates?: string[];
  yemeniInstitutionTypes?: string[];
  actions: any;
  severity: SecurityEventSeverity;
  isActive: boolean;
  isSystemRule: boolean;
  triggerCount: number;
  lastTriggeredAt?: string;
  falsePositiveCount: number;
  truePositiveCount: number;
  yemeniRegulationReference?: string;
  requiresYemeniApproval: boolean;
  yemeniApproved: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
}

export interface DataRetentionPolicy {
  id: string;
  policyName: string;
  policyNameArabic?: string;
  description?: string;
  descriptionArabic?: string;
  tableName: string;
  retentionPeriod: string;
  retentionAction: DataRetentionAction;
  yemeniRegulationReference?: string;
  yemeniRetentionRequired: boolean;
  scheduleCron?: string;
  lastExecutedAt?: string;
  nextExecutionAt?: string;
  recordsProcessed: number;
  lastBatchSize?: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
}

export interface ComplianceRecord {
  id: string;
  recordType: ComplianceRecordType;
  referenceId?: string;
  userId?: string;
  institutionId?: string;
  yemeniRegulationReference?: string;
  yemeniAuthority?: string;
  yemeniDeadline?: string;
  requestData?: any;
  responseData?: any;
  metadata?: any;
  status: ComplianceRecordStatus;
  requestedAt: string;
  processedAt?: string;
  completedAt?: string;
  dueDate?: string;
  assignedToUserId?: string;
  completedByUserId?: string;
  yemeniComplianceOfficerId?: string;
  createdAt: string;
  updatedAt: string;
  createdByUserId?: string;
}

export interface FileInfo {
  id: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  category: FileCategory;
  scanStatus: FileScanStatus;
  uploadedBy: string;
  uploadedAt: string;
  url?: string;
  relatedEntityId?: string;
  description?: string;
}

export interface NotificationMessage {
  id: string;
  userId: string;
  channel: NotificationChannel;
  status: NotificationStatus;
  recipient?: string | null;
  htmlContent: string | null;
  subject?: string;
  content?: string;
  sentAt?: string;
  deliveredAt?: string;
  openedAt?: string;
  data: any;
  providerMessageId: string;
  retryCount: number;

  error?: string | null;
  metadata?: Record<string, any>;
  createdAt: string;
}

export interface JobInfo {
  id: string;
  jobType: JobType;
  status: JobStatus;
  payload: Record<string, any>;
  priority: number;
  scheduledAt?: string;
  startedAt?: string;
  completedAt?: string;
  failedAt?: string;
  cancelledAt?: string;
  retryCount: number;
  maxRetries: number;
  error?: string;
  result?: any;
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SearchResultItem {
  entityType: SearchEntityType;
  entityId: string;
  score: number;
  title: string;
  description?: string;
  url?: string;
  highlights?: Record<string, string[]>;
  data?: any;
}

export interface SearchResponse {
  total: number;
  items: SearchResultItem[];
  aggregations?: Record<string, any>;
  took: number;
}

export interface Dispute {
  id: string;
  caseNumber: string;
  relatedEntityType: string;
  relatedEntityId: string;
  relatedEntityTitle?: string;
  createdBy: {
    id: string;
    username: string;
    role: 'REPORTER' | 'INSTITUTION' | 'ADMIN';
  };
  againstParty: {
    id: string;
    username: string;
    role: string;
  };
  reason: string;
  description: string;
  status: DisputeStatus;
  priority: DisputePriority;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  resolvedBy?: string;
  outcome?: string;
}

export interface DisputeDetail extends Dispute {
  messages: DisputeMessage[];
  evidence: DisputeEvidence[];
  timeline: DisputeEvent[];
  adminNotes?: string;
}

export interface DisputeMessage {
  id: string;
  userId: string;
  username: string;
  content: string;
  attachments?: string[];
  createdAt: string;
}

export interface DisputeEvidence {
  id: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  url: string;
  description?: string;
  uploadedBy: string;
  uploadedAt: string;
}

export interface DisputeEvent {
  id: string;
  type: string;
  description: string;
  userId: string;
  username: string;
  timestamp: string;
  data?: any;
}

export interface Collaborator {
  userId: string;
  username: string;
  profileImage?: string;
  role: 'OWNER' | 'CO_AUTHOR' | 'REVIEWER';
  invitedBy?: string;
  invitedAt: string;
  joinedAt?: string;
  permissions: {
    canEdit: boolean;
    canAddComments: boolean;
    canUploadAttachments: boolean;
    canInvite: boolean;
  };
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  username: string;
  profileImage?: string;
  countryCode: string;
  yemeniVerified: boolean;
  score: number;
  reportsAccepted: number;
  totalBounty: number;
  reputation: number;
}

export interface InstitutionLeaderboardEntry {
  rank: number;
  institutionId: string;
  name: string;
  logoUrl?: string;
  countryCode: string;
  score: number;
  totalBountiesPaid: number;
  reportsResolved: number;
  averageSeverity?: string;
}

export interface BadgeDefinition {
  id: string;
  name: string;
  nameArabic?: string;
  description: string;
  descriptionArabic?: string;
  iconUrl: string;
  category: string;
  tier?: 'bronze' | 'silver' | 'gold' | 'platinum';
  criteria: string;
  points: number;
}

export interface UserBadge {
  badge: BadgeDefinition;
  earnedAt: string;
  context?: string;
  isFeatured: boolean;
}

export interface AchievementProgress {
  achievementId: string;
  name: string;
  description: string;
  progress: number;
  target: number;
  percentage: number;
  completed: boolean;
  completedAt?: string;
  reward?: {
    points: number;
    badge?: BadgeDefinition;
  };
}

export interface LevelInfo {
  currentLevel: number;
  currentXP: number;
  nextLevelXP: number;
  progress: number;
  totalXP: number;
  title?: string;
  titleArabic?: string;
}

export interface ReputationHistoryPoint {
  date: string;
  score: number;
  change: number;
}

export interface StreakInfo {
  currentSubmissionStreak: number;
  longestSubmissionStreak: number;
  currentCommentStreak: number;
  longestCommentStreak: number;
  lastSubmissionDate?: string;
  lastCommentDate?: string;
}

export interface Webhook {
  id: string;
  url: string;
  description?: string;
  events: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  lastTriggeredAt?: string;
  lastSuccessAt?: string;
  lastFailureAt?: string;
  failureCount: number;
}

export interface WebhookDetail extends Webhook {
  secret?: string; // only included on creation
  headers?: Record<string, string>;
  deliveries?: WebhookDelivery[];
}

export interface WebhookDelivery {
  id: string;
  webhookId: string;
  event: string;
  payload: any;
  responseStatus?: number;
  responseBody?: string;
  success: boolean;
  attempt: number;
  durationMs: number;
  createdAt: string;
}

export interface ApiKey {
  id: string;
  name: string;
  prefix: string;
  createdAt: string;
  expiresAt?: string;
  lastUsedAt?: string;
  permissions: string[];
  key?: string; // only on creation
}

export interface OAuthClient {
  id: string;
  clientId: string;
  clientSecret?: string; // only on creation
  name: string;
  redirectUris: string[];
  allowedGrants: string[];
  logoUrl?: string;
  description?: string;
  createdAt: string;
  createdBy: string;
  isActive: boolean;
}

export interface EventTypeDefinition {
  name: string;
  description: string;
  category: string;
  samplePayload?: any;
}

export interface Ticket {
  id: string;
  ticketNumber: string;
  subject: string;
  category: SupportTicketCategory;
  priority: DisputePriority;
  status: SupportTicketStatus;
  createdBy: {
    id: string;
    username: string;
  };
  assignedTo?: {
    id: string;
    username: string;
  };
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  closedAt?: string;
  messageCount: number;
  lastMessageAt?: string;
}

export interface TicketDetail extends Ticket {
  messages: TicketMessage[];
  attachments: TicketAttachment[];
  internalNotes?: string[];
}

export interface TicketMessage {
  id: string;
  userId: string;
  username: string;
  content: string;
  attachments?: string[];
  isInternal: boolean;
  createdAt: string;
}

export interface TicketAttachment {
  id: string;
  fileName: string;
  fileSize: number;
  url: string;
}

export interface FaqItem {
  id: string;
  question: string;
  questionArabic?: string;
  answer: string;
  answerArabic?: string;
  category: string;
  order: number;
}

export interface ExportJob {
  id: string;
  type: string;
  format: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
  progress: number;
  createdAt: string;
  completedAt?: string;
  expiresAt?: string;
  fileSize?: number;
  recordCount?: number;
  errorMessage?: string;
}

export interface ExportJobDetail extends ExportJob {
  downloadUrl?: string;
  filters: any;
  includedFields?: string[];
}

export interface BulkOperationJob {
  id: string;
  type: string;
  status: BulkOperationStatus;
  totalItems: number;
  processedItems: number;
  succeeded: number;
  failed: number;
  createdAt: string;
  completedAt?: string;
  createdBy: string;
}

export interface BulkOperationJobDetail extends BulkOperationJob {
  items: BulkOperationItem[];
  summary?: any;
  errorLog?: string;
}

export interface BulkOperationItem {
  id: string;
  status: 'SUCCESS' | 'FAILED';
  result?: any;
  error?: string;
}

export interface ReportDraft {
  id: string;
  userId: string;
  institutionId?: string;
  programId?: string;
  title?: string;
  vulnerabilityType?: string;
  stepsToReproduce?: string;
  impactDescription?: string;
  severity?: string;
  attachments: string[];
  isAnonymous: boolean;
  lastSavedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface TimeSeriesData {
  timestamp: string;
  value: number;
  [key: string]: any;
}

export interface CategoryCount {
  category: string;
  count: number;
  percentage?: number;
  value?: number;
}

export interface InstitutionBountyStats {
  institutionId: string;
  institutionName: string;
  totalBounties: number;
  totalAmount: number;
  currency: string;
  averageBounty: number;
  reportCount: number;
}

export interface PaymentIntentResponse {
  transactionId: string;
  status: PaymentTransactionStatus;
  providerTransactionId?: string;
  redirectUrl?: string;
  qrCode?: string;
  expiresAt?: string;
}

export interface YemeniComplianceStats {
  totalYemeniUsers: number;
  verifiedAcademic: number;
  verifiedBanking: number;
  fullyCompliant: number;
  pendingVerification: number;
  averageMonthlyLimit: number;
  totalBountiesToYemeni: number;
}

export interface Suggestion {
  text: string;
  entityType?: SearchEntityType;
  entityId?: string;
  score: number;
}

export interface InstitutionPerformance {
  institutionId: string;
  period: string;
  reportsReceived: number;
  reportsTriaged: number;
  reportsAccepted: number;
  averageTimeToTriage: number;
  averageTimeToBounty: number;
  totalBountiesPaid: number;
  averageBountyAmount: number;
  researcherSatisfaction?: number;
  topResearchers: Array<{
    userId: string;
    username: string;
    reports: number;
    bounties: number;
  }>;
}

export interface ResearcherPerformance {
  userId: string;
  period: string;
  reportsSubmitted: number;
  reportsAccepted: number;
  acceptanceRate: number;
  totalBountiesEarned: number;
  averageBountyPerReport: number;
  averageSeverity: string;
  topInstitutions: Array<{
    institutionId: string;
    name: string;
    reports: number;
    bounties: number;
  }>;
}

export interface ModerationItem {
  id: string;
  entityType: string;
  entityId: string;
  entitySummary: string;
  reportedBy: {
    id: string;
    username: string;
  };
  reportedAt: string;
  reason: string;
  description?: string;
  status: 'PENDING' | 'IN_REVIEW' | 'RESOLVED' | 'DISMISSED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  flags: string[];
  attachments?: string[];
}

export interface ContentPolicy {
  version: string;
  lastUpdated: string;
  sections: Array<{
    title: string;
    titleArabic?: string;
    content: string;
    contentArabic?: string;
  }>;
}

// ============================================================================
// AUTHORIZATION INTERFACES
// ============================================================================

export interface AuthorizationScope {
  institutionId?: string;
  programId?: string;
}

export interface RoleAssignmentOptions {
  scopeType?: ScopeType;
  scopeId?: string;
  expiresAt?: Date;
  reason?: string;
}

export interface PermissionGrantOptions {
  scopeType?: ScopeType;
  scopeId?: string;
  expiresAt?: Date;
  precedence?: number;
  isDeny?: boolean;
  reason?: string;
}

export interface UserRoleAssignment {
  roleId: string;
  roleCode: string;
  roleName: string;
  scopeType: string;
  scopeId?: string | null;
  assignedAt: Date;
  expiresAt?: Date | null;
  assignedBy?: string | null;
}

export interface PermissionInterface {
  id: string;
  code: string;
  name: string;
  nameArabic?: string;
  description?: string;
  descriptionArabic?: string;
  category: string;
  riskLevel: PermissionRiskLevel;
  requiresYemeniApproval: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface RoleInterface {
  id: string;
  code: string;
  name: string;
  nameArabic?: string;
  description?: string;
  descriptionArabic?: string;
  allowedScopeTypes: ScopeType[];
  isSystemRole: boolean;
  isDefaultRole: boolean;
  precedenceLevel: number;
  requiresYemeniVerification: boolean;
  verificationLevelRequired: YemeniVerificationLevel;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface PermissionFilters {
  category?: string;
  riskLevel?: string;
  search?: string;
  isActive?: boolean;
}

export interface RoleFilters {
  isSystemRole?: boolean;
  isDefaultRole?: boolean;
  isActive?: boolean;
  search?: string;
  allowedScopeType?: ScopeType;
}

export interface CreateRoleRequest {
  code: string;
  name: string;
  nameArabic?: string;
  description?: string;
  descriptionArabic?: string;
  allowedScopeTypes?: ScopeType[];
  isSystemRole?: boolean;
  isDefaultRole?: boolean;
  precedenceLevel?: number;
  requiresYemeniVerification?: boolean;
  verificationLevelRequired?: YemeniVerificationLevel;
}

export interface UpdateRoleRequest {
  name?: string;
  nameArabic?: string;
  description?: string;
  descriptionArabic?: string;
  allowedScopeTypes?: ScopeType[];
  isDefaultRole?: boolean;
  precedenceLevel?: number;
  requiresYemeniVerification?: boolean;
  verificationLevelRequired?: YemeniVerificationLevel;
  isActive?: boolean;
}

export interface RoleInheritance {
  inheritsFromRoleId?: string;
  inheritedPermissions: string[];
}

// ============================================================================
// API RESPONSE
// ============================================================================

export interface EncryptedData {
  v: string; // version
  kid?: string; // key ID
  ct: string; // ciphertext (base64)
  iv: string; // initialization vector (base64)
  tag: string; // authentication tag (base64)
  alg: string; // algorithm
  ctx: string; // context
  ts: number; // timestamp
}

export interface IpGeolocation {
  ip: string;
  countryCode: string;
  countryName?: string;
  region?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
  timezone?: string;
  isp?: string;
  organization?: string;
  asn?: string;
  isProxy?: boolean;
  isCrawler?: boolean;
}

export interface SanctionsScreeningResult {
  id: string;
  userId?: string;
  institutionId?: string;
  status: 'pass' | 'fail' | 'pending' | 'error';
  riskLevel: 'low' | 'medium' | 'high';
  matchedLists: string[];
  matchedNames?: string[];
  screeningDate: string;
  expiresAt?: string;
  rawData?: any;
  error?: string;
}

// ============================================================================
// API RESPONSE (repeated for completeness)
// ============================================================================

export interface SecurityConfiguration {
  id: string;
  configKey: string;
  configGroup: string;
  description?: string;
  configValue: any;
  version: number;
  previousValue?: any;
  changeReason?: string;
  updatedAt: string;
  updatedBy?: string;
}

export interface SchemaMigration {
  id: string;
  migrationName: string;
  migrationHash: string;
  version: string;
  executedAt: string;
  executionTimeMs: number;
  status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'ROLLED_BACK';
  errorMessage?: string;
}

export interface SchemaVersion {
  version: string;
  description?: string;
  releaseDate: string;
  isActive: boolean;
}

export interface Message {
  id: string;
  senderId: string;
  senderUsername: string;
  recipientId: string;
  content: string;
  attachments?: MessageAttachment[];
  isRead: boolean;
  readAt?: string;
  createdAt: string;
  updatedAt: string;
  inReplyTo?: string;
}

export interface MessageAttachment {
  id: string;
  fileName: string;
  fileSize: number;
  url: string;
}

export interface PaymentTransactionDetail {
  id: string;
  userId: string;
  amount: number;
  currency: string;
  provider: PaymentGatewayProvider;
  status: PaymentTransactionStatus;
  providerTransactionId?: string;
  relatedEntityId?: string;
  description?: string;
  errorMessage?: string;
  refundedAmount?: number;
  metadata?: Record<string, any>;
  initiatedAt: string;
  completedAt?: string;
  failedAt?: string;
  refundedAt?: string;
}

export interface Country {
  code: string;
  name: string;
  nameArabic?: string;
  dialCode: string;
  flag?: string;
}

export interface Governorate {
  id: string;
  name: string;
  nameArabic: string;
  cities?: string[];
}

export interface Currency {
  code: string;
  name: string;
  symbol: string;
  decimals: number;
}

export interface CweItem {
  id: number;
  name: string;
  description?: string;
}

export interface Conversation {
  otherUserId: string;
  otherUsername: string;
  otherProfileImage?: string;
  lastMessage: Message;
  unreadCount: number;
  updatedAt: string;
}

export class ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };

  constructor(success: boolean, data?: T, error?: any, meta?: any) {
    this.success = success;
    this.data = data;
    this.error = error;
    this.meta = meta;
  }

  static success<T>(data?: T, meta?: any): ApiResponse<T> {
    return new ApiResponse<T>(true, data, undefined, meta);
  }

  static error(
    code: string,
    message: string,
    details?: any,
  ): ApiResponse<never> {
    return new ApiResponse<never>(false, undefined, { code, message, details });
  }
}
