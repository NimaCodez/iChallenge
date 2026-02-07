import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'users ' })
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'wallet_balance' })
  walletBalance: number;
}
