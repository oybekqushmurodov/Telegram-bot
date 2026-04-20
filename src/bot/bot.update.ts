import { Ctx, Start, Update, On, Action, Command } from 'nestjs-telegraf';
import { Context, Markup } from 'telegraf';
import { BotService } from './bot.service';
import { MenuService } from './ menu.service';
import { OrderService } from './order.service';

@Update()
export class BotUpdate {
  constructor(
    private readonly botService: BotService,
    private readonly menuService: MenuService,
    private readonly orderService: OrderService,
  ) {}

  @Start()
  async onStart(@Ctx() ctx: Context) {
    await this.botService.start(ctx);
    await ctx.reply("👋 <b>Taom 24 botiga xush kelibsiz!</b>\n\nRo'yxatdan o'tish uchun raqamingizni yuboring:", {
      parse_mode: 'HTML',
      ...Markup.keyboard([[Markup.button.contactRequest('📞 Telefon raqamni yuborish')]]).resize().oneTime()
    });
  }

  @On('contact')
  async onContact(@Ctx() ctx: Context) {
    await this.botService.register(ctx);
    await ctx.reply("✅ <b>Tayyormisiz?</b>\n\nMenyudan eng mazzali taomlarni tanlang:", {
      parse_mode: 'HTML',
      ...Markup.keyboard([['🍔 Menyu'], ['🛍 Buyurtmalarim', '🛒 Savat'], ['ℹ️ Biz haqimizda']]).resize().persistent()
    });
  }

  @On('text')
  async onText(@Ctx() ctx: Context) {
    const text = (ctx.message as any).text;
    if (text === '🍔 Menyu') await this.menuService.showCategories(ctx);
    else if (text === '🛒 Savat') await this.orderService.showCart(ctx);
    else if (text === '🛍 Buyurtmalarim') await this.orderService.showOrders(ctx);
    else if (text === 'ℹ️ Biz haqimizda') await this.showAbout(ctx);
  }

  @Command('about')
  async showAbout(@Ctx() ctx: Context) {
    const text = `<b>🍔 Taom 24</b>\n\n📞 <b>Tel:</b> +998 95 149 44 48\n💬 <b>Telegram:</b> @with_lvl\n\n📍 Toshkent, Chilonzor tumani`;
    await ctx.replyWithHTML(text, { reply_markup: { inline_keyboard: [[{ text: "💬 Admin", url: 'https://t.me/with_lvl' }]] } });
  }

  @Action(/^cat_(\d+)$/)
  async onCat(@Ctx() ctx: Context) {
    const id = Number((ctx as any).match[1]);
    await ctx.answerCbQuery().catch(() => {});
    await this.menuService.showProducts(ctx, id);
  }

  @Action(/^prod_(\d+)$/)
  async onProd(@Ctx() ctx: Context) {
    const id = Number((ctx as any).match[1]);
    await ctx.answerCbQuery().catch(() => {});
    await this.menuService.showProductDetail(ctx, id);
  }

  @Action(/^add_(\d+)$/)
  async onAdd(@Ctx() ctx: Context) {
    await this.orderService.addToCart(ctx, Number((ctx as any).match[1]));
  }

  @Action('order_checkout')
  async onCheckout(@Ctx() ctx: Context) {
    await this.orderService.checkout(ctx);
  }

  @Action('ask_location')
  async onAskLoc(@Ctx() ctx: Context) {
    await ctx.answerCbQuery().catch(() => {});
    try { await ctx.deleteMessage(); } catch (e) {}
    await this.orderService.askLocation(ctx);
  }

  @Action('pay_cash')
  async onPay(@Ctx() ctx: Context) {
    await this.orderService.createOrder(ctx, 'Naqd');
  }

  @On('location')
  async onLoc(@Ctx() ctx: Context) {
    await this.orderService.onLocationReceived(ctx);
  }

  @Action('back_categories')
  async onBack(@Ctx() ctx: Context) {
    await ctx.answerCbQuery().catch(() => {});
    await this.menuService.showCategories(ctx);
  }

  @Action(/^qty_(plus|minus)_(\d+)$/)
  async onQty(@Ctx() ctx: Context) {
    const action = (ctx as any).match[1];
    const id = Number((ctx as any).match[2]);
    await this.orderService.changeQuantity(ctx, id, action === 'plus' ? 1 : -1);
  }

  @Action('cart_clear')
  async onClear(@Ctx() ctx: Context) {
    await this.orderService.clearCart(ctx);
  }
}