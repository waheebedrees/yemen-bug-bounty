// import { Module } from '@nestjs/common';
// import { TypeOrmModule } from '@nestjs/typeorm';
// import { User } from '../user/user.entity';
// import { AcademicVerification } from './academic-verification.entity';
// import { BankingVerification } from './banking-verification.entity';
// import { NationalIdVerification } from './national-id-verification.entity';
// import { YemeniHoliday } from './yemeni-holiday.entity';
// import { YemeniBank } from './yemeni-bank.entity';
// import { YemeniUniversity } from './yemeni-university.entity';
// import { ComplianceRecord } from './compliance-record.entity';
// import { YemeniComplianceService } from './yemeni-compliance.service';
// import { YemeniComplianceController } from './yemeni-compliance.controller';
// import { FileModule } from '../file/file.module';
// import { JobModule } from '../job/job.module';
// import { AuditModule } from '../audit/audit.module';
// import { SanctionsModule } from '../sanctions/sanctions.module';

// @Module({
//   imports: [
//     TypeOrmModule.forFeature([
//       User,
//       AcademicVerification,
//       BankingVerification,
//       NationalIdVerification,
//       YemeniHoliday,
//       YemeniBank,
//       YemeniUniversity,
//       ComplianceRecord,
//     ]),
//     FileModule,
//     JobModule,
//     AuditModule,
//     SanctionsModule,
//   ],
//   controllers: [YemeniComplianceController],
//   providers: [YemeniComplianceService],
//   exports: [YemeniComplianceService],
// })
// export class YemeniComplianceModule {}