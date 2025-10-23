import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Todo, TodoDocument } from './schemas/todo.schema';

@Injectable()
export class TodosService {
  constructor(@InjectModel(Todo.name) private todoModel: Model<TodoDocument>) {}

  async create(title: string, ownerId: string) {
    const todo = new this.todoModel({ title, owner: new Types.ObjectId(ownerId) });
    return todo.save();
  }
async findAllForUser(user: { id: string; role: string }) {
  console.log('🧩 Checking todos for:', user);

  if (user.role === 'admin') {
    const todos = await this.todoModel.find().exec();
    console.log('🧩 Found todos for admin:', todos);
    return todos;
  }

  const todos = await this.todoModel
    .find({ owner: new Types.ObjectId(user.id) })
    .exec();

  console.log('🧩 Found todos for guest:', todos);
  return todos;
}





  async findById(id: string) {
    const t = await this.todoModel.findById(id).exec();
    if (!t) throw new NotFoundException('Todo not found');
    return t;
  }

  async update(id: string, data: Partial<Todo>, actor: { id: string; role: string }) {
    const todo = await this.findById(id);
    if (actor.role !== 'admin' && todo.owner.toString() !== actor.id)
      throw new ForbiddenException('Not allowed');
    Object.assign(todo, data);
    return todo.save();
  }

  async remove(id: string, actor: { id: string; role: string }) {
    const todo = await this.findById(id);
    if (actor.role !== 'admin' && todo.owner.toString() !== actor.id)
      throw new ForbiddenException('Not allowed');
    return this.todoModel.findByIdAndDelete(id).exec();
  }
  async findOne(id: string) {
  const todo = await this.todoModel.findById(id).exec();
  return todo;
}

}
