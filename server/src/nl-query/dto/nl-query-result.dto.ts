import { ApiProperty } from '@nestjs/swagger';
import { SearchCriteriaDto } from '../../support-requests/dto/search-criteria.dto';

/** The interpretation shown to the user before they choose to run the query. */
export class NlQueryResultDto {
  @ApiProperty({ type: SearchCriteriaDto })
  criteria: SearchCriteriaDto;

  @ApiProperty()
  question: string;

  @ApiProperty({
    description: '0–1 confidence that the parser understood the text',
  })
  confidence: number;

  @ApiProperty({ type: [String] })
  matchedTerms: string[];

  @ApiProperty()
  providerName: string;
}
