import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Bot } from './entities/bot.entity';

@Injectable()
export class BotService {
  constructor(@InjectRepository(Bot) private readonly botRepo: Repository<Bot>) {}

  async start(ctx: any) {
    const userId = ctx.from.id.toString();
    let user = await this.botRepo.findOne({ where: { user_id: userId } });
    if (!user) {
      await this.botRepo.save({ user_id: userId, username: ctx.from.username, first_name: ctx.from.first_name });
    }
  }

  async register(ctx: any) {
    const contact = (ctx.message as any).contact;
    if (contact) {
      await this.botRepo.update({ user_id: ctx.from.id.toString() }, { phone_number: contact.phone_number, status: 'active' });
      await ctx.reply(`✅ Rahmat <b>${contact.first_name}</b>, ro'yxatdan o'tdingiz!`, { parse_mode: 'HTML', reply_markup: { remove_keyboard: true } });
    }
  }
}