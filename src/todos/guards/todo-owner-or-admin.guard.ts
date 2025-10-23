// src/todos/guards/todo-owner-or-admin.guard.ts
import { CanActivate, ExecutionContext, Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { TodosService } from '../todos.service'; // Assuming the service is one level up

@Injectable()
export class TodoOwnerOrAdminGuard implements CanActivate {
  constructor(private todosService: TodosService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    // This 'user' object comes from the JwtAuthGuard/JwtStrategy
    const user = request.user; 
    const todoId = request.params.id;

    // RULE: Admin always has full access
    if (user.role === 'admin') {
      return true;
    }

    // Retrieve the resource
    const todo = await this.todosService.findOne(todoId);
    
    // Handle (Negative Case: invalid id -> 404)
    if (!todo) {
      throw new NotFoundException('Todo not found.');
    }
    
    // Check ownership (todo.owner == user.id)
    const isOwner = todo.owner.toString() === user.id;

    if (isOwner) {
      return true;
    }

    // Handle (Negative Case: wrong role/owner -> 403 Forbidden)
    throw new ForbiddenException('You do not have permission to modify this resource.');
  }
}