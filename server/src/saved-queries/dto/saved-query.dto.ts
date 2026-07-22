import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { SearchCriteriaDto } from '../../support-requests/dto/search-criteria.dto';

export class SavedQueryDto {
  @ApiProperty() id: string;
  @ApiProperty() name: string;
  @ApiPropertyOptional({ nullable: true }) description: string | null;
  @ApiProperty({ type: SearchCriteriaDto }) filterCriteria: SearchCriteriaDto;
  @ApiProperty() generatedQuestion: string;
  @ApiPropertyOptional({ nullable: true }) sourceNlText: string | null;
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
  @ApiPropertyOptional({ nullable: true }) lastRunAt: Date | null;
}
