import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuditModule } from './audit/audit.module';
import { CommonModule } from './common/common.module';
import { CurrentUserMiddleware } from './common/middleware/current-user.middleware';
import configuration from './config/configuration';
import { DatabaseModule } from './database/database.module';
import { LookupsModule } from './lookups/lookups.module';
import { NlQueryModule } from './nl-query/nl-query.module';
import { SavedQueriesModule } from './saved-queries/saved-queries.module';
import { SupportRequestsModule } from './support-requests/support-requests.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [configuration] }),
    DatabaseModule,
    CommonModule,
    AuditModule,
    LookupsModule,
    SupportRequestsModule,
    SavedQueriesModule,
    NlQueryModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(CurrentUserMiddleware).forRoutes('*');
  }
}
