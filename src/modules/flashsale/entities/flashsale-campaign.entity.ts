import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'flash_sale_campaign' })
export class FlashSaleCampaign {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'product_id' })
  productId: number;

  @Column({ name: 'discounted_price' })
  discountedPrice: number;

  @Column({ name: 'limited_stock' })
  limitedStock: number;

  @Column({ name: 'sold_count' })
  soldCount: number;

  @Column({ name: 'expires_at' })
  expiresAt: Date;
}
