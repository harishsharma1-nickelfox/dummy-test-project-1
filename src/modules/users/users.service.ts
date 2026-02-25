import { Injectable, NotFoundException } from '@nestjs/common'; // Rule 16
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '@modules/users/entities/user.entity';
import { CreateUserDto } from '@modules/users/dto/create-user.dto';
import { UpdateUserDto } from '@modules/users/dto/update-user.dto';
import { Role } from '@modules/users/entities/role.entity'; // Rule 37

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(Role)
    private readonly rolesRepository: Repository<Role>, // Rule 21b
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    // This method is typically called internally, e.g., by AuthService after hashing password.
    // For simplicity, we'll assume roles are already resolved or handled by the caller.
    // Rule 48: Ensure types match exactly.
    const user = this.usersRepository.create({
      email: createUserDto.email,
      passwordHash: createUserDto.passwordHash,
      firstName: createUserDto.firstName,
      lastName: createUserDto.lastName,
      isActive: createUserDto.isActive ?? true, // Rule 48
    });

    if (createUserDto.roles && createUserDto.roles.length > 0) { // Rule 51
      const roles = await this.rolesRepository.find({
        where: { name: createUserDto.roles as any }, // Rule 17, 27, 53
      });
      user.roles = roles;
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
      throw new NotFoundException(`User with ID "${id}" not found`); // Rule 16
    }

    // Rule 34: Do not merge DTOs with relations directly. Assign scalar properties.
    if (updateUserDto.email) user.email = updateUserDto.email;
    if (updateUserDto.firstName) user.firstName = updateUserDto.firstName;
    if (updateUserDto.lastName) user.lastName = updateUserDto.lastName;
    if (updateUserDto.isActive !== undefined) user.isActive = updateUserDto.isActive;

    if (updateUserDto.roles && updateUserDto.roles.length > 0) { // Rule 51
      const roles = await this.rolesRepository.find({
        where: { name: updateUserDto.roles as any }, // Rule 17, 27
      });
      user.roles = roles;
    } else if (updateUserDto.roles && updateUserDto.roles.length === 0) {
      user.roles = []; // Clear roles if an empty array is passed
    }

    return this.usersRepository.save(user);
  }

  async remove(id: string): Promise<void> {
    const result = await this.usersRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`User with ID "${id}" not found`); // Rule 16
    }
  }
}
