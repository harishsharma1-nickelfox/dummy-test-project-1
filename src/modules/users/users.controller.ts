import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, NotFoundException, Logger } from '@nestjs/common';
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
  private readonly logger = new Logger(UsersController.name); // Rule 29

  constructor(private readonly usersService: UsersService) {}

  @Post()
  @Roles(RoleEnum.ADMIN)
  async create(@Body() createUserDto: CreateUserDto): Promise<User> {
    // Password hashing is handled by AuthService. For direct user creation,
    // a password would typically be generated or provided and hashed here.
    // For this example, we'll assume this endpoint is for admin-level user creation
    // and a password hash would be provided or generated.
    // To simplify, we'll just use a placeholder hash. In a real app, this would be more robust.
    const placeholderPasswordHash = 'placeholder_hash_for_admin_created_user';
    return this.usersService.create(createUserDto, placeholderPasswordHash);
  }

  @Get()
  @Roles(RoleEnum.ADMIN, RoleEnum.MANAGER)
  async findAll(): Promise<User[]> {
    return this.usersService.findAll();
  }

  @Get(':id')
  @Roles(RoleEnum.ADMIN, RoleEnum.MANAGER, RoleEnum.VIEWER)
  async findOne(@Param('id') id: string): Promise<User> { // Rule 28
    const user = await this.usersService.findOne(id);
    if (!user) {
      throw new NotFoundException(`User with ID "${id}" not found`); // Rule 28
    }
    return user;
  }

  @Patch(':id')
  @Roles(RoleEnum.ADMIN)
  async update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto): Promise<User> {
    return this.usersService.update(id, updateUserDto);
  }

  @Delete(':id')
  @Roles(RoleEnum.ADMIN)
  async remove(@Param('id') id: string): Promise<void> {
    await this.usersService.remove(id);
  }
}
