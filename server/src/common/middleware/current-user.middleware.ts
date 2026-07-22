import { Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
import { UserRole } from '../../database/entities';
import { DemoUserContextService } from '../context/demo-user-context.service';
import { OfficeContextService } from '../context/office-context.service';

/**
 * Fabricates the acting user from an `x-user-role` header, since this POC
 * has no real login. Lets the demo/reviewer switch roles (e.g. to see an
 * accountant's perspective) without building auth. Resolves to a real seeded
 * ApplicationUser row (see DemoUserContextService) so foreign keys that
 * reference the acting user (e.g. SavedQuery.createdByUserId) stay valid.
 * Real deployment swaps this one file for SSO/IdP token verification.
 */
@Injectable()
export class CurrentUserMiddleware implements NestMiddleware {
  constructor(
    private readonly officeContext: OfficeContextService,
    private readonly demoUserContext: DemoUserContextService,
  ) {}

  use(req: Request, _res: Response, next: NextFunction): void {
    const roleHeader = req.header('x-user-role');
    const role = (Object.values(UserRole) as string[]).includes(
      roleHeader ?? '',
    )
      ? (roleHeader as UserRole)
      : UserRole.MinistryEmployee;
    const demoUser = this.demoUserContext.getUserForRole(role);

    req.currentUser = {
      id: demoUser?.id ?? 'demo-user',
      fullName: demoUser?.fullName ?? 'עובד/ת משרד (הדגמה)',
      role,
      governmentOfficeId: this.officeContext.getOfficeId(),
    };
    next();
  }
}
