// import {
//   Entity,
//   Column,
//   PrimaryColumn,
//   OneToOne,
//   JoinColumn,
//   OneToMany,
// } from 'typeorm';
// import { BaseEntityExtended } from './base.entity';

// @Entity({ name: 'yemeni_banks' })
// export class YemeniBank extends BaseEntityExtended {
//   @PrimaryColumn({ length: 10 })
//   bankCode: string;

//   @Column({ length: 100 })
//   name: string;

//   @Column({ length: 100 })
//   nameArabic: string;

//   @Column({ length: 11, nullable: true })
//   swiftCode: string;

//   @Column({ default: true })
//   centralBankLicensed: boolean;

//   @Column({ type: 'date', nullable: true })
//   licenseExpiry: Date;

//   @Column({ default: false })
//   supportsInternationalTransfers: boolean;

//   @Column({ default: false })
//   hasMobileWallet: boolean;

//   @Column({ length: 50, nullable: true })
//   mobileWalletName: string;

//   @Column({ length: 50, nullable: true })
//   headquartersCity: string;

//   @Column({ length: 500, nullable: true })
//   website: string;

//   @Column({ length: 20, nullable: true })
//   customerService: string;

//   @Column({ default: true })
//   amlCompliant: boolean;

//   @Column({ default: true })
//   kycRequired: boolean;

//   @Column({ default: true })
//   isActive: boolean;
// }
