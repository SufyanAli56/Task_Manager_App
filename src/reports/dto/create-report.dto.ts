import { IsNotEmpty, IsDateString } from 'class-validator';

export class CreateReportDto {
  @IsNotEmpty()
  @IsDateString()
  startDate: string;

  @IsNotEmpty()
  @IsDateString()
  endDate: string;
}