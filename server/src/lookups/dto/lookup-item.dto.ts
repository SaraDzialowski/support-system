import { ApiProperty } from '@nestjs/swagger';

/** Shape returned for every lookup list — the client renders filter options generically off this, so a new lookup table needs no new client component. */
export class LookupItemDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  code: string;

  @ApiProperty()
  name: string;
}
