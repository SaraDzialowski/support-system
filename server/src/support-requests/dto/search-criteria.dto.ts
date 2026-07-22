import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsInt,
  IsOptional,
  IsUUID,
  Max,
  Min,
} from 'class-validator';

/** Segmentation axis for the chart — matches the required "פילוחים" list. */
export enum SegmentByOption {
  Year = 'year',
  District = 'district',
  SupportDomain = 'supportDomain',
  OrganizationType = 'organizationType',
  Status = 'status',
}

/** Column the result rows are ordered by — lets "the oldest/newest/highest-amount request" style questions resolve to a real sort instead of just a filter. */
export enum SortByOption {
  SubmittedDate = 'submittedDate',
  DecisionDate = 'decisionDate',
  RequestedAmount = 'requestedAmount',
  ApprovedAmount = 'approvedAmount',
  SupportYear = 'supportYear',
}

export enum SortDirection {
  Asc = 'asc',
  Desc = 'desc',
}

/**
 * The single structured shape that flows through the whole system: produced
 * by the search form, produced by the NL parser, persisted verbatim inside
 * SavedQuery.filterCriteria, and re-run by SavedQueries. Any UI (form or
 * free text) that can build one of these gets search + charting + saving for free.
 */
export class SearchCriteriaDto {
  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  districtIds?: string[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  organizationTypeIds?: string[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  supportDomainIds?: string[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  statusIds?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1900)
  yearFrom?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1900)
  yearTo?: number;

  @ApiPropertyOptional({ enum: SegmentByOption, default: SegmentByOption.Year })
  @IsOptional()
  @IsEnum(SegmentByOption)
  segmentBy?: SegmentByOption = SegmentByOption.Year;

  @ApiPropertyOptional({ enum: SortByOption })
  @IsOptional()
  @IsEnum(SortByOption)
  sortBy?: SortByOption;

  @ApiPropertyOptional({ enum: SortDirection, default: SortDirection.Desc })
  @IsOptional()
  @IsEnum(SortDirection)
  sortDirection?: SortDirection = SortDirection.Desc;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ default: 25 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(200)
  pageSize?: number = 25;
}
