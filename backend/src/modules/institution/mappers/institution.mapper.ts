// // src/modules/institution/mappers/institution.mapper.ts
// import { Injectable } from '@nestjs/common';
// import { BaseMapper } from '../../../common/mappers/base.mapper';
// import {
//   Institution,
//   InstitutionMemberEntity,
// } from '../../../database/entities';
// import {
//   InstitutionProfile,
//   InstitutionDetail,
//   InstitutionMember as InstitutionMemberDto,
// } from '../../../common/interfaces/responses';

// @Injectable()
// export class InstitutionMapper extends BaseMapper<
//   Institution,
//   InstitutionProfile
// > {
//   async toDto(institution: Institution): Promise<InstitutionProfile> {
//     return {
//       id: institution.id,
//       name: institution.name,
//       nameArabic: institution.nameArabic,
//       description: institution.description,
//       descriptionArabic: institution.descriptionArabic,
//       // logoUrl: institution.logoUrl ,
//       websiteUrl: institution.websiteUrl,
//       institutionType: institution.institutionType,
//       countryCode: institution.countryCode,
//       governorate: institution.governorate,
//       city: institution.city,
//       verificationStatus: institution.verificationStatus,
//       hasBountyProgram: institution.hasBountyProgram,
//       totalPrograms: institution.totalPrograms,
//       totalReports: institution.totalReports,
//       totalBountiesPaid: institution.totalBountiesPaid,
//       createdAt: institution.createdAt.toISOString(),
//     };
//   }

//   async toDetail(
//     institution: Institution,
//     members: InstitutionMemberDto[],
//     additionalData?: any,
//   ): Promise<InstitutionDetail> {
//     const profile = await this.toDto(institution);

//     return {
//       ...profile,
//       // legalName: institution.legalName,
//       // legalNameArabic: institution.legalNameArabic,
//       // securityEmail: institution.securityEmail,
//       // contactEmail: institution.contactEmail,
//       // address: institution.address,
//       // addressArabic: institution.addressArabic,
//       // sector: institution.sector,
//       // subSector: institution.subSector,
//       // yemeniRegistrationNumber: institution.yemeniRegistrationNumber,
//       yemeniTaxNumber: institution.yemeniTaxNumber,
//       securityMaturityLevel: institution.securityMaturityLevel,
//       complianceFrameworks: institution.complianceFrameworks,
//       securityCertifications: institution.securityCertifications,
//       acceptedPaymentMethods: institution.acceptedPaymentMethods,
//       paymentTermsDays: institution.paymentTermsDays,
//       autoPaymentEnabled: institution.autoPaymentEnabled,
//       yemeniBankCode: institution.yemeniBankCode,
//       yemeniBankAccountLast4: institution.yemeniBankAccountHash?.slice(-4),
//       status: institution.status,
//       members,
//       programs: additionalData?.programs,
//       stats: additionalData?.stats,
//     };
//   }

//   // async toListItem(institution: Institution): Promise<InstitutionListItem> {
//   //   return {
//   //     id: institution.id,
//   //     name: institution.name,
//   //     nameArabic: institution.nameArabic,
//   //     logoUrl: institution.logoUrl,
//   //     institutionType: institution.institutionType,
//   //     countryCode: institution.countryCode,
//   //     governorate: institution.governorate,
//   //     city: institution.city,
//   //     verificationStatus: institution.verificationStatus,
//   //     hasBountyProgram: institution.hasBountyProgram,
//   //     totalPrograms: institution.totalPrograms,
//   //     totalReports: institution.totalReports,
//   //     totalBountiesPaid: institution.totalBountiesPaid,
//   //     createdAt: institution.createdAt.toISOString(),
//   //   };
//   // }

//   async toMemberDto(
//     member: InstitutionMemberEntity,
//   ): Promise<InstitutionMemberDto> {
//     return {
//       userId: member.userId,
//       username: member.user?.username,
//       email: member.user?.email,
//       profileImageUrl: member.user?.profileImageUrl ?? undefined,
//       membershipType: member.membershipType,
//       title: member.title,
//       department: member.department,
//       canManagePrograms: member.canManagePrograms,
//       canManageMembers: member.canManageMembers,
//       canViewReports: member.canViewReports,
//       canTriageReports: member.canTriageReports,
//       canPayBounties: member.canPayBounties,
//       canManageSettings: member.canManageSettings,
//       membershipStatus: member.membershipStatus,
//       joinedAt: member.joinedAt.toISOString(),
//     };
//   }
// }
