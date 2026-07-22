import { Body, Controller, Post } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { CurrentUser as CurrentUserType } from '../common/types/current-user';
import { NlQueryParseDto } from './dto/nl-query-parse.dto';
import { NlQueryResultDto } from './dto/nl-query-result.dto';
import { NlQueryService } from './nl-query.service';

@ApiTags('nl-query')
@Controller('nl-query')
export class NlQueryController {
  constructor(private readonly nlQueryService: NlQueryService) {}

  /** Parses free text into structured criteria + a preview question. Running it is a separate, explicit step (POST /support-requests/search with the returned criteria) so the user always confirms the interpretation first. */
  @Post('parse')
  @ApiOkResponse({ type: NlQueryResultDto })
  parse(
    @CurrentUser() user: CurrentUserType,
    @Body() dto: NlQueryParseDto,
  ): Promise<NlQueryResultDto> {
    return this.nlQueryService.parse(
      user.governmentOfficeId,
      user.id,
      dto.text,
    );
  }
}
