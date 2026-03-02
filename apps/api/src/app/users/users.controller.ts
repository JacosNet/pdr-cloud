import { Controller, Get, Post, Param, Body, BadRequestException } from '@nestjs/common';
import { UsersService } from './users.service';
import { userSchema } from '@org/shared';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  findAll() {
    return this.usersService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(Number(id));
  }

  @Post()
  create(@Body() body: unknown) {
    const result = userSchema.safeParse(body);
    if (!result.success) {
      throw new BadRequestException(result.error.flatten());
    }
    return this.usersService.create(result.data);
  }
}
