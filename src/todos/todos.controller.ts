import { Controller, Post, Body, UseGuards, Req, Get, Put, Param, Delete } from '@nestjs/common';
import { TodosService } from './todos.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateTodoDto } from './dto/create-todo.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';
import { RolesGuard } from '../auth/roles.guard';
import { User } from '../auth/user.decorator';

@Controller('todos')
export class TodosController {
  constructor(private todosService: TodosService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Post()
  async create(@Body() dto: CreateTodoDto, @User() user: any) {
    // authenticated only; owner set server-side
    return this.todosService.create(dto.title, user.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Get()
  async list(@User() user: any) {
    return this.todosService.findAllForUser(user);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Put(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateTodoDto, @User() user: any) {
    return this.todosService.update(id, dto, user);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Delete(':id')
  async remove(@Param('id') id: string, @User() user: any) {
    return this.todosService.remove(id, user);
  }
}
