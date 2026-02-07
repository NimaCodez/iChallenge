import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'flash_sale_campaign' })
export class FlashSaleCampaign {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  productId: number;

  @Column()
  discountedPrice: number;

  @Column()
  limitedStock: number;

  @Column()
  soldCount: number;

  @Column()
  expiresAt: Date;
}
