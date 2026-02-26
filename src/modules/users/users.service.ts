import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { User } from '@modules/users/entities/user.entity';
import { CreateUserDto } from '@modules/users/dto/create-user.dto';
import { UpdateUserDto } from '@modules/users/dto/update-user.dto';
import { Role } from '@modules/users/entities/role.entity';
import { RoleEnum } from '@common/enums/role.enum';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(Role)
    private rolesRepository: Repository<Role>,
  ) {}

  async create(createUserDto: CreateUserDto, passwordHash: string): Promise<User> {
    const user = this.usersRepository.create({
      email: createUserDto.email,
      passwordHash,
      firstName: createUserDto.firstName,
      lastName: createUserDto.lastName,
      isActive: createUserDto.isActive ?? true,
    });

    if (createUserDto.roles && createUserDto.roles.length > 0) {
      const roles = await this.rolesRepository.find({
        where: { name: In(createUserDto.roles) },
      });
      if (roles.length !== createUserDto.roles.length) {
        this.logger.warn(`Some roles not found: ${createUserDto.roles.filter(r => !roles.some(er => er.name === r)).join(', ')}`);
      }
      user.roles = roles;
    } else {
      // Assign default 'VIEWER' role if no roles are provided
      const defaultRole = await this.rolesRepository.findOne({ where: { name: RoleEnum.VIEWER as any } });
      if (defaultRole) {
        user.roles = [defaultRole];
      } else {
        this.logger.error('Default VIEWER role not found during user creation.');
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
      throw new NotFoundException(`User with ID "${id}" not found`);
    }

    if (updateUserDto.email) user.email = updateUserDto.email;
    if (updateUserDto.firstName) user.firstName = updateUserDto.firstName;
    if (updateUserDto.lastName) user.lastName = updateUserDto.lastName;
    if (updateUserDto.isActive !== undefined) user.isActive = updateUserDto.isActive;

    if (updateUserDto.roles && updateUserDto.roles.length > 0) {
      const roles = await this.rolesRepository.find({
        where: { name: In(updateUserDto.roles) },
      });
      if (roles.length !== updateUserDto.roles.length) {
        this.logger.warn(`Some roles not found during update: ${updateUserDto.roles.filter(r => !roles.some(er => er.name === r)).join(', ')}`);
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
      throw new NotFoundException(`User with ID "${id}" not found`);
    }
  }
}
