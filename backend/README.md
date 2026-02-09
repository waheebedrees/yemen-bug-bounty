# Yemen Bug Bounty Platform - Backend Architecture Design

## **Project Overview**
**NestJS Backend** for Yemen's national bug bounty platform with full compliance, security, and Arabic support.

## **📁 Folder Structure**

```
src/
├── 📂 common/                          # Shared modules & utilities
│   ├── 📂 constants/                   # App constants
│   │   ├── app.constants.ts
│   │   ├── error-codes.constants.ts
│   │   ├── regex.constants.ts
│   │   └── yemen.constants.ts         # Yemen-specific constants
│   ├── 📂 decorators/                  # Custom decorators
│   │   ├── auth.decorators.ts
│   │   ├── roles.decorators.ts
│   │   ├── validation.decorators.ts
│   │   ├── audit.decorator.ts
│   │   └── language.decorator.ts      # Arabic/English decorator
│   ├── 📂 filters/                     # Exception filters
│   │   ├── http-exception.filter.ts
│   │   ├── yemen-compliance.filter.ts # Yemen compliance filter
│   │   └── query-failed.filter.ts
│   ├── 📂 guards/                      # Authentication guards
│   │   ├── auth.guard.ts
│   │   ├── roles.guard.ts
│   │   ├── mfa.guard.ts
│   │   ├── yemen-verified.guard.ts    # Yemen verification guard
│   │   └── program-access.guard.ts
│   ├── 📂 interceptors/                # Response interceptors
│   │   ├── transform.interceptor.ts
│   │   ├── audit.interceptor.ts
│   │   ├── encryption.interceptor.ts
│   │   └── language.interceptor.ts
│   ├── 📂 middleware/                  # Global middleware
│   │   ├── logger.middleware.ts
│   │   ├── request-context.middleware.ts
│   │   ├── rate-limit.middleware.ts
│   │   └── yemen-compliance.middleware.ts
│   ├── 📂 pipes/                       # Validation pipes
│   │   ├── validation.pipe.ts
│   │   ├── parse-uuid.pipe.ts
│   │   ├── yemen-phone.pipe.ts
│   │   └── file-validation.pipe.ts
│   ├── 📂 utils/                       # Utility functions
│   │   ├── crypto.util.ts
│   │   ├── date.util.ts
│   │   ├── file.util.ts
│   │   ├── report-id.util.ts          # YBB-YYYY-NNNNN generator
│   │   ├── arabic-text.util.ts        # Arabic text utilities
│   │   └── yemen-compliance.util.ts   # Yemen compliance checks
│   └── 📂 interfaces/                  # Shared interfaces
│       ├── pagination.interface.ts
│       ├── audit.interface.ts
│       ├── yemen-compliance.interface.ts
│       └── language.interface.ts
│
├── 📂 config/                          # Configuration
│   ├── app.config.ts
│   ├── database.config.ts
│   ├── auth.config.ts
│   ├── encryption.config.ts
│   ├── yemen-compliance.config.ts     # Yemen compliance config
│   └── aws.config.ts
│
├── 📂 database/                        # Database configuration
│   ├── 📂 migrations/                  # TypeORM migrations
│   ├── 📂 seeds/                       # Database seeds
│   │   ├── system-roles.seed.ts
│   │   ├── permissions.seed.ts
│   │   └── yemen-legal-frameworks.seed.ts
│   └── data-source.ts
│
├── 📂 shared/                          # Shared modules
│   ├── 📂 database/                    # Database module
│   │   ├── database.module.ts
│   │   └── database.service.ts
│   ├── 📂 cache/                       # Redis cache
│   │   ├── cache.module.ts
│   │   └── cache.service.ts
│   ├── 📂 queue/                       # Bull queue
│   │   ├── queue.module.ts
│   │   ├── queue.service.ts
│   │   └── 📂 processors/
│   │       ├── email.processor.ts
│   │       ├── report.processor.ts
│   │       └── compliance.processor.ts
│   ├── 📂 encryption/                  # Encryption services
│   │   ├── encryption.module.ts
│   │   ├── encryption.service.ts
│   │   ├── kms.service.ts
│   │   └── pgp.service.ts
│   ├── 📂 storage/                     # File storage (S3)
│   │   ├── storage.module.ts
│   │   └── storage.service.ts
│   ├── 📂 audit/                       # Audit logging
│   │   ├── audit.module.ts
│   │   └── audit.service.ts
│   ├── 📂 notifications/               # Notification system
│   │   ├── notifications.module.ts
│   │   └── notifications.service.ts
│   └── 📂 i18n/                        # Internationalization (Arabic/English)
│       ├── i18n.module.ts
│       └── i18n.service.ts
│
├── 📂 modules/                         # Feature modules
│   ├── 📂 auth/                        # Authentication module
│   │   ├── auth.module.ts
│   │   ├── 📂 controllers/
│   │   │   └── auth.controller.ts
│   │   ├── 📂 services/
│   │   │   ├── auth.service.ts
│   │   │   ├── session.service.ts
│   │   │   └── mfa.service.ts
│   │   ├── 📂 repositories/
│   │   │   ├── users.repository.ts
│   │   │   └── sessions.repository.ts
│   │   ├── 📂 entities/
│   │   │   ├── user.entity.ts
│   │   │   └── session.entity.ts
│   │   ├── 📂 dto/
│   │   │   ├── register.dto.ts
│   │   │   ├── login.dto.ts
│   │   │   ├── mfa.dto.ts
│   │   │   └── yemen-verification.dto.ts
│   │   ├── 📂 strategies/
│   │   │   ├── jwt.strategy.ts
│   │   │   ├── local.strategy.ts
│   │   │   └── yemen.strategy.ts     # Yemen verification strategy
│   │   └── 📂 guards/
│   │       └── local-auth.guard.ts
│   │
│   ├── 📂 users/                       # User management
│   │   ├── users.module.ts
│   │   ├── 📂 controllers/
│   │   │   └── users.controller.ts
│   │   ├── 📂 services/
│   │   │   ├── users.service.ts
│   │   │   ├── profiles.service.ts
│   │   │   ├── roles.service.ts
│   │   │   └── yemen-verification.service.ts
│   │   ├── 📂 repositories/
│   │   │   ├── users.repository.ts
│   │   │   └── user-roles.repository.ts
│   │   ├── 📂 entities/
│   │   │   ├── user.entity.ts
│   │   │   └── user-role.entity.ts
│   │   └── 📂 dto/
│   │       ├── create-user.dto.ts
│   │       ├── update-user.dto.ts
│   │       ├── yemen-id-verification.dto.ts
│   │       └── user-query.dto.ts
│   │
│   ├── 📂 institutions/                # Institution management
│   │   ├── institutions.module.ts
│   │   ├── 📂 controllers/
│   │   │   └── institutions.controller.ts
│   │   ├── 📂 services/
│   │   │   ├── institutions.service.ts
│   │   │   ├── members.service.ts
│   │   │   └── nca-compliance.service.ts
│   │   ├── 📂 repositories/
│   │   │   ├── institutions.repository.ts
│   │   │   ├── institution-members.repository.ts
│   │   │   └── nca-compliance.repository.ts
│   │   ├── 📂 entities/
│   │   │   ├── institution.entity.ts
│   │   │   └── institution-member.entity.ts
│   │   └── 📂 dto/
│   │       ├── create-institution.dto.ts
│   │       ├── update-institution.dto.ts
│   │       └── invite-member.dto.ts
│   │
│   ├── 📂 programs/                    # Bounty programs
│   │   ├── programs.module.ts
│   │   ├── 📂 controllers/
│   │   │   └── programs.controller.ts
│   │   ├── 📂 services/
│   │   │   ├── programs.service.ts
│   │   │   ├── scope.service.ts
│   │   │   └── program-access.service.ts
│   │   ├── 📂 repositories/
│   │   │   ├── programs.repository.ts
│   │   │   └── program-access.repository.ts
│   │   ├── 📂 entities/
│   │   │   ├── program.entity.ts
│   │   │   └── program-access.entity.ts
│   │   └── 📂 dto/
│   │       ├── create-program.dto.ts
│   │       ├── update-program.dto.ts
│   │       └── program-access.dto.ts
│   │
│   ├── 📂 reports/                     # Vulnerability reports
│   │   ├── reports.module.ts
│   │   ├── 📂 controllers/
│   │   │   ├── reports.controller.ts
│   │   │   └── comments.controller.ts
│   │   ├── 📂 services/
│   │   │   ├── reports.service.ts
│   │   │   ├── comments.service.ts
│   │   │   ├── attachments.service.ts
│   │   │   ├── triage.service.ts
│   │   │   └── nca-notification.service.ts  # Yemen NCA notifications
│   │   ├── 📂 repositories/
│   │   │   ├── reports.repository.ts
│   │   │   ├── comments.repository.ts
│   │   │   └── attachments.repository.ts
│   │   ├── 📂 entities/
│   │   │   ├── report.entity.ts
│   │   │   ├── comment.entity.ts
│   │   │   └── attachment.entity.ts
│   │   └── 📂 dto/
│   │       ├── create-report.dto.ts
│   │       ├── update-report.dto.ts
│   │       ├── triage-report.dto.ts
│   │       └── nca-notification.dto.ts
│   │
│   ├── 📂 bounties/                    # Bounties & payments
│   │   ├── bounties.module.ts
│   │   ├── 📂 controllers/
│   │   │   ├── bounties.controller.ts
│   │   │   ├── payments.controller.ts
│   │   │   └── yemen-cb.controller.ts  # Yemen Central Bank approvals
│   │   ├── 📂 services/
│   │   │   ├── bounties.service.ts
│   │   │   ├── payments.service.ts
│   │   │   ├── yemen-payment.service.ts
│   │   │   └── cb-approval.service.ts
│   │   ├── 📂 repositories/
│   │   │   ├── bounties.repository.ts
│   │   │   ├── payments.repository.ts
│   │   │   └── cb-approvals.repository.ts
│   │   ├── 📂 entities/
│   │   │   ├── bounty.entity.ts
│   │   │   ├── payment.entity.ts
│   │   │   └── cb-approval.entity.ts
│   │   └── 📂 dto/
│   │       ├── create-bounty.dto.ts
│   │       ├── payment-details.dto.ts
│   │       ├── cb-approval.dto.ts
│   │       └── yemen-tax.dto.ts
│   │
│   ├── 📂 compliance/                  # Compliance management
│   │   ├── compliance.module.ts
│   │   ├── 📂 controllers/
│   │   │   ├── compliance.controller.ts
│   │   │   └── yemen-compliance.controller.ts
│   │   ├── 📂 services/
│   │   │   ├── compliance.service.ts
│   │   │   ├── yemen-compliance.service.ts
│   │   │   ├── legal-framework.service.ts
│   │   │   └── data-retention.service.ts
│   │   ├── 📂 repositories/
│   │   │   ├── compliance.repository.ts
│   │   │   ├── yemen-compliance.repository.ts
│   │   │   └── legal-frameworks.repository.ts
│   │   ├── 📂 entities/
│   │   │   ├── compliance-record.entity.ts
│   │   │   └── legal-framework.entity.ts
│   │   └── 📂 dto/
│   │       ├── compliance-request.dto.ts
│   │       ├── nca-compliance.dto.ts
│   │       └── data-retention.dto.ts
│   │
│   ├── 📂 security/                    # Security monitoring
│   │   ├── security.module.ts
│   │   ├── 📂 controllers/
│   │   │   └── security.controller.ts
│   │   ├── 📂 services/
│   │   │   ├── security.service.ts
│   │   │   ├── anomaly-detection.service.ts
│   │   │   └── yemen-threat-intel.service.ts
│   │   ├── 📂 repositories/
│   │   │   ├── security-events.repository.ts
│   │   │   └── anomaly-rules.repository.ts
│   │   ├── 📂 entities/
│   │   │   ├── security-event.entity.ts
│   │   │   └── anomaly-rule.entity.ts
│   │   └── 📂 dto/
│   │       ├── security-event.dto.ts
│   │       ├── anomaly-rule.dto.ts
│   │       └── yemen-threat.dto.ts
│   │
│   ├── 📂 notifications/               # Notification system
│   │   ├── notifications.module.ts
│   │   ├── 📂 controllers/
│   │   │   └── notifications.controller.ts
│   │   ├── 📂 services/
│   │   │   ├── notifications.service.ts
│   │   │   ├── templates.service.ts
│   │   │   └── yemen-sms.service.ts   # Yemen SMS gateway
│   │   ├── 📂 repositories/
│   │   │   ├── notifications.repository.ts
│   │   │   └── templates.repository.ts
│   │   ├── 📂 entities/
│   │   │   ├── notification.entity.ts
│   │   │   └── template.entity.ts
│   │   └── 📂 dto/
│   │       ├── notification.dto.ts
│   │       ├── template.dto.ts
│   │       └── yemen-sms.dto.ts
│   │
│   ├── 📂 analytics/                   # Analytics & reporting
│   │   ├── analytics.module.ts
│   │   ├── 📂 controllers/
│   │   │   └── analytics.controller.ts
│   │   ├── 📂 services/
│   │   │   ├── analytics.service.ts
│   │   │   ├── yemen-analytics.service.ts
│   │   │   └── reporting.service.ts
│   │   ├── 📂 repositories/
│   │   │   └── analytics.repository.ts
│   │   └── 📂 dto/
│   │       ├── analytics-query.dto.ts
│   │       └── yemen-report.dto.ts
│   │
│   ├── 📂 emergency/                   # Emergency protocols
│   │   ├── emergency.module.ts
│   │   ├── 📂 controllers/
│   │   │   └── emergency.controller.ts
│   │   ├── 📂 services/
│   │   │   ├── emergency.service.ts
│   │   │   └── yemen-emergency.service.ts
│   │   ├── 📂 repositories/
│   │   │   └── emergency.repository.ts
│   │   ├── 📂 entities/
│   │   │   └── emergency-protocol.entity.ts
│   │   └── 📂 dto/
│   │       └── emergency.dto.ts
│   │
│   └── 📂 health/                      # Health checks
│       ├── health.module.ts
│       ├── 📂 controllers/
│       │   └── health.controller.ts
│       └── 📂 services/
│           └── health.service.ts
│
├── 📂 docs/                            # API documentation
│   ├── api-spec.yaml                  # OpenAPI specification
│   ├── yemen-compliance.md            # Yemen compliance docs
│   └── api-endpoints.md
│
├── 📂 scripts/                         # Deployment scripts
│   ├── deploy.sh
│   ├── seed-database.ts
│   └── yemen-compliance-setup.ts
│
├── 📂 tests/                           # Test files
│   ├── 📂 e2e/
│   ├── 📂 integration/
│   ├── 📂 unit/
│   └── 📂 fixtures/
│
├── main.ts
├── app.module.ts
└── app.controller.ts
```

