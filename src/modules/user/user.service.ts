import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './user.entity';
import { Repository } from 'typeorm';

@Injectable()
export class UserService {
  constructor(@InjectRepository(User) private userRepo: Repository<User>) {}

  async findById(userId: number): Promise<User | null> {
    return this.userRepo.findOne({
      where: {
        id: userId,
      },
    });
  }

  async checkUserBalance(userId: number, requiredAmount: number): Promise<number> {
    const user = await this.findById(userId);

    if (!user) {
      throw new NotFoundException('User not found!');
    }

    if (user.walletBalance < requiredAmount) {
      throw new BadRequestException('WALLET_NOT_ENOUGH');
    }

    return user.walletBalance;
  }

  async lowerBalance(userId: number, amount: number): Promise<User> {
    const user = await this.findById(userId);

    if (!user) {
      throw new NotFoundException('User not found!');
    }

    if (user.walletBalance < amount) {
      throw new BadRequestException('WALLET_NOT_ENOUGH');
    }

    user.walletBalance = user.walletBalance - amount;

    return this.userRepo.save(user);
  }
}
