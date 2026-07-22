import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';

export class NlQueryParseDto {
  @ApiProperty({
    example: 'הצג את כלל בקשות התמיכה שאושרו לעמותות בתחום הספורט בשנת 2025',
  })
  @IsString()
  @MinLength(3)
  @MaxLength(500)
  text: string;
}
