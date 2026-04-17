import aiohttp
from datetime import datetime
from aiogram import Bot, Dispatcher, types
from aiogram.filters import Command
from aiogram.types import BotCommand
from aiogram.webhook.aiohttp_server import SimpleRequestHandler
from aiohttp import web
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from pydantic_settings import BaseSettings, SettingsConfigDict


class AppSettings(BaseSettings):
    domain: str

    model_config = SettingsConfigDict(
        env_prefix="APP_",
    )


class TelegramSettings(BaseSettings):
    token: str
    webhook_url: str
    chat_id: str
    app: AppSettings = AppSettings()

    model_config = SettingsConfigDict(
        env_prefix="TELEGRAM_",
    )

    @property
    def check_url(self):
        return f"https://{self.app.domain}/"


config = TelegramSettings()
bot = Bot(token=config.token)
dp = Dispatcher()

scheduler = AsyncIOScheduler()
scheduler_started = False


async def check_site():
    async with aiohttp.ClientSession() as session:
        try:
            async with session.get(config.check_url, timeout=10) as resp:
                status = resp.status
                if 200 <= status < 300:
                    return True, f"✅ Сайт работает: {status}"
                else:
                    return False, f"⚠️ Сайт вернул код: {status}"
        except Exception as e:
            return False, f"❌ Ошибка подключения: {str(e)}"


async def send_daily_report():
    _, message = await check_site()
    text = f"🕐 Ежедневная проверка: {datetime.now().strftime('%Y-%m-%d %H:%M')}\n\n{message}"
    await bot.send_message(chat_id=config.chat_id, text=text)


@dp.message(Command("start"))
async def cmd_start(message: types.Message):
    await message.answer(
        "👋 Привет! Я бот-мониторинг сайта.\n\n"
        "Команды:\n"
        "/status — проверить сейчас\n"
        "/settime HH:MM — задать время ежедневной проверки\n"
        "/gettime — текущее время проверки"
    )
    await set_commands(message.from_user.id)


@dp.message(Command("status"))
async def cmd_status(message: types.Message):
    _, msg = await check_site()
    await message.answer(msg)


@dp.message(Command("settime"))
async def cmd_settime(message: types.Message):
    global scheduler_started
    try:
        args = message.text.split()
        if len(args) != 2:
            await message.answer("❌ Использование: /settime 08:30")
            return
        time_str = args[1]
        h, m = map(int, time_str.split(":"))
        if not (0 <= h <= 23 and 0 <= m <= 59):
            raise ValueError

        if scheduler.get_job("daily_report"):
            scheduler.remove_job("daily_report")

        scheduler.add_job(
            send_daily_report,
            trigger="cron",
            hour=h,
            minute=m,
            id="daily_report",
            timezone="UTC"
        )

        if not scheduler_started:
            scheduler.start()
            scheduler_started = True

        await message.answer(f"✅ Ежедневная проверка установлена на {time_str} UTC")
    except Exception as e:
        await message.answer("❌ Неверный формат. Используй: /settime 14:30")


@dp.message(Command("gettime"))
async def cmd_gettime(message: types.Message):
    job = scheduler.get_job("daily_report")
    if job:
        next_run = job.next_run_time.strftime("%H:%M UTC")
        await message.answer(f"⏰ Текущее время проверки: {next_run}")
    else:
        await message.answer("⏰ Время не задано. Используй /settime HH:MM")


async def set_commands(user_id):
    commands = [
        BotCommand(command="/start", description="Запуск бота"),
        BotCommand(command="/status", description="Проверить сайт сейчас"),
        BotCommand(command="/settime", description="Задать время (HH:MM)"),
        BotCommand(command="/gettime", description="Текущее время проверки"),
    ]
    await bot.set_my_commands(commands)


async def on_startup(app):
    await bot.set_webhook(config.webhook_url)


async def on_shutdown(app):
    await bot.delete_webhook()


def main():
    app = web.Application()
    app["bot"] = bot

    SimpleRequestHandler(dispatcher=dp, bot=bot).register(app, path="/webhook")
    app.on_startup.append(on_startup)
    app.on_shutdown.append(on_shutdown)

    web.run_app(app, host="0.0.0.0", port=5000)


if __name__ == "__main__":
    main()