## **📋 API Endpoints Design**

### **🔐 Authentication & Authorization**
```typescript
POST   /api/v1/auth/register            # Register new user
POST   /api/v1/auth/login               # Login
POST   /api/v1/auth/logout              # Logout
POST   /api/v1/auth/refresh             # Refresh token
POST   /api/v1/auth/verify-email        # Verify email
POST   /api/v1/auth/forgot-password     # Forgot password
POST   /api/v1/auth/reset-password      # Reset password

// MFA endpoints
POST   /api/v1/auth/mfa/enable          # Enable MFA
POST   /api/v1/auth/mfa/disable         # Disable MFA
POST   /api/v1/auth/mfa/verify          # Verify MFA code

// Yemen-specific authentication
POST   /api/v1/auth/yemen/verify-id     # Verify Yemeni ID
POST   /api/v1/auth/yemen/verify-phone  # Verify Yemeni phone
GET    /api/v1/auth/yemen/status        # Get Yemen verification status
```

### **👤 User Management**
```typescript
// User profiles
GET    /api/v1/users/me                 # Get current user
PUT    /api/v1/users/me                 # Update profile
GET    /api/v1/users/me/stats           # Get user statistics
GET    /api/v1/users/me/reports         # Get user reports
GET    /api/v1/users/me/bounties        # Get user bounties

// User management (admin)
GET    /api/v1/users                    # List users
GET    /api/v1/users/:id               # Get user by ID
PUT    /api/v1/users/:id               # Update user
DELETE /api/v1/users/:id               # Delete user
POST   /api/v1/users/:id/suspend       # Suspend user
POST   /api/v1/users/:id/reactivate    # Reactivate user

// Yemen verification
POST   /api/v1/users/:id/yemen/verify  # Admin verify Yemeni user
GET    /api/v1/users/yemen/verified    # List Yemen-verified users
POST   /api/v1/users/:id/yemen/clearance # Update clearance level

// User sessions
GET    /api/v1/users/me/sessions       # List user sessions
DELETE /api/v1/users/me/sessions/:id   # Revoke session
```

