// import { Entity, Column, OneToOne, JoinColumn, OneToMany } from 'typeorm';
// import { BaseEntityExtended } from './base.entity';
// @Entity({ name: 'yemeni_universities' })
// export class YemeniUniversity extends BaseEntityExtended {
//   @Column({ length: 200 })
//   name: string;

//   @Column({ length: 200 })
//   nameArabic: string;

//   @Column({ length: 50 })
//   governorate: string;

//   @Column({ length: 50 })
//   city: string;

//   @Column({ length: 30, default: 'PUBLIC' })
//   universityType: string;

//   @Column({ length: 20, default: 'ACCREDITED' })
//   accreditationStatus: string;

//   @Column({ default: false })
//   hasSecurityDepartment: boolean;

//   @Column({ default: false })
//   hasBugBountyProgram: boolean;

//   @Column({ length: 255, nullable: true })
//   securityContactEmail: string;

//   @Column({ length: 100, nullable: true })
//   officialEmailDomain: string;

//   @Column({ length: 500, nullable: true })
//   website: string;

//   @Column({ length: 20, nullable: true })
//   phone: string;

//   @Column({ default: true })
//   isActive: boolean;
// }
