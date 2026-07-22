import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { CreateSavedQueryDto } from './create-saved-query.dto';

export class UpdateSavedQueryDto extends PartialType(CreateSavedQueryDto) {
  @ApiPropertyOptional()
  declare name?: string;
}
