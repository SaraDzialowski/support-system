import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { CurrentUser as CurrentUserType } from '../common/types/current-user';
import { SearchCriteriaDto } from './dto/search-criteria.dto';
import { SearchResultDto } from './dto/search-result.dto';
import { SupportRequestsService } from './support-requests.service';

@ApiTags('support-requests')
@Controller('support-requests')
export class SupportRequestsController {
  constructor(
    private readonly supportRequestsService: SupportRequestsService,
  ) {}

  @Post('search')
  @ApiOkResponse({ type: SearchResultDto })
  search(
    @CurrentUser() user: CurrentUserType,
    @Body() criteria: SearchCriteriaDto,
  ): Promise<SearchResultDto> {
    return this.supportRequestsService.search(
      user.governmentOfficeId,
      user.id,
      criteria,
    );
  }

  /** Live preview of the Hebrew question as filters change, before the user commits to running the search — mirrors the NL-query interpretation preview. */
  @Post('preview-question')
  @ApiOkResponse({ schema: { properties: { question: { type: 'string' } } } })
  async previewQuestion(
    @CurrentUser() user: CurrentUserType,
    @Body() criteria: SearchCriteriaDto,
  ): Promise<{ question: string }> {
    const question = await this.supportRequestsService.buildQuestion(
      user.governmentOfficeId,
      criteria,
    );
    return { question };
  }

  @Get('year-range')
  @ApiOkResponse({
    schema: {
      properties: { min: { type: 'number' }, max: { type: 'number' } },
    },
  })
  yearRange(
    @CurrentUser() user: CurrentUserType,
  ): Promise<{ min: number | null; max: number | null }> {
    return this.supportRequestsService.getYearRange(user.governmentOfficeId);
  }
}
