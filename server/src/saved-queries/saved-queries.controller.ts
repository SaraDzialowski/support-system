import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { CurrentUser as CurrentUserType } from '../common/types/current-user';
import { SearchResultDto } from '../support-requests/dto/search-result.dto';
import { CreateSavedQueryDto } from './dto/create-saved-query.dto';
import { SavedQueryDto } from './dto/saved-query.dto';
import { UpdateSavedQueryDto } from './dto/update-saved-query.dto';
import { SavedQueriesService } from './saved-queries.service';

@ApiTags('saved-queries')
@Controller('saved-queries')
export class SavedQueriesController {
  constructor(private readonly savedQueriesService: SavedQueriesService) {}

  @Get()
  @ApiOkResponse({ type: SavedQueryDto, isArray: true })
  list(@CurrentUser() user: CurrentUserType): Promise<SavedQueryDto[]> {
    return this.savedQueriesService.list(user.governmentOfficeId);
  }

  @Post()
  @ApiOkResponse({ type: SavedQueryDto })
  create(
    @CurrentUser() user: CurrentUserType,
    @Body() dto: CreateSavedQueryDto,
  ): Promise<SavedQueryDto> {
    return this.savedQueriesService.create(
      user.governmentOfficeId,
      user.id,
      dto,
    );
  }

  @Patch(':id')
  @ApiOkResponse({ type: SavedQueryDto })
  update(
    @CurrentUser() user: CurrentUserType,
    @Param('id') id: string,
    @Body() dto: UpdateSavedQueryDto,
  ): Promise<SavedQueryDto> {
    return this.savedQueriesService.update(
      user.governmentOfficeId,
      user.id,
      id,
      dto,
    );
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(
    @CurrentUser() user: CurrentUserType,
    @Param('id') id: string,
  ): Promise<void> {
    return this.savedQueriesService.remove(
      user.governmentOfficeId,
      user.id,
      id,
    );
  }

  @Post(':id/run')
  @ApiOkResponse({ type: SearchResultDto })
  run(
    @CurrentUser() user: CurrentUserType,
    @Param('id') id: string,
  ): Promise<SearchResultDto> {
    return this.savedQueriesService.run(user.governmentOfficeId, user.id, id);
  }
}