### **🏢 Institution Management**
```typescript
// Institutions
POST   /api/v1/institutions            # Create institution
GET    /api/v1/institutions            # List institutions
GET    /api/v1/institutions/:id        # Get institution
PUT    /api/v1/institutions/:id        # Update institution
DELETE /api/v1/institutions/:id        # Delete institution
GET    /api/v1/institutions/:id/stats  # Get institution stats

// Yemen NCA Compliance
POST   /api/v1/institutions/:id/nca/register    # Register with NCA
GET    /api/v1/institutions/:id/nca/status      # Get NCA status
POST   /api/v1/institutions/:id/nca/submit      # Submit NCA documents
GET    /api/v1/institutions/nca/compliant       # List NCA-compliant institutions

// Institution members
GET    /api/v1/institutions/:id/members         # List members
POST   /api/v1/institutions/:id/members/invite  # Invite member
PUT    /api/v1/institutions/:id/members/:userId # Update member
DELETE /api/v1/institutions/:id/members/:userId # Remove member
POST   /api/v1/institutions/:id/members/:userId/roles # Assign roles

// Yemen Central Bank compliance
POST   /api/v1/institutions/:id/cb/register     # Register with Central Bank
GET    /api/v1/institutions/:id/cb/license      # Get CB license
```

### **💰 Bounty Programs**
```typescript
// Programs
POST   /api/v1/programs                 # Create program
GET    /api/v1/programs                 # List programs (with filters)
GET    /api/v1/programs/:id             # Get program
PUT    /api/v1/programs/:id             # Update program
DELETE /api/v1/programs/:id             # Delete program
GET    /api/v1/programs/:id/stats       # Get program statistics
POST   /api/v1/programs/:id/publish     # Publish program
POST   /api/v1/programs/:id/pause       # Pause program
POST   /api/v1/programs/:id/archive     # Archive program

// Program scope
GET    /api/v1/programs/:id/scope       # Get program scope
PUT    /api/v1/programs/:id/scope       # Update scope
POST   /api/v1/programs/:id/scope/validate # Validate asset in scope

// Program access control
GET    /api/v1/programs/:id/access      # List access controls
POST   /api/v1/programs/:id/access      # Grant access
PUT    /api/v1/programs/:id/access/:accessId # Update access
DELETE /api/v1/programs/:id/access/:accessId # Revoke access

// Yemen-specific program settings
POST   /api/v1/programs/:id/yemen/settings # Update Yemen settings
GET    /api/v1/programs/yemen/active      # List Yemen-active programs
```

