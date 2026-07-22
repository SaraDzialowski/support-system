import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { CurrentUser as CurrentUserType } from '../common/types/current-user';
import { LookupItemDto } from './dto/lookup-item.dto';
import { LookupsService } from './lookups.service';

/** Filter-option data for the client's search form — districts, domains, org types, statuses. */
@ApiTags('lookups')
@Controller('lookups')
export class LookupsController {
  constructor(private readonly lookupsService: LookupsService) {}

  @Get('districts')
  @ApiOkResponse({ type: LookupItemDto, isArray: true })
  getDistricts(): Promise<LookupItemDto[]> {
    return this.lookupsService.getDistricts();
  }

  @Get('organization-types')
  @ApiOkResponse({ type: LookupItemDto, isArray: true })
  getOrganizationTypes(): Promise<LookupItemDto[]> {
    return this.lookupsService.getOrganizationTypes();
  }

  @Get('request-statuses')
  @ApiOkResponse({ type: LookupItemDto, isArray: true })
  getRequestStatuses(): Promise<LookupItemDto[]> {
    return this.lookupsService.getRequestStatuses();
  }

  @Get('support-domains')
  @ApiOkResponse({ type: LookupItemDto, isArray: true })
  getSupportDomains(
    @CurrentUser() user: CurrentUserType,
  ): Promise<LookupItemDto[]> {
    return this.lookupsService.getSupportDomains(user.governmentOfficeId);
  }
}
