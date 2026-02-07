import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'flash_sale_purchase' })
export class FlashSalePurchase {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  @Index()
  userId: number;

  @Column()
  @Index()
  campaignId: number;

  @Column()
  pricePaid: number;

  @Column()
  createdAt: Date;
}