### **📝 Vulnerability Reports**
```typescript
// Reports
POST   /api/v1/reports                  # Submit report
GET    /api/v1/reports                  # List reports (with filters)
GET    /api/v1/reports/:id              # Get report
PUT    /api/v1/reports/:id              # Update report (limited)
DELETE /api/v1/reports/:id              # Delete report
GET    /api/v1/reports/:id/timeline     # Get report timeline

// Triage workflow
POST   /api/v1/reports/:id/triage       # Triage report
POST   /api/v1/reports/:id/assign       # Assign to team member
POST   /api/v1/reports/:id/status       # Update status
POST   /api/v1/reports/:id/severity     # Update severity
GET    /api/v1/reports/:id/activities   # Get report activities

// Comments
GET    /api/v1/reports/:id/comments     # List comments
POST   /api/v1/reports/:id/comments     # Add comment
PUT    /api/v1/reports/:id/comments/:commentId # Update comment
DELETE /api/v1/reports/:id/comments/:commentId # Delete comment

// Attachments
GET    /api/v1/reports/:id/attachments  # List attachments
POST   /api/v1/reports/:id/attachments  # Upload attachment
GET    /api/v1/reports/attachments/:attachmentId # Get attachment
DELETE /api/v1/reports/attachments/:attachmentId # Delete attachment

// Yemen NCA notifications
POST   /api/v1/reports/:id/nca/notify   # Notify NCA
GET    /api/v1/reports/:id/nca/status   # Get NCA notification status
POST   /api/v1/reports/:id/nca/followup # Follow up with NCA

// Duplicate management
POST   /api/v1/reports/:id/duplicate    # Mark as duplicate
GET    /api/v1/reports/:id/duplicates   # List duplicates
```

