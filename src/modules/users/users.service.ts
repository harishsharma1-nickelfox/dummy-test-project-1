import { Injectable, NotFoundException, Logger } from '@nestjs/common'; // Rule 16
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm'; // Rule 8, Rule 27
import { User } from '@modules/users/entities/user.entity';
import { CreateUserDto } from '@modules/users/dto/create-user.dto';
import { UpdateUserDto } from '@modules/users/dto/update-user.dto';
import { Role } from '@modules/users/entities/role.entity'; // Rule 37
import { RoleEnum } from '@common/enums/role.enum';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name); // Rule 20, Rule 29

  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(Role)
    private readonly rolesRepository: Repository<Role>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const user = this.usersRepository.create({ // Rule 7, Rule 48
      email: createUserDto.email,
      passwordHash: createUserDto.passwordHash,
      firstName: createUserDto.firstName,
      lastName: createUserDto.lastName,
      isActive: createUserDto.isActive ?? true, // Rule 44
    });

    if (createUserDto.roles && createUserDto.roles.length > 0) { // Rule 51
      const roles = await this.rolesRepository.find({
        where: { name: In(createUserDto.roles) }, // Rule 27
      });
      user.roles = roles;
    } else {
      // Assign default 'VIEWER' role if no roles are provided
      const defaultRole = await this.rolesRepository.findOne({
        where: { name: RoleEnum.VIEWER as any }, // Rule 17, Rule 53
      });
      if (defaultRole) {
        user.roles = [defaultRole];
      } else {
        this.logger.warn('Default VIEWER role not found. User created without roles.');
      }
    }

    return this.usersRepository.save(user);
  }

  async findAll(): Promise<User[]> {
    return this.usersRepository.find({ relations: ['roles'] });
  }

  async findOne(id: string): Promise<User | null> { // Rule 6
    return this.usersRepository.findOne({ where: { id }, relations: ['roles'] });
  }

  async findByEmail(email: string): Promise<User | null> { // Rule 6
    return this.usersRepository.findOne({ where: { email }, relations: ['roles'] });
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    let user: User | null = await this.usersRepository.findOne({ where: { id }, relations: ['roles'] }); // Rule 33
    if (!user) {
      throw new NotFoundException(`User with ID "${id}" not found`); // Rule 28
    }

    // Rule 34: Assign scalar properties manually, handle relations separately
    if (updateUserDto.email) user.email = updateUserDto.email;
    if (updateUserDto.firstName) user.firstName = updateUserDto.firstName;
    if (updateUserDto.lastName) user.lastName = updateUserDto.lastName;
    if (updateUserDto.isActive !== undefined) user.isActive = updateUserDto.isActive;

    if (updateUserDto.roles && updateUserDto.roles.length > 0) { // Rule 51
      const newRoles = await this.rolesRepository.find({
        where: { name: In(updateUserDto.roles) }, // Rule 27
      });
      user.roles = newRoles;
    } else if (updateUserDto.roles && updateUserDto.roles.length === 0) {
      user.roles = []; // Clear roles if an empty array is provided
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
