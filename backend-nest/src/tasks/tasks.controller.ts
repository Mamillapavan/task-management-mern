import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';

import type { Request } from 'express';

import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('tasks')
@UseGuards(JwtAuthGuard)
export class TasksController {
  constructor(
    private readonly tasksService: TasksService,
  ) {}

  // CREATE TASK
  @Post()
  create(
    @Body() createTaskDto: CreateTaskDto,
    @Req() req: Request,
  ) {
    const user = req.user as {
      userId: string;
      email: string;
    };

    return this.tasksService.create(
      createTaskDto,
      user.userId,
    );
  }

  // GET ALL TASKS + FILTER + SEARCH + PAGINATION + SORTING
  @Get()
  findAll(
    @Query('status') status: string,
    @Query('priority') priority: string,
    @Query('search') search: string,
    @Query('page') page: string,
    @Query('limit') limit: string,
    @Query('sortBy') sortBy: string,
    @Query('sortOrder') sortOrder: string,
    @Req() req: Request,
  ) {
    const user = req.user as {
      userId: string;
      email: string;
    };

    return this.tasksService.findAll(
      user.userId,
      status,
      priority,
      search,
      page ? Number(page) : 1,
      limit ? Number(limit) : 10,
      sortBy || 'createdAt',
      sortOrder || 'desc',
    );
  }

  // GET TASK STATISTICS
  @Get('statistics')
  getStatistics(
    @Req() req: Request,
  ) {
    const user = req.user as {
      userId: string;
      email: string;
    };

    return this.tasksService.getStatistics(
      user.userId,
    );
  }

  // GET SINGLE TASK
  @Get(':id')
  findOne(
    @Param('id') id: string,
    @Req() req: Request,
  ) {
    const user = req.user as {
      userId: string;
      email: string;
    };

    return this.tasksService.findOne(
      id,
      user.userId,
    );
  }

  // UPDATE TASK
  @Put(':id')
  update(
    @Param('id') id: string,
    @Body() updateTaskDto: UpdateTaskDto,
    @Req() req: Request,
  ) {
    const user = req.user as {
      userId: string;
      email: string;
    };

    return this.tasksService.update(
      id,
      updateTaskDto,
      user.userId,
    );
  }

  // DELETE TASK
  @Delete(':id')
  remove(
    @Param('id') id: string,
    @Req() req: Request,
  ) {
    const user = req.user as {
      userId: string;
      email: string;
    };

    return this.tasksService.remove(
      id,
      user.userId,
    );
  }
}