### **💰 Bounties & Payments**
```typescript
// Bounties
POST   /api/v1/reports/:id/bounty       # Create bounty
GET    /api/v1/reports/:id/bounty       # Get bounty
PUT    /api/v1/bounties/:id             # Update bounty
POST   /api/v1/bounties/:id/approve     # Approve bounty
POST   /api/v1/bounties/:id/reject      # Reject bounty
GET    /api/v1/bounties                 # List bounties
GET    /api/v1/bounties/:id/payments    # Get bounty payments

// Payments
POST   /api/v1/bounties/:id/payments    # Initiate payment
GET    /api/v1/payments                 # List payments
GET    /api/v1/payments/:id             # Get payment
POST   /api/v1/payments/:id/process     # Process payment
POST   /api/v1/payments/:id/complete    # Mark as completed
POST   /api/v1/payments/:id/cancel      # Cancel payment

// Payment details (encrypted)
POST   /api/v1/users/me/payment-details # Submit payment details
GET    /api/v1/users/me/payment-details # Get payment details
PUT    /api/v1/users/me/payment-details # Update payment details

// Yemen Central Bank approvals
POST   /api/v1/payments/:id/cb/approval # Submit for CB approval
GET    /api/v1/payments/:id/cb/status   # Get CB approval status
POST   /api/v1/payments/:id/cb/approve  # Approve (CB officer)
POST   /api/v1/payments/:id/cb/reject   # Reject (CB officer)
GET    /api/v1/payments/cb/pending      # List pending CB approvals

// Yemen tax compliance
POST   /api/v1/payments/:id/tax         # Submit tax information
GET    /api/v1/payments/:id/tax         # Get tax information
POST   /api/v1/payments/:id/tax/certificate # Generate tax certificate
```

### **📊 Compliance & Regulations**
```typescript
// Yemen NCA Compliance
GET    /api/v1/compliance/nca/status    # Get NCA compliance status
POST   /api/v1/compliance/nca/audit     # Submit NCA audit
GET    /api/v1/compliance/nca/audits    # List NCA audits
POST   /api/v1/compliance/nca/report    # Generate NCA report

// Yemen Central Bank Compliance
GET    /api/v1/compliance/cb/status     # Get CB compliance status
POST   /api/v1/compliance/cb/audit      # Submit CB audit
GET    /api/v1/compliance/cb/transactions # List CB-regulated transactions

// Yemen Legal Frameworks
GET    /api/v1/compliance/laws          # List Yemeni laws
GET    /api/v1/compliance/laws/:id      # Get law details
POST   /api/v1/compliance/laws/check    # Check compliance with law

// Data Retention & Privacy
GET    /api/v1/compliance/retention     # Get retention policies
POST   /api/v1/compliance/retention     # Create retention policy
POST   /api/v1/compliance/retention/execute # Execute retention policy
GET    /api/v1/compliance/retention/logs # Get retention logs

// Compliance Requests
GET    /api/v1/compliance/requests      # List compliance requests
POST   /api/v1/compliance/requests      # Submit compliance request
GET    /api/v1/compliance/requests/:id  # Get request details
PUT    /api/v1/compliance/requests/:id  # Update request
POST   /api/v1/compliance/requests/:id/complete # Complete request
```

### **🔒 Security Monitoring**
```typescript
// Security Events
GET    /api/v1/security/events          # List security events
GET    /api/v1/security/events/:id      # Get event details
POST   /api/v1/security/events          # Create security event
PUT    /api/v1/security/events/:id      # Update event status
GET    /api/v1/security/events/stats    # Get event statistics

// Anomaly Detection
GET    /api/v1/security/anomalies/rules # List anomaly rules
POST   /api/v1/security/anomalies/rules # Create anomaly rule
PUT    /api/v1/security/anomalies/rules/:id # Update rule
DELETE /api/v1/security/anomalies/rules/:id # Delete rule
GET    /api/v1/security/anomalies/triggers # List rule triggers

// Yemen Threat Intelligence
GET    /api/v1/security/yemen/threats   # List Yemen threats
POST   /api/v1/security/yemen/threats   # Add Yemen threat
GET    /api/v1/security/yemen/threats/:id # Get threat details
GET    /api/v1/security/yemen/threats/active # List active Yemen threats

// Security Dashboard
GET    /api/v1/security/dashboard       # Security dashboard data
GET    /api/v1/security/dashboard/yemen # Yemen-specific dashboard
```

### **📱 Notifications**
```typescript
// User Notifications
GET    /api/v1/notifications            # List notifications
GET    /api/v1/notifications/unread     # Count unread notifications
PUT    /api/v1/notifications/:id/read   # Mark as read
PUT    /api/v1/notifications/read-all   # Mark all as read
DELETE /api/v1/notifications/:id        # Delete notification

// Notification Settings
GET    /api/v1/notifications/settings   # Get notification settings
PUT    /api/v1/notifications/settings   # Update settings
POST   /api/v1/notifications/test       # Test notification

// Yemen SMS Gateway
POST   /api/v1/notifications/yemen/sms  # Send SMS (Yemen)
GET    /api/v1/notifications/yemen/sms/status # Get SMS status
POST   /api/v1/notifications/yemen/sms/verify # Verify Yemeni phone for SMS
```

### **📈 Analytics & Reporting**
```typescript
// Platform Analytics
GET    /api/v1/analytics/platform      # Platform-wide analytics
GET    /api/v1/analytics/platform/daily # Daily platform stats
GET    /api/v1/analytics/platform/monthly # Monthly platform stats

// Yemen-specific Analytics
GET    /api/v1/analytics/yemen         # Yemen-specific analytics
GET    /api/v1/analytics/yemen/governorates # Analytics by governorate
GET    /api/v1/analytics/yemen/institutions # Yemen institution analytics
GET    /api/v1/analytics/yemen/researchers # Yemeni researcher analytics

// Reporting
POST   /api/v1/analytics/reports/generate # Generate custom report
GET    /api/v1/analytics/reports/:id   # Get generated report
GET    /api/v1/analytics/reports       # List generated reports

// NCA Reporting
POST   /api/v1/analytics/nca/report    # Generate NCA compliance report
GET    /api/v1/analytics/nca/reports   # List NCA reports
```

### **🚨 Emergency Protocols**
```typescript
// Emergency Protocols
GET    /api/v1/emergency/protocols     # List emergency protocols
POST   /api/v1/emergency/protocols     # Create emergency protocol
PUT    /api/v1/emergency/protocols/:id # Update protocol
DELETE /api/v1/emergency/protocols/:id # Delete protocol

// Emergency Activation
POST   /api/v1/emergency/:protocolId/activate # Activate protocol
POST   /api/v1/emergency/:protocolId/deactivate # Deactivate protocol
GET    /api/v1/emergency/active        # Get active emergencies

// Emergency Access
POST   /api/v1/emergency/access        # Request emergency access
GET    /api/v1/emergency/access/logs   # Get emergency access logs
POST   /api/v1/emergency/access/:id/verify # Verify emergency access
```

### **⚙️ System Management**
```typescript
// System Configuration
GET    /api/v1/system/config           # Get system configuration
PUT    /api/v1/system/config/:key      # Update configuration
GET    /api/v1/system/config/yemen     # Get Yemen-specific config

// Backup Management
GET    /api/v1/system/backups          # List backups
POST   /api/v1/system/backups          # Create backup
GET    /api/v1/system/backups/:id      # Get backup details
POST   /api/v1/system/backups/:id/restore # Restore from backup
DELETE /api/v1/system/backups/:id      # Delete backup

// System Health
GET    /api/v1/health                  # Health check
GET    /api/v1/health/database         # Database health
GET    /api/v1/health/yemen-services   # Yemen service health
```

## **🔐 Security Implementation**

### **Middleware Chain**
```typescript
// app.module.ts middleware
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(
        RequestContextMiddleware,    // Request context
        RateLimitMiddleware,         // Rate limiting
        YemenComplianceMiddleware,   // Yemen compliance checks
        LoggerMiddleware,            // Request logging
        AuditMiddleware,             // Audit logging
        LanguageMiddleware,          // Language detection
      )
      .forRoutes('*');
  }
}
```

### **DTO Examples**
```typescript
// yemen-verification.dto.ts
export class YemenVerificationDto {
  @IsEnum(YemenGovernorate)
  governorate: YemenGovernorate;

  @IsString()
  @Matches(/^\d{1,10}$/) // Yemeni national ID pattern
  nationalId: string;

  @IsString()
  @Matches(/^\+967[0-9]{9}$/) // Yemeni phone format
  phoneNumber: string;

  @IsDateString()
  idExpiryDate: string;

  @IsEnum(['national_id', 'passport'])
  verificationType: string;
}

// create-report.dto.ts (with Yemen context)
export class CreateReportDto {
  @IsUUID()
  institutionId: string;

  @IsOptional()
  @IsUUID()
  programId?: string;

  @IsString()
  @MaxLength(500)
  title: string;

  @IsString()
  @MaxLength(500)
  @IsOptional()
  titleAr?: string; // Arabic title

  @IsEnum(AssetType)
  assetType: AssetType;

  @IsString()
  stepsToReproduce: string;

  @IsOptional()
  @IsString()
  stepsToReproduceAr?: string; // Arabic steps

  @IsEnum(YemenClassificationLevel)
  @IsOptional()
  classification?: YemenClassificationLevel = 'confidential';

  // Yemen-specific fields
  @IsBoolean()
  @IsOptional()
  requiresNcaNotification?: boolean = false;
}
```

