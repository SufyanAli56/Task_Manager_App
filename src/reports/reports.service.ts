// src/reports/reports.service.ts
import {
  Injectable,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Task, TaskStatus } from '../tasks/schemas/task.schema';
import { User } from '../users/schemas/user.schema';
import { CreateReportDto } from './dto/create-report.dto';

export interface ReportResponse {
  period: {
    startDate: string;
    endDate: string;
  };
  generatedAt: string;
  summary: {
    totalTasks: number;
    completedTasks: number;
    completionRate: string;
  };
  byStatus: {
    total: number;
    todo: number;
    in_progress: number;
    done: number;
  };
  topUsers?: Array<{
    userId: string;
    name: string;
    email: string;
    tasksCompleted: number;
  }>;
}

interface TaskSummary {
  total: number;
  todo: number;
  in_progress: number;
  done: number;
}

interface TopUser {
  userId: string;
  name: string;
  email: string;
  tasksCompleted: number;
}

@Injectable()
export class ReportsService {
  constructor(
    @InjectModel(Task.name) private taskModel: Model<Task>,
    @InjectModel(User.name) private userModel: Model<User>,
  ) {}

  async generateReport(
    createReportDto: CreateReportDto,
  ): Promise<ReportResponse> {
    const { startDate, endDate } = createReportDto;

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      throw new BadRequestException('Invalid date format');
    }

    if (start > end) {
      throw new BadRequestException('startDate cannot be after endDate');
    }

    end.setHours(23, 59, 59, 999);

    const tasks = await this.taskModel
      .find({
        createdAt: { $gte: start, $lte: end },
      })
      .populate('user', 'name email')
      .exec();

    const totalTasks = tasks.length;

    const byStatus: TaskSummary = {
      total: totalTasks,
      todo: 0,
      in_progress: 0,
      done: 0,
    };

    tasks.forEach((task) => {
      switch (task.status) {
        case TaskStatus.TODO:
          byStatus.todo++;
          break;
        case TaskStatus.IN_PROGRESS:
          byStatus.in_progress++;
          break;
        case TaskStatus.DONE:
          byStatus.done++;
          break;
      }
    });

    const completedTasks = byStatus.done;
    const completionRate =
      totalTasks > 0 ? ((completedTasks / totalTasks) * 100).toFixed(2) : '0.00';

    // THIS IS THE ONLY CHANGE THAT FIXES THE RED LINE
    const userTaskCount = tasks.reduce<Record<string, TopUser>>((acc, task) => {
      if (task.status === TaskStatus.DONE && task.user) {
        const userId = task.user['_id'].toString();
        const name = task.user['name'] || 'Unknown';
        const email = task.user['email'] || 'unknown@example.com';

        if (!acc[userId]) {
          acc[userId] = { userId, name, email, tasksCompleted: 0 };
        }
        acc[userId].tasksCompleted++;
      }
      return acc;
    }, {});

    const topUsers: TopUser[] = Object.values(userTaskCount)
      .sort((a, b) => b.tasksCompleted - a.tasksCompleted)
      .slice(0, 5);

    // NOW THE RETURN IS 100% TYPE-SAFE — NO RED LINES
    return {
      period: {
        startDate: start.toISOString().split('T')[0],
        endDate: end.toISOString().split('T')[0],
      },
      generatedAt: new Date().toISOString(),
      summary: {
        totalTasks,
        completedTasks,
        completionRate: `${completionRate}%`,
      },
      byStatus,
      ...(topUsers.length > 0 && { topUsers }),
    };
  }
}