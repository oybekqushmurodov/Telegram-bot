import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { Product } from './entities/product.entity';

const carts: Map<number, { productId: number; quantity: number }[]> = new Map();
const tempLocations: Map<number, { latitude: string; longitude: string }> = new Map();

@Injectable()
export class OrderService {
  constructor(
    @InjectRepository(Order) private readonly orderRepo: Repository<Order>,
    @InjectRepository(OrderItem) private readonly orderItemRepo: Repository<OrderItem>,
    @InjectRepository(Product) private readonly productRepo: Repository<Product>,
  ) {}

  
  async showCart(ctx: any) {
    const userId = ctx.from.id;
    const cart = carts.get(userId) || [];
    if (cart.length === 0) {
      const kbEmpty: any[][] = [[{ text: '🍔 Menyu', callback_data: 'back_categories' }]];
      try { await ctx.editMessageText("🛒 Savatingiz bo'sh", { reply_markup: { inline_keyboard: kbEmpty } }); } 
      catch { await ctx.reply("🛒 Savatingiz bo'sh", { reply_markup: { inline_keyboard: kbEmpty } }); }
      return;
    }

    const products = await this.productRepo.findBy({ id: In(cart.map(i => i.productId)) });
    let total = 0;
    let itemsText = '';
    const kb: any[] = [];

    for (const item of cart) {
      const p = products.find(prod => prod.id === item.productId);
      if (p) {
        const sub = Number(p.price) * item.quantity;
        total += sub;
        itemsText += `• <b>${p.name}</b> x ${item.quantity} = ${sub.toLocaleString()} so'm\n`;
        kb.push([
          { text: '➖', callback_data: `qty_minus_${p.id}` },
          { text: `${item.quantity}`, callback_data: `qty_info` },
          { text: '➕', callback_data: `qty_plus_${p.id}` }
        ]);
      }
    }

    kb.push([{ text: '🛍 Yana xarid qilish', callback_data: 'back_categories' }]);
    kb.push([{ text: '📍 Buyurtma berish', callback_data: 'order_checkout' }]);
    kb.push([{ text: '🗑 Tozalash', callback_data: 'cart_clear' }]);

    const text = `🛒 <b>Savat:</b>\n\n${itemsText}\n💵 <b>Jami: ${total.toLocaleString()} so'm</b>`;
    try { await ctx.editMessageText(text, { parse_mode: 'HTML', reply_markup: { inline_keyboard: kb } }); } 
    catch { await ctx.reply(text, { parse_mode: 'HTML', reply_markup: { inline_keyboard: kb } }); }
  }

  // 2. CHECKOUT (ICHIMLIK TEKSHIRUVI)
  async checkout(ctx: any) {
    const userId = ctx.from.id;
    const cart = carts.get(userId) || [];
    const products = await this.productRepo.findBy({ id: In(cart.map(i => i.productId)) });
    
    const hasDrink = products.some(p => {
      const name = p.name.toLowerCase();
      return name.includes('limonad') || name.includes('suv') || name.includes('cola') || 
             name.includes('pepsi') || name.includes('sharbat') || Number(p.category_id) === 5;
    });

    await ctx.answerCbQuery().catch(() => {});

    if (!hasDrink) {
      const drinkKb = [[{ text: "🥤 Ichimliklarni ko'rish", callback_data: "cat_5" }], [{ text: "❌ Yo'q, rahmat", callback_data: "ask_location" }]];
      await ctx.reply("🥤 <b>Ichimlik ham olarsiz?</b>\n\nTaomlar yoniga muzday ichimliklar juda mos tushadi!", 
        { parse_mode: 'HTML', reply_markup: { inline_keyboard: drinkKb } });
    } else {
      await this.askLocation(ctx);
    }
  }

  // 3. LOKATSIYA VA BUYURTMA
  async askLocation(ctx: any) {
    await ctx.reply("📍 Yetkazib berish uchun lokatsiyangizni yuboring:", {
      reply_markup: { keyboard: [[{ text: '📍 Lokatsiya yuborish', request_location: true }]], resize_keyboard: true, one_time_keyboard: true }
    });
  }

  async onLocationReceived(ctx: any) {
    tempLocations.set(ctx.from.id, { latitude: String(ctx.message.location.latitude), longitude: String(ctx.message.location.longitude) });
    await ctx.reply("📍 To'lov turi:", { reply_markup: { inline_keyboard: [[{ text: "💵 Naqd", callback_data: 'pay_cash' }]] } });
  }

  async createOrder(ctx: any, method: string) {
    const userId = ctx.from.id;
    const cart = carts.get(userId) || [];
    const loc = tempLocations.get(userId);
    if (cart.length === 0 || !loc) return;

    const order = await this.orderRepo.save({ user_id: userId, status: 'confirmed', latitude: loc.latitude, longitude: loc.longitude, total_price: 0 });
    let total = 0;
    const products = await this.productRepo.findBy({ id: In(cart.map(i => i.productId)) });

    for (const item of cart) {
      const p = products.find(prod => prod.id === item.productId);
      if (p) {
        total += Number(p.price) * item.quantity;
        await this.orderItemRepo.save({ order_id: order.id, product_id: item.productId, quantity: item.quantity, price: p.price });
      }
    }
    await this.orderRepo.update(order.id, { total_price: total });
    carts.delete(userId);
    tempLocations.delete(userId);

    await ctx.reply(`✅ <b>Buyurtma qabul qilindi!</b>\n🆔 ID: #${order.id}\n💵 Summa: ${total.toLocaleString()} so'm\n\n🚚 <b>Tez orada kuryerimiz siz bilan aloqaga chiqadi!</b>`, { parse_mode: 'HTML' });
  }

  // 🔥 MANA SHU METODLAR SENDA YO'Q EDI:
  async addToCart(ctx: any, productId: number) {
    const cart = carts.get(ctx.from.id) || [];
    const item = cart.find(i => i.productId === productId);
    item ? item.quantity++ : cart.push({ productId, quantity: 1 });
    carts.set(ctx.from.id, cart);
    await ctx.answerCbQuery("✅ Qo'shildi");
    await this.showCart(ctx);
  }

  async changeQuantity(ctx: any, productId: number, delta: number) {
    const cart = carts.get(ctx.from.id) || [];
    const item = cart.find(i => i.productId === productId);
    if (item) {
        item.quantity += delta;
        if (item.quantity <= 0) cart.splice(cart.indexOf(item), 1);
    }
    await ctx.answerCbQuery().catch(() => {});
    await this.showCart(ctx);
  }

  async clearCart(ctx: any) {
    carts.delete(ctx.from.id);
    await ctx.answerCbQuery("Savat tozalandi").catch(() => {});
    await this.showCart(ctx);
  }

  async showOrders(ctx: any) {
    const orders = await this.orderRepo.find({ where: { user_id: ctx.from.id as any }, order: { created_at: 'DESC' }, take: 5 });
    if (orders.length === 0) return await ctx.reply("🛍 Buyurtmalar yo'q.");
    let text = '🛍 <b>Oxirgi buyurtmalar:</b>\n\n';
    for (const o of orders) text += `🆔 <b>#${o.id}</b> | 💰 ${Number(o.total_price).toLocaleString()} so'm\n\n`;
    await ctx.reply(text, { parse_mode: 'HTML' });
  }
}