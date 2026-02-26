import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, NotFoundException } from '@nestjs/common'; // Rule 16
import { UsersService } from '@modules/users/users.service';
import { CreateUserDto } from '@modules/users/dto/create-user.dto';
import { UpdateUserDto } from '@modules/users/dto/update-user.dto';
import { JwtAuthGuard } from '@modules/auth/guards/jwt-auth.guard';
import { RolesGuard } from '@modules/auth/guards/roles.guard';
import { Roles } from '@common/decorators/roles.decorator';
import { RoleEnum } from '@common/enums/role.enum';
import { User } from '@modules/users/entities/user.entity'; // Rule 28

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // Note: User creation is typically handled by the AuthModule's register endpoint.
  // This endpoint is provided for completeness but might be restricted to ADMIN roles.
  @Roles(RoleEnum.ADMIN)
  @Post()
  async create(@Body() createUserDto: CreateUserDto): Promise<User> {
    // In a real app, password hashing would happen here or in a service.
    // For this example, we'll assume a placeholder password hash.
    return this.usersService.create(createUserDto, 'placeholder_password_hash');
  }

  @Roles(RoleEnum.ADMIN, RoleEnum.MANAGER)
  @Get()
  findAll(): Promise<User[]> {
    return this.usersService.findAll();
  }

  @Roles(RoleEnum.ADMIN, RoleEnum.MANAGER, RoleEnum.VIEWER)
  @Get(':id')
  async findOne(@Param('id') id: string): Promise<User> { // Rule 28
    const user = await this.usersService.findOne(id);
    if (!user) {
      throw new NotFoundException(`User #${id} not found`);
    }
    return user;
  }

  @Roles(RoleEnum.ADMIN)
  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto): Promise<User> {
    return this.usersService.update(id, updateUserDto);
  }

  @Roles(RoleEnum.ADMIN)
  @Delete(':id')
  remove(@Param('id') id: string): Promise<void> {
    return this.usersService.remove(id);
  }
}
