import logger from './utils/logger';
import { TradingBot } from './core/tradingBot';

async function main(): Promise<void> {
  try {
    logger.section('🤖 TRADING BOT - LEVELS & FOOTPRINTS');
    logger.info('Initializing Trading Bot with Marks Pass Footprint Analysis...');

    const bot = new TradingBot();

    logger.success('Bot initialized successfully');
    logger.info('Starting interactive mode...\n');

    await bot.interactive();
  } catch (error) {
    logger.error(`Fatal error: ${error}`);
    process.exit(1);
  }
}

main();
