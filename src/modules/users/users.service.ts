import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { User } from '@modules/users/entities/user.entity';
import { CreateUserDto } from '@modules/users/dto/create-user.dto';
import { UpdateUserDto } from '@modules/users/dto/update-user.dto';
import { Role } from '@modules/users/entities/role.entity';
import { RoleEnum } from '@common/enums/role.enum';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(Role)
    private readonly rolesRepository: Repository<Role>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const { email, password, roles: roleNames, ...rest } = createUserDto;

    const existingUser = await this.usersRepository.findOne({ where: { email } });
    if (existingUser) {
      throw new NotFoundException(`User with email ${email} already exists`);
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = this.usersRepository.create({
      email,
      passwordHash,
      isActive: true,
      ...rest,
    });

    if (roleNames && roleNames.length > 0) {
      const roles = await this.rolesRepository.find({
        where: { name: In(roleNames) },
      });
      if (roles.length !== roleNames.length) {
        throw new NotFoundException('One or more roles not found');
      }
      user.roles = roles;
    } else {
      // Assign default 'VIEWER' role if no roles are provided
      const viewerRole = await this.rolesRepository.findOne({ where: { name: RoleEnum.VIEWER as any } });
      if (viewerRole) {
        user.roles = [viewerRole];
      } else {
        this.logger.warn('VIEWER role not found. User created without roles.');
      }
    }

    return this.usersRepository.save(user);
  }

  async findAll(): Promise<User[]> {
    return this.usersRepository.find({ relations: ['roles'] });
  }

  async findOne(id: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { id }, relations: ['roles'] });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { email }, relations: ['roles'] });
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    let user: User | null = await this.usersRepository.findOne({ where: { id }, relations: ['roles'] });
    if (!user) {
      throw new NotFoundException(`User #${id} not found`);
    }

    // Manually assign scalar properties
    if (updateUserDto.email) user.email = updateUserDto.email;
    if (updateUserDto.firstName) user.firstName = updateUserDto.firstName;
    if (updateUserDto.lastName) user.lastName = updateUserDto.lastName;
    if (updateUserDto.isActive !== undefined) user.isActive = updateUserDto.isActive;

    if (updateUserDto.password) {
      user.passwordHash = await bcrypt.hash(updateUserDto.password, 10);
    }

    if (updateUserDto.roles && updateUserDto.roles.length > 0) {
      const roles = await this.rolesRepository.find({
        where: { name: In(updateUserDto.roles) },
      });
      if (roles.length !== updateUserDto.roles.length) {
        throw new NotFoundException('One or more roles not found');
      }
      user.roles = roles;
    } else if (updateUserDto.roles && updateUserDto.roles.length === 0) {
      // If an empty array of roles is explicitly passed, clear roles
      user.roles = [];
    }

    return this.usersRepository.save(user);
  }

  async remove(id: string): Promise<void> {
    const result = await this.usersRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`User #${id} not found`);
    }
  }
}
