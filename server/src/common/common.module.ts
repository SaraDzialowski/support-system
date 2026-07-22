import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ApplicationUser, GovernmentOffice } from '../database/entities';
import { DemoUserContextService } from './context/demo-user-context.service';
import { OfficeContextService } from './context/office-context.service';
import { CurrentUserMiddleware } from './middleware/current-user.middleware';

/** Cross-cutting building blocks shared by every feature module. */
@Module({
  imports: [TypeOrmModule.forFeature([GovernmentOffice, ApplicationUser])],
  providers: [
    OfficeContextService,
    DemoUserContextService,
    CurrentUserMiddleware,
  ],
  exports: [
    OfficeContextService,
    DemoUserContextService,
    CurrentUserMiddleware,
  ],
})
export class CommonModule {}
