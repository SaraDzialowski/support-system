import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { SearchCriteriaDto } from '../../support-requests/dto/search-criteria.dto';

export class CreateSavedQueryDto {
  @ApiProperty()
  @IsString()
  @MaxLength(200)
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ type: SearchCriteriaDto })
  @ValidateNested()
  @Type(() => SearchCriteriaDto)
  filterCriteria: SearchCriteriaDto;

  @ApiPropertyOptional({
    description: 'The free-text question this query was parsed from, if any.',
  })
  @IsOptional()
  @IsString()
  sourceNlText?: string;
}
