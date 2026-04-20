import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BotService } from './bot.service';
import { BotUpdate } from './bot.update';
import { MenuService } from './ menu.service';
import { OrderService } from './order.service';
import { Bot } from './entities/bot.entity';
import { Category } from './entities/category.entity';
import { Product } from './entities/product.entity';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Bot, Category, Product, Order, OrderItem]),
  ],
  providers: [BotService, BotUpdate, MenuService, OrderService],
})
export class BotModule {}