import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ApplicationUser, UserRole } from '../../database/entities';

/**
 * Resolves the fabricated demo identity (see CurrentUserMiddleware) to a real
 * seeded ApplicationUser row, keyed by role. This matters beyond cosmetics:
 * SavedQuery.createdByUserId is a real foreign key to application_users, so
 * the acting user must be a row that actually exists in the DB, not just an
 * arbitrary string.
 */
@Injectable()
export class DemoUserContextService implements OnModuleInit {
  private usersByRole = new Map<UserRole, ApplicationUser>();

  constructor(
    @InjectRepository(ApplicationUser)
    private readonly userRepository: Repository<ApplicationUser>,
  ) {}

  async onModuleInit(): Promise<void> {
    const users = await this.userRepository.find();
    for (const user of users) {
      this.usersByRole.set(user.role, user);
    }
  }

  getUserForRole(role: UserRole): ApplicationUser | undefined {
    return this.usersByRole.get(role) ?? [...this.usersByRole.values()][0];
  }
}
