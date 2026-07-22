import {
  Injectable,
  InternalServerErrorException,
  OnModuleInit,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GovernmentOffice } from '../../database/entities';

/**
 * Caches the acting government office for this deployment. The data model
 * already supports many offices (GovernmentOffice is the tenant root — see
 * that entity's doc comment), but this POC deployment serves exactly one,
 * so we resolve it once at startup instead of threading office selection
 * through every request.
 */
@Injectable()
export class OfficeContextService implements OnModuleInit {
  private officeId: string | null = null;

  constructor(
    @InjectRepository(GovernmentOffice)
    private readonly officeRepository: Repository<GovernmentOffice>,
  ) {}

  async onModuleInit(): Promise<void> {
    const office = await this.officeRepository.findOne({
      where: { isActive: true },
      order: { createdAt: 'ASC' },
    });
    this.officeId = office?.id ?? null;
  }

  getOfficeId(): string {
    if (!this.officeId) {
      throw new InternalServerErrorException(
        'לא נמצא משרד ממשלתי פעיל במערכת. יש להריץ את סקריפט ה-seed.',
      );
    }
    return this.officeId;
  }
}
