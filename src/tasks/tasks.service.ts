// src/tasks/tasks.service.ts
import {
    Injectable,
    NotFoundException,
    ForbiddenException,
  } from '@nestjs/common';
  import { InjectModel } from '@nestjs/mongoose';
  import { Model } from 'mongoose';
  import { Task, TaskDocument } from './schemas/task.schema';
  import { CreateTaskDto } from './dto/create-task.dto';
  import { UpdateTaskDto } from './dto/update-task.dto';
  
  @Injectable()
  export class TasksService {
    constructor(@InjectModel(Task.name) private taskModel: Model<TaskDocument>) {}
  
    // Create a new task (only for the authenticated user)
    async create(createTaskDto: CreateTaskDto, userId: string) {
      const task = new this.taskModel({
        ...createTaskDto,
        user: userId,
      });
      return task.save();
    }
  
    // Get all tasks of the authenticated user
    async findAll(userId: string) {
      return this.taskModel.find({ user: userId }).sort({ createdAt: -1 }).exec();
    }
  
    // Get one task by ID (with ownership check)
    async findOne(id: string, userId: string) {
      const task = await this.taskModel.findById(id).exec();
      if (!task) throw new NotFoundException('Task not found');
      if (task.user.toString() !== userId) throw new ForbiddenException('Access denied');
      return task;
    }
  
    // Update task (with ownership check)
    async update(id: string, updateTaskDto: UpdateTaskDto, userId: string) {
      const task = await this.findOne(id, userId); // reuse ownership check
      Object.assign(task, updateTaskDto);
      return task.save();
    }
  
    // Delete task (with ownership check)
    async remove(id: string, userId: string) {
      const task = await this.findOne(id, userId);
      await task.deleteOne();
      return { b: true, message: 'Task deleted' };
    }
  }