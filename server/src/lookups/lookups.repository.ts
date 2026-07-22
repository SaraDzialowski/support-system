import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  District,
  OrganizationType,
  RequestStatus,
  SupportDomain,
} from '../database/entities';

/**
 * Repository Pattern layer for every data-driven lookup table. LookupsService
 * never imports TypeORM directly — this class is the only place that does.
 */
@Injectable()
export class LookupsRepository {
  constructor(
    @InjectRepository(District)
    private readonly districtRepository: Repository<District>,
    @InjectRepository(OrganizationType)
    private readonly organizationTypeRepository: Repository<OrganizationType>,
    @InjectRepository(RequestStatus)
    private readonly requestStatusRepository: Repository<RequestStatus>,
    @InjectRepository(SupportDomain)
    private readonly supportDomainRepository: Repository<SupportDomain>,
  ) {}

  findAllDistricts(): Promise<District[]> {
    return this.districtRepository.find({ order: { sortOrder: 'ASC' } });
  }

  findAllOrganizationTypes(): Promise<OrganizationType[]> {
    return this.organizationTypeRepository.find({
      order: { sortOrder: 'ASC' },
    });
  }

  findAllRequestStatuses(): Promise<RequestStatus[]> {
    return this.requestStatusRepository.find({ order: { sortOrder: 'ASC' } });
  }

  findSupportDomainsByOffice(
    governmentOfficeId: string,
  ): Promise<SupportDomain[]> {
    return this.supportDomainRepository.find({
      where: { governmentOfficeId, isActive: true },
      order: { sortOrder: 'ASC' },
    });
  }
}
