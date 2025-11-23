// src/reports/reports.controller.ts
import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { ReportsService, ReportResponse } from './reports.service'; // ← PERFECT
import { CreateReportDto } from './dto/create-report.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { Role } from '../common/constants';

@Controller('reports')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Post()
  @Roles(Role.ADMIN)
  generate(@Body() createReportDto: CreateReportDto): Promise<ReportResponse> {
    return this.reportsService.generateReport(createReportDto);
  }
}