import { Injectable } from '@nestjs/common';
import { LookupItemDto } from './dto/lookup-item.dto';
import { LookupsRepository } from './lookups.repository';

interface LookupRow {
  id: string;
  code: string;
  name: string;
}

function toLookupItemDto(row: LookupRow): LookupItemDto {
  return { id: row.id, code: row.code, name: row.name };
}

/**
 * Read-only access to every data-driven lookup table. Adding a new lookup
 * table (e.g. a "funding source" list for a new ministry) means adding one
 * method to LookupsRepository + one method here + one controller route —
 * never touching the search/filter logic that consumes lookup ids.
 */
@Injectable()
export class LookupsService {
  constructor(private readonly lookupsRepository: LookupsRepository) {}

  async getDistricts(): Promise<LookupItemDto[]> {
    const rows = await this.lookupsRepository.findAllDistricts();
    return rows.map(toLookupItemDto);
  }

  async getOrganizationTypes(): Promise<LookupItemDto[]> {
    const rows = await this.lookupsRepository.findAllOrganizationTypes();
    return rows.map(toLookupItemDto);
  }

  async getRequestStatuses(): Promise<LookupItemDto[]> {
    const rows = await this.lookupsRepository.findAllRequestStatuses();
    return rows.map(toLookupItemDto);
  }

  async getSupportDomains(
    governmentOfficeId: string,
  ): Promise<LookupItemDto[]> {
    const rows =
      await this.lookupsRepository.findSupportDomainsByOffice(
        governmentOfficeId,
      );
    return rows.map(toLookupItemDto);
  }
}
