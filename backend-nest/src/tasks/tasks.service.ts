import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import {
  Task,
  TaskDocument,
} from './schemas/task.schema';

import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

import { EmailService } from '../email/email.service';

@Injectable()
export class TasksService {
  constructor(
    @InjectModel(Task.name)
    private readonly taskModel: Model<TaskDocument>,

    private readonly emailService: EmailService,
  ) {}

  // =========================================================
  // CREATE TASK
  // =========================================================

  async create(
    createTaskDto: CreateTaskDto,
    userId: string,
  ) {
    const task = await this.taskModel.create({
      ...createTaskDto,
      user: new Types.ObjectId(userId),
    });

    // Get user's email from the populated user reference
    const populatedTask = await this.taskModel
      .findById(task._id)
      .populate('user');

    const user: any = populatedTask?.user;

    // Send confirmation email
    if (user?.email) {
      await this.emailService.sendTaskCreatedEmail(
        user.email,
        task.title,
      );
    }

    return {
      message: 'Task created successfully',
      task,
    };
  }

  // =========================================================
  // GET ALL TASKS
  // FILTER + SEARCH + PAGINATION + SORTING
  // =========================================================

  async findAll(
    userId: string,
    status?: string,
    priority?: string,
    search?: string,
    page = 1,
    limit = 10,
    sortBy = 'createdAt',
    sortOrder = 'desc',
  ) {
    const filter: any = {
      user: new Types.ObjectId(userId),
    };

    // -------------------------------------------------------
    // FILTER BY STATUS
    // -------------------------------------------------------

    if (status) {
      filter.status = status;
    }

    // -------------------------------------------------------
    // FILTER BY PRIORITY
    // -------------------------------------------------------

    if (priority) {
      filter.priority = priority;
    }

    // -------------------------------------------------------
    // SEARCH BY TITLE OR DESCRIPTION
    // -------------------------------------------------------

    if (search) {
      filter.$or = [
        {
          title: {
            $regex: search,
            $options: 'i',
          },
        },
        {
          description: {
            $regex: search,
            $options: 'i',
          },
        },
      ];
    }

    // -------------------------------------------------------
    // PAGINATION
    // -------------------------------------------------------

    const skip = (page - 1) * limit;

    // -------------------------------------------------------
    // SORTING
    // -------------------------------------------------------

    const sort: any = {
      [sortBy]: sortOrder === 'asc' ? 1 : -1,
    };

    // -------------------------------------------------------
    // GET TASKS + TOTAL COUNT
    // -------------------------------------------------------

    const [tasks, total] = await Promise.all([
      this.taskModel
        .find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limit),

      this.taskModel.countDocuments(filter),
    ]);

    return {
      tasks,

      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // =========================================================
  // GET GLOBAL TASK STATISTICS
  // =========================================================

  async getStatistics(userId: string) {
    const userObjectId = new Types.ObjectId(userId);

    const [
      total,
      todo,
      inProgress,
      completed,
    ] = await Promise.all([
      // TOTAL TASKS
      this.taskModel.countDocuments({
        user: userObjectId,
      }),

      // TO DO
      this.taskModel.countDocuments({
        user: userObjectId,
        status: {
          $in: ['pending', 'todo'],
        },
      }),

      // IN PROGRESS
      this.taskModel.countDocuments({
        user: userObjectId,
        status: {
          $in: ['in-progress', 'in_progress'],
        },
      }),

      // COMPLETED
      this.taskModel.countDocuments({
        user: userObjectId,
        status: 'completed',
      }),
    ]);

    return {
      total,
      todo,
      inProgress,
      completed,
    };
  }

  // =========================================================
  // GET SINGLE TASK
  // =========================================================

  async findOne(
    taskId: string,
    userId: string,
  ) {
    const task = await this.taskModel.findOne({
      _id: taskId,
      user: new Types.ObjectId(userId),
    });

    if (!task) {
      throw new NotFoundException(
        'Task not found',
      );
    }

    return task;
  }

  // =========================================================
  // UPDATE TASK
  // =========================================================

  async update(
    id: string,
    updateTaskDto: UpdateTaskDto,
    userId: string,
  ) {
    // Get the old task first
    const oldTask = await this.taskModel.findOne({
      _id: id,
      user: new Types.ObjectId(userId),
    });

    if (!oldTask) {
      throw new NotFoundException(
        'Task not found',
      );
    }

    const oldStatus = oldTask.status;

    // -------------------------------------------------------
    // UPDATE TASK
    // -------------------------------------------------------

    const task =
      await this.taskModel.findOneAndUpdate(
        {
          _id: id,
          user: new Types.ObjectId(userId),
        },

        {
          $set: updateTaskDto,
        },

        {
          new: true,
          runValidators: true,
        },
      );

    if (!task) {
      throw new NotFoundException(
        'Task not found',
      );
    }

    // -------------------------------------------------------
    // SEND COMPLETED EMAIL
    // Only when status changes to completed
    // -------------------------------------------------------

    if (
      updateTaskDto.status === 'completed' &&
      oldStatus !== 'completed'
    ) {
      const populatedTask =
        await this.taskModel
          .findById(task._id)
          .populate('user');

      const user: any =
        populatedTask?.user;

      if (user?.email) {
        await this.emailService.sendTaskCompletedEmail(
          user.email,
          task.title,
        );
      }
    }

    return {
      message: 'Task updated successfully',
      task,
    };
  }

  // =========================================================
  // DELETE TASK
  // =========================================================

  async remove(
    taskId: string,
    userId: string,
  ) {
    const task =
      await this.taskModel.findOneAndDelete({
        _id: taskId,
        user: new Types.ObjectId(userId),
      });

    if (!task) {
      throw new NotFoundException(
        'Task not found',
      );
    }

    return {
      message: 'Task deleted successfully',
      task,
    };
  }
}