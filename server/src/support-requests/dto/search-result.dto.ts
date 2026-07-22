import { ApiProperty } from '@nestjs/swagger';
import { SegmentByOption } from './search-criteria.dto';

export class SupportRequestRowDto {
  @ApiProperty() id: string;
  @ApiProperty() applicantName: string;
  @ApiProperty() organizationTypeName: string;
  @ApiProperty() organizationTypeCode: string;
  @ApiProperty() districtName: string;
  @ApiProperty() supportDomainName: string;
  @ApiProperty() supportDomainCode: string;
  @ApiProperty() statusName: string;
  @ApiProperty() statusCode: string;
  @ApiProperty() supportYear: number;
  @ApiProperty() title: string;
  @ApiProperty() requestedAmount: number;
  @ApiProperty({ nullable: true }) approvedAmount: number | null;
  @ApiProperty() submittedDate: string;
  @ApiProperty({ nullable: true }) decisionDate: string | null;
}

export class ChartBucketDto {
  @ApiProperty() key: string;
  @ApiProperty() label: string;
  @ApiProperty() count: number;
  @ApiProperty() totalRequestedAmount: number;
  @ApiProperty() totalApprovedAmount: number;
}

export class ChartDto {
  @ApiProperty({ enum: SegmentByOption })
  segmentBy: SegmentByOption;

  @ApiProperty({ type: [ChartBucketDto] })
  buckets: ChartBucketDto[];
}

/** The full answer to a search: the Hebrew phrasing of what was asked, the table rows, and the chart data — one response shape for both the filter form and NL query flows. */
export class SearchResultDto {
  @ApiProperty() question: string;
  @ApiProperty() total: number;
  @ApiProperty() page: number;
  @ApiProperty() pageSize: number;
  @ApiProperty({ type: [SupportRequestRowDto] }) rows: SupportRequestRowDto[];
  @ApiProperty({ type: ChartDto }) chart: ChartDto;
}
