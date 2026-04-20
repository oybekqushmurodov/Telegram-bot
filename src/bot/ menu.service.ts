import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './entities/category.entity';
import { Product } from './entities/product.entity';

@Injectable()
export class MenuService {
  constructor(
    @InjectRepository(Category) private readonly categoryRepo: Repository<Category>,
    @InjectRepository(Product) private readonly productRepo: Repository<Product>,
  ) {}

  async showCategories(ctx: any) {
    const categories = await this.categoryRepo.find({ where: { is_active: true } });
    const kb = categories.map(c => ([{ text: `${c.emoji || '🍔'} ${c.name}`, callback_data: `cat_${c.id}` }]));
    try { await ctx.editMessageText('🍽 <b>Kategoriyani tanlang:</b>', { parse_mode: 'HTML', reply_markup: { inline_keyboard: kb } }); }
    catch { await ctx.reply('🍽 <b>Kategoriyani tanlang:</b>', { parse_mode: 'HTML', reply_markup: { inline_keyboard: kb } }); }
  }

  async showProducts(ctx: any, categoryId: number) {
    const products = await this.productRepo.find({ where: { category_id: categoryId, is_active: true } });
    const kb = products.map(p => ([{ text: `${p.name} — ${Number(p.price).toLocaleString()} so'm`, callback_data: `prod_${p.id}` }]));
    kb.push([{ text: '🔙 Orqaga', callback_data: 'back_categories' }]);
    await ctx.editMessageText('🍕 <b>Mahsulotni tanlang:</b>', { parse_mode: 'HTML', reply_markup: { inline_keyboard: kb } });
  }

  async showProductDetail(ctx: any, productId: number) {
    const p = await this.productRepo.findOne({ where: { id: productId } });
    if (!p) return;
    const text = `<b>${p.name}</b>\n\n📝 ${p.description || "Mazzali taom!"}\n💰 Narxi: <b>${Number(p.price).toLocaleString()} so'm</b>`;
    const kb = [[{ text: "🛒 Savatga qo'shish", callback_data: `add_${p.id}` }], [{ text: '🔙 Orqaga', callback_data: `cat_${p.category_id}` }]];

    if (p.image_url) {
      try { await ctx.deleteMessage(); } catch (e) {}
      await ctx.replyWithPhoto(p.image_url, { caption: text, parse_mode: 'HTML', reply_markup: { inline_keyboard: kb } });
    } else {
      await ctx.editMessageText(text, { parse_mode: 'HTML', reply_markup: { inline_keyboard: kb } });
    }
  }
}