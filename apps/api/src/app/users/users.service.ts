import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { User } from '@org/shared';
import { CreateUserDto } from '@org/shared';

const DATA_PATH = path.join(process.cwd(), 'apps/api/data/users.json');

@Injectable()
export class UsersService implements OnModuleInit {
  private users: User[] = [];
  private writing = false;
  private writeQueue: (() => void)[] = [];

  onModuleInit() {
    const raw = fs.readFileSync(DATA_PATH, 'utf-8');
    this.users = JSON.parse(raw);
  }

  findAll(): User[] {
    return this.users;
  }

  findOne(id: number): User {
    const user = this.users.find((u) => u.id === id);
    if (!user) throw new NotFoundException(`User ${id} not found`);
    return user;
  }

  create(dto: CreateUserDto): User {
    const newUser: User = {
      ...dto,
      id: this.users.length > 0 ? Math.max(...this.users.map((u) => u.id)) + 1 : 1,
      phoneNumber: dto.phoneNumber ?? '',
      birthDate: dto.birthDate ?? '',
    };
    this.users.push(newUser);
    this.persistAsync();
    return newUser;
  }

  private persistAsync() {
    this.writeQueue.push(() => {
      fs.writeFileSync(DATA_PATH, JSON.stringify(this.users, null, 2));
    });
    this.processQueue();
  }

  private processQueue() {
    if (this.writing || this.writeQueue.length === 0) return;
    this.writing = true;
    const task = this.writeQueue.shift()!;
    task();
    this.writing = false;
    this.processQueue();
  }
}