### **Service Layer Examples**
```typescript
// yemen-compliance.service.ts
@Injectable()
export class YemenComplianceService {
  constructor(
    private readonly ncaClient: NcaClient,
    private readonly cbClient: CentralBankClient,
    private readonly auditService: AuditService,
  ) {}

  async notifyNcaForCriticalReport(reportId: string): Promise<NcaNotification> {
    const report = await this.reportsService.findById(reportId);
    
    // Check if NCA notification is required
    if (report.customSeverity === 'critical' && 
        report.institution.institutionType === 'government_ministry') {
      
      const notification = await this.ncaClient.notifyCriticalVulnerability({
        reportId: report.reportId,
        institution: report.institution.name,
        severity: report.customSeverity,
        description: report.impactDescriptionAr || report.impactDescription,
      });

      await this.auditService.log({
        action: 'nca_notification_sent',
        entityType: 'vulnerability_report',
        entityId: report.id,
        details: { notificationId: notification.id },
      });

      return notification;
    }
  }

  async processYemeniPayment(paymentId: string): Promise<Payment> {
    const payment = await this.paymentsService.findById(paymentId);
    
    // Yemen Central Bank approval required for large amounts
    if (payment.amount > 5000 && payment.currency === 'USD') {
      const cbApproval = await this.cbClient.requestApproval({
        paymentId: payment.id,
        amount: payment.amount,
        currency: payment.currency,
        beneficiary: payment.hacker.fullNameAr || payment.hacker.fullName,
        purpose: 'bug_bounty_payment',
      });

      payment.cbApprovalId = cbApproval.id;
      await this.paymentsService.update(payment.id, payment);
    }

    // Yemen tax calculation
    const taxAmount = this.calculateYemeniTax(payment.amount);
    if (taxAmount > 0) {
      await this.generateTaxCertificate(payment, taxAmount);
    }

    return payment;
  }
}
```

## **🔄 Queue Processing (Bull)**

```typescript
// queue.module.ts
@Module({
  imports: [
    BullModule.registerQueue(
      { name: 'yemen-nca-notifications' },
      { name: 'cb-payment-approvals' },
      { name: 'yemen-sms-notifications' },
      { name: 'report-processing' },
      { name: 'compliance-checks' },
    ),
  ],
  providers: [
    NcaNotificationProcessor,
    CbApprovalProcessor,
    YemenSmsProcessor,
    ReportProcessor,
    ComplianceProcessor,
  ],
})
export class QueueModule {}

// yemen-sms.processor.ts
@Processor('yemen-sms-notifications')
export class YemenSmsProcessor {
  constructor(
    private readonly yemenTelecomService: YemenTelecomService,
    private readonly logger: Logger,
  ) {}

  @Process('send-sms')
  async handleSendSms(job: Job<YemenSmsJob>) {
    const { phoneNumber, message, messageAr } = job.data;
    
    try {
      // Send Arabic SMS to Yemeni numbers
      const result = await this.yemenTelecomService.sendSms({
        to: phoneNumber,
        message: messageAr || message,
        language: messageAr ? 'ar' : 'en',
      });

      this.logger.log(`SMS sent to ${phoneNumber}: ${result.messageId}`);
      
      return result;
    } catch (error) {
      this.logger.error(`Failed to send SMS to ${phoneNumber}: ${error.message}`);
      throw error;
    }
  }
}
```

## **🔐 Yemen Security Guards**

```typescript
// yemen-verified.guard.ts
@Injectable()
export class YemenVerifiedGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly yemenVerificationService: YemenVerificationService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requireYemenVerification = this.reflector.get<boolean>(
      'requireYemenVerification',
      context.getHandler(),
    );

    if (!requireYemenVerification) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const userId = request.user?.id;

    if (!userId) {
      throw new UnauthorizedException('User not authenticated');
    }

    const isVerified = await this.yemenVerificationService.isUserVerified(userId);
    
    if (!isVerified) {
      throw new ForbiddenException('Yemeni verification required');
    }

    return true;
  }
}

// Usage in controller
@Controller('reports')
@UseGuards(YemenVerifiedGuard)
export class ReportsController {
  @Post()
  @RequireYemenVerification() // Custom decorator
  async createReport(@Body() dto: CreateReportDto) {
    // Only Yemen-verified users can submit reports
  }
}
```

## **📊 Yemen Analytics Service**

