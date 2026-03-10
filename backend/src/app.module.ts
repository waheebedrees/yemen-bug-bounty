import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './database/database.module';
import { databaseConfig } from './database/config/database.config';
import { AuthModule } from './auth/auth.module';
import { RequestLoggerMiddleware } from './common/request-logger/request-logger.middleware';
import { APP_GUARD, APP_FILTER, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { AuthGuard } from './common/guards/auth.guard';
import { SessionMiddleware } from './common/middleware/session.middleware';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { CsrfGuard } from './common/guards/csrf.guard';
import { RbacModule } from './modules/rbac';
import { AuditModule } from './shared/audit/audit.module';
import { JobModule } from './shared/job/job.module';
import { NotificationModule } from './shared/notification/notification.module';
import { FileModule } from './shared/file/file.module';
import { SystemModule } from './shared/system/system.module';
import { VerificationModule } from './modules/verification/verification.module';
import { InstitutionModule } from './modules/institution/institution.module';
import { ProgramModule } from './modules/program/program.module';
import { ReportModule } from './modules/report/report.module';
import { BountyModule } from './modules/bounty/bounty.module';
import { PaymentModule } from './modules/payment/payment.module';
import { AuthorizationModule } from './modules/authorization/authorization.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [databaseConfig],
      expandVariables: true,
      envFilePath: ['.env'],
    }),
    AuthModule,
    DatabaseModule,
    RbacModule,
    AuditModule,
    JobModule,
    NotificationModule,
    FileModule,
    SystemModule,
    VerificationModule,
    InstitutionModule,
    ProgramModule,
    ReportModule,
    BountyModule,
    PaymentModule,
    AuthorizationModule,
  ],

  providers: [
    {
      provide: APP_GUARD,
      useClass: AuthGuard,
    },

    {
      provide: APP_GUARD,
      useClass: CsrfGuard,
    },
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformInterceptor,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestLoggerMiddleware, SessionMiddleware).forRoutes('*');
  }
}
