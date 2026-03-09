// import { Entity, Column, Unique } from 'typeorm';
// import { BaseEntityExtended } from './base.entity';
// @Entity({ name: 'yemeni_holidays' })
// @Unique(['holidayDate', 'holidayName'])
// export class YemeniHoliday extends BaseEntityExtended {
//   @Column({ length: 100 })
//   holidayName: string;

//   @Column({ length: 100 })
//   holidayNameArabic: string;

//   @Column({ type: 'date' })
//   holidayDate: Date;

//   @Column({ length: 20, nullable: true })
//   hijriDate: string;

//   @Column()
//   gregorianYear: number;

//   @Column({ length: 30 })
//   holidayType: string;

//   @Column({ length: 50, nullable: true })
//   holidaySubtype: string;

//   @Column({ default: 1 })
//   durationDays: number;

//   @Column({ default: true })
//   isRecurring: boolean;

//   @Column({ default: true })
//   affectsBanking: boolean;

//   @Column({ default: true })
//   affectsGovernment: boolean;

//   @Column({ default: true })
//   affectsBusiness: boolean;

//   @Column('simple-array', { nullable: true })
//   governorates: string[];

//   @Column('simple-array', { nullable: true })
//   cities: string[];

//   @Column({ default: 2 })
//   expectedDelayDays: number;

//   @Column('simple-array', { nullable: true })
//   alternativeWorkingDays: string[];
// }