```typescript
// yemen-analytics.service.ts
@Injectable()
export class YemenAnalyticsService {
  constructor(
    @InjectRepository(VulnerabilityReport)
    private readonly reportsRepository: Repository<VulnerabilityReport>,
    @InjectRepository(Institution)
    private readonly institutionsRepository: Repository<Institution>,
  ) {}

  async getGovernorateStats(): Promise<GovernorateStats[]> {
    return this.reportsRepository
      .createQueryBuilder('report')
      .select('institution.governorate', 'governorate')
      .addSelect('COUNT(report.id)', 'reportCount')
      .addSelect('SUM(CASE WHEN bounty.status = 'paid' THEN bounty.totalAmount ELSE 0 END)', 'totalBounties')
      .innerJoin('report.institution', 'institution')
      .leftJoin('report.bounty', 'bounty')
      .where('institution.country_code = :country', { country: 'YE' })
      .groupBy('institution.governorate')
      .orderBy('reportCount', 'DESC')
      .getRawMany();
  }

  async getNcaComplianceReport(): Promise<NcaComplianceReport> {
    const institutions = await this.institutionsRepository
      .createQueryBuilder('institution')
      .leftJoinAndSelect('institution.ncaCompliance', 'nca')
      .where('institution.nca_registered = :registered', { registered: true })
      .andWhere('institution.country_code = :country', { country: 'YE' })
      .getMany();

    return {
      totalInstitutions: institutions.length,
      compliantInstitutions: institutions.filter(i => i.ncaCompliance?.status === 'nca_approved').length,
      pendingAudits: institutions.filter(i => i.ncaCompliance?.next_compliance_audit_date <= new Date()).length,
      byGovernorate: this.groupByGovernorate(institutions),
      bySector: this.groupBySector(institutions),
    };
  }
}
```

## **🚀 Deployment Configuration**

```yaml
# docker-compose.yml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgres://user:pass@db:5432/yemen_bug_bounty
      - REDIS_URL=redis://redis:6379
      - YEMEN_NCA_API_URL=${YEMEN_NCA_API_URL}
      - YEMEN_CB_API_URL=${YEMEN_CB_API_URL}
      - YEMEN_SMS_API_KEY=${YEMEN_SMS_API_KEY}
    depends_on:
      - db
      - redis

  db:
    image: postgres:15-alpine
    environment:
      - POSTGRES_DB=yemen_bug_bounty
      - POSTGRES_USER=yemen_admin
      - POSTGRES_PASSWORD=${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./database/migrations:/docker-entrypoint-initdb.d

  redis:
    image: redis:7-alpine
    command: redis-server --requirepass ${REDIS_PASSWORD}

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf
      - ./ssl/cert.pem:/etc/ssl/cert.pem
      - ./ssl/key.pem:/etc/ssl/key.pem

volumes:
  postgres_data:
```

## **📋 Implementation Phases**

### **Phase 1: Core Infrastructure (Weeks 1-2)**
1. Set up NestJS project with TypeORM
2. Implement database schema and migrations
3. Create shared modules (database, cache, queue)
4. Implement basic authentication
5. Set up Yemen constants and enums

### **Phase 2: User Management (Weeks 3-4)**
1. User registration and authentication
2. Yemen ID verification system
3. MFA implementation
4. Session management
5. Role-based access control

### **Phase 3: Institution & Programs (Weeks 5-6)**
1. Institution CRUD operations
2. Yemen NCA compliance tracking
3. Bounty program management
4. Program access control
5. Arabic content support

### **Phase 4: Vulnerability Reports (Weeks 7-8)**
1. Report submission and management
2. Triage workflow
3. Comments and attachments
4. Yemen NCA notification system
5. Report classification

### **Phase 5: Bounties & Payments (Weeks 9-10)**
1. Bounty management
2. Yemen Central Bank integration
3. Payment processing
4. Tax compliance
5. Encrypted payment details

### **Phase 6: Compliance & Security (Weeks 11-12)**
1. Yemen legal framework integration
2. Compliance reporting
3. Security monitoring
4. Anomaly detection
5. Audit logging

### **Phase 7: Analytics & Reporting (Week 13)**
1. Yemen-specific analytics
2. NCA compliance reports
3. Platform statistics
4. Dashboard development

### **Phase 8: Emergency & Production (Week 14)**
1. Emergency protocols
2. Backup and recovery
3. Production deployment
4. Monitoring and alerts

## **🎯 Key Yemen-Specific Features**

1. **Arabic Language Support**: Full bilingual API with RTL support
2. **Yemeni Governorates**: Complete enumeration and filtering
3. **NCA Compliance**: Automated notifications and reporting
4. **Central Bank Integration**: Payment approval workflows
5. **Yemeni SMS Gateway**: Arabic SMS notifications
6. **Yemeni Legal Framework**: Integrated compliance checks
7. **Emergency Protocols**: Yemen context-specific procedures
8. **Yemeni Tax Compliance**: Automated tax calculations
9. **Yemeni Threat Intelligence**: Local threat monitoring
10. **Yemeni Data Sovereignty**: Data retention and storage compliance

## **🔧 Development Setup**

```bash
# Clone and setup
git clone https://github.com/yemen-gov/bug-bounty-platform.git
cd bug-bounty-platform

# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Edit .env with Yemen-specific configuration

# Run database migrations
npm run migration:run

# Seed Yemen data
npm run seed:yemen

# Start development
npm run start:dev

# Run Yemen compliance tests
npm run test:yemen-compliance
```

This architecture provides a **complete, secure, and Yemen-compliant** backend solution ready for production deployment.