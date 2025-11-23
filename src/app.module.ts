// src/app.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { TasksModule } from './tasks/tasks.module';
import { ReportsModule } from './reports/reports.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env', // optional if file is named .env
    }),
    MongooseModule.forRoot(process.env.MONGO_URI || 'mongodb://localhost:27017/task_manager_foxtek'),
    AuthModule,
    UsersModule,
    TasksModule,
    ReportsModule,
  ],
})
export class AppModule {}