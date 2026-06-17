import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepo: Repository<User>,
  ) {}

  async findAll() {
    return this.usersRepo.find({ select: ['id', 'email', 'name', 'age', 'gender', 'interests', 'purchaseHistory', 'browsingCategories', 'segment', 'createdAt', 'updatedAt'] });
  }

  async findOne(id: number) {
    const user = await this.usersRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    const { password, ...result } = user;
    return result;
  }

  async updateProfile(id: number, data: Partial<User>) {
    await this.usersRepo.update(id, data);
    return this.findOne(id);
  }

  async findById(id: number) {
    return this.usersRepo.findOne({ where: { id } });
  }
}
