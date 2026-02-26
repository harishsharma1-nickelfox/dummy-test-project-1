import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm'; // RULE 8, RULE 27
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
    private readonly usersRepository: Repository<User>,
    @InjectRepository(Role)
    private readonly rolesRepository: Repository<Role>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const user = this.usersRepository.create({ // RULE 7, RULE 48
      email: createUserDto.email,
      passwordHash: createUserDto.passwordHash,
      firstName: createUserDto.firstName,
      lastName: createUserDto.lastName,
      isActive: createUserDto.isActive ?? true, // RULE 44
    });

    if (createUserDto.roles && createUserDto.roles.length > 0) { // RULE 51
      const roles = await this.rolesRepository.find({
        where: { name: In(createUserDto.roles.map((r: RoleEnum) => r as any)) }, // RULE 17, RULE 27, RULE 24
      });
      user.roles = roles;
    } else {
      const defaultRole = await this.rolesRepository.findOne({ where: { name: RoleEnum.USER as any } }); // RULE 17, RULE 53
      if (defaultRole) {
        user.roles = [defaultRole];
      } else {
        this.logger.warn('Default USER role not found. User created without roles.');
      }
    }

    return this.usersRepository.save(user);
  }

  async findAll(): Promise<User[]> {
    return this.usersRepository.find({ relations: ['roles'] });
  }

  async findOne(id: string): Promise<User | null> { // RULE 6
    return this.usersRepository.findOne({ where: { id }, relations: ['roles'] });
  }

  async findByEmail(email: string): Promise<User | null> { // RULE 6
    return this.usersRepository.findOne({ where: { email }, relations: ['roles'] });
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    let user: User | null = null; // RULE 33
    user = await this.usersRepository.findOne({ where: { id }, relations: ['roles'] }); // RULE 41

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    // RULE 34: Assign scalar properties manually, handle relations separately
    if (updateUserDto.email) user.email = updateUserDto.email;
    if (updateUserDto.firstName) user.firstName = updateUserDto.firstName;
    if (updateUserDto.lastName) user.lastName = updateUserDto.lastName;
    if (updateUserDto.isActive !== undefined) user.isActive = updateUserDto.isActive;

    if (updateUserDto.roles && updateUserDto.roles.length > 0) { // RULE 51
      const newRoles = await this.rolesRepository.find({
        where: { name: In(updateUserDto.roles.map((r: RoleEnum) => r as any)) }, // RULE 17, RULE 27, RULE 24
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
      throw new NotFoundException(`User with ID ${id} not found`);
    }
  }
}
