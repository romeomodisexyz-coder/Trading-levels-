import logger from '../utils/logger';
import { LevelDetector } from './levelDetector';
import { FootprintAnalyzer } from './footprintAnalyzer';
import { TradeSetupGenerator } from './tradeSetupGenerator';
import { PriceCandle, TradeSetup, ActiveTrade, PerformanceMetrics } from '../types';
import promptSync from 'prompt-sync';

const prompt = promptSync();

export class TradingBot {
  private levelDetector: LevelDetector;
  private footprintAnalyzer: FootprintAnalyzer;
  private setupGenerator: TradeSetupGenerator;
  private activeTrades: Map<string, ActiveTrade> = new Map();
  private completedTrades: ActiveTrade[] = [];
  private priceHistory: PriceCandle[] = [];

  constructor() {
    this.levelDetector = new LevelDetector();
    this.footprintAnalyzer = new FootprintAnalyzer();
    this.setupGenerator = new TradeSetupGenerator();
  }

  /**
   * Load price data
   */
  loadPriceData(candles: PriceCandle[]): void {
    this.priceHistory = candles;
    logger.success(`Loaded ${candles.length} price candles`);
  }

  /**
   * Analyze market and generate setups
   */
  analyzeMarket(symbol: string): TradeSetup[] {
    logger.section('MARKET ANALYSIS');

    if (this.priceHistory.length === 0) {
      logger.error('No price data loaded');
      return [];
    }

    // Detect levels
    logger.info('🔍 Detecting support and resistance levels...');
    const levelResult = this.levelDetector.detectLevels(this.priceHistory);

    // Analyze footprints
    logger.info('👣 Analyzing footprint patterns...');
    const allLevels = [...levelResult.support, ...levelResult.resistance];
    const footprints = this.footprintAnalyzer.analyzeFootprints(
      this.priceHistory,
      allLevels
    );

    // Create respectable areas
    logger.info('🏘️ Creating respectable areas...');
    const supportAreas = this.levelDetector.createRespectableAreas(levelResult.support);
    const resistanceAreas = this.levelDetector.createRespectableAreas(levelResult.resistance);
    const allAreas = [...supportAreas, ...resistanceAreas];

    // Generate setups
    logger.info('🎯 Generating trade setups...');
    const setups = this.setupGenerator.generateSetups(
      symbol,
      allLevels,
      footprints,
      allAreas
    );

    logger.success(`\n✓ Analysis complete: ${setups.length} setups generated\n`);
    return setups;
  }

  /**
   * Display setups
   */
  displaySetups(setups: TradeSetup[]): void {
    if (setups.length === 0) {
      logger.warn('No viable setups found');
      return;
    }

    logger.section('TRADE SETUPS');

    for (const setup of setups.slice(0, 10)) {
      this.displaySetup(setup);
    }
  }

  /**
   * Display single setup
   */
  private displaySetup(setup: TradeSetup): void {
    const arrowUp = setup.type === 'long' ? '📈' : '📉';
    const typeText = setup.type === 'long' ? 'LONG' : 'SHORT';

    console.log(`\n${arrowUp} TRADE SETUP [${setup.id}]`);
    console.log(`${typeText} at $${setup.entryPrice.toFixed(2)}`);
    console.log('┌─ Entry Level: ' +
      (setup.respectableArea 
        ? `Respectable Area (${setup.respectableArea.type})`
        : `Direct ${setup.relatedLevels[0].type} Level`
      )
    );
    console.log(`├─ Stop Loss: $${setup.stopLoss.toFixed(2)}`);
    console.log(`├─ TP 1: $${setup.takeProfit1.toFixed(2)}`);
    console.log(`├─ TP 2: $${setup.takeProfit2.toFixed(2)}`);
    console.log(`├─ Risk/Reward: 1:${setup.riskRewardRatio.toFixed(2)}`);
    console.log(`├─ Confidence: ${setup.confidenceScore}%`);
    console.log(`└─ Reason: ${setup.reasoning}`);
  }

  /**
   * Execute a trade setup
   */
  executeTrade(setup: TradeSetup, quantity: number): ActiveTrade | null {
    const trade: ActiveTrade = {
      id: `trade_${Date.now()}`,
      setup,
      entryPrice: setup.entryPrice,
      quantity,
      entryTime: new Date(),
      status: 'open',
    };

    this.activeTrades.set(trade.id, trade);
    logger.success(
      `✓ Trade executed: ${setup.type.toUpperCase()} ${quantity} @ $${setup.entryPrice.toFixed(2)}`
    );

    return trade;
  }

  /**
   * Close a trade
   */
  closeTrade(tradeId: string, exitPrice: number, reason: string): void {
    const trade = this.activeTrades.get(tradeId);
    if (!trade) {
      logger.error(`Trade not found: ${tradeId}`);
      return;
    }

    const profit = (exitPrice - trade.entryPrice) * trade.quantity * (trade.setup.type === 'short' ? -1 : 1);
    const profitPercent = (profit / (trade.entryPrice * trade.quantity)) * 100;

    trade.exitPrice = exitPrice;
    trade.exitTime = new Date();
    trade.currentProfit = profit;
    trade.status = 'closed';
    trade.exitReason = reason;

    this.activeTrades.delete(tradeId);
    this.completedTrades.push(trade);

    const emoji = profit >= 0 ? '✓' : '✗';
    logger.info(
      `${emoji} Trade closed: ${reason} | P&L: $${profit.toFixed(2)} (${profitPercent.toFixed(2)}%)`
    );
  }

  /**
   * Get performance metrics
   */
  getMetrics(): PerformanceMetrics {
    const totalTrades = this.completedTrades.length;
    const winningTrades = this.completedTrades.filter(t => (t.currentProfit || 0) > 0).length;
    const losingTrades = totalTrades - winningTrades;
    const totalProfit = this.completedTrades.reduce((sum, t) => sum + (t.currentProfit || 0), 0);

    const profits = this.completedTrades
      .filter(t => (t.currentProfit || 0) > 0)
      .map(t => t.currentProfit || 0);

    const losses = this.completedTrades
      .filter(t => (t.currentProfit || 0) < 0)
      .map(t => Math.abs(t.currentProfit || 0));

    const totalGains = profits.reduce((a, b) => a + b, 0);
    const totalLosses = losses.reduce((a, b) => a + b, 0);

    return {
      totalTrades,
      winningTrades,
      losingTrades,
      winRate: totalTrades === 0 ? 0 : (winningTrades / totalTrades) * 100,
      totalProfit,
      averageProfitPerTrade: totalTrades === 0 ? 0 : totalProfit / totalTrades,
      bestTrade: profits.length === 0 ? 0 : Math.max(...profits),
      worstTrade: losses.length === 0 ? 0 : -Math.max(...losses),
      profitFactor: totalLosses === 0 ? 0 : totalGains / totalLosses,
    };
  }

  /**
   * Display metrics
   */
  displayMetrics(): void {
    logger.section('PERFORMANCE METRICS');

    const metrics = this.getMetrics();
    const metrics_data = [
      { Metric: 'Total Trades', Value: metrics.totalTrades },
      { Metric: 'Winning Trades', Value: metrics.winningTrades },
      { Metric: 'Losing Trades', Value: metrics.losingTrades },
      { Metric: 'Win Rate', Value: `${metrics.winRate.toFixed(2)}%` },
      { Metric: 'Total Profit', Value: `$${metrics.totalProfit.toFixed(2)}` },
      { Metric: 'Average Profit/Trade', Value: `$${metrics.averageProfitPerTrade.toFixed(2)}` },
      { Metric: 'Best Trade', Value: `$${metrics.bestTrade.toFixed(2)}` },
      { Metric: 'Worst Trade', Value: `$${metrics.worstTrade.toFixed(2)}` },
      { Metric: 'Profit Factor', Value: metrics.profitFactor.toFixed(2) },
    ];

    console.table(metrics_data);
  }

  /**
   * Get active trades
   */
  getActiveTrades(): ActiveTrade[] {
    return Array.from(this.activeTrades.values());
  }

  /**
   * Interactive mode
   */
  async interactive(): Promise<void> {
    logger.section('TRADING BOT - INTERACTIVE MODE');

    // Load sample price data
    const sampleData = this.generateSamplePriceData();
    this.loadPriceData(sampleData);

    let running = true;

    while (running) {
      console.log('\n📊 Options:');
      console.log('  1. Analyze Market');
      console.log('  2. View Active Trades');
      console.log('  3. Close Trade');
      console.log('  4. View Performance');
      console.log('  5. Exit');

      const choice = prompt('\nSelect option (1-5): ');

      switch (choice) {
        case '1':
          const setups = this.analyzeMarket('BTCUSD');
          this.displaySetups(setups);

          if (setups.length > 0) {
            const executeChoice = prompt('\nExecute a setup? (setup_id or skip): ');
            if (executeChoice && executeChoice.startsWith('setup_')) {
              const setup = setups.find(s => s.id === executeChoice);
              if (setup) {
                const qty = parseFloat(prompt('Enter quantity: ') || '1');
                this.executeTrade(setup, qty);
              }
            }
          }
          break;

        case '2':
          const trades = this.getActiveTrades();
          if (trades.length === 0) {
            logger.info('No active trades');
          } else {
            logger.section('ACTIVE TRADES');
            trades.forEach(t => {
              console.log(`\n[${t.id}] ${t.setup.type.toUpperCase()} @ $${t.entryPrice.toFixed(2)}`);
            });
          }
          break;

        case '3':
          const tradeId = prompt('Enter trade ID: ');
          const exitPrice = parseFloat(prompt('Enter exit price: ') || '0');
          if (tradeId && exitPrice > 0) {
            this.closeTrade(tradeId, exitPrice, 'Manual close');
          }
          break;

        case '4':
          this.displayMetrics();
          break;

        case '5':
          running = false;
          logger.success('Bot stopped. Goodbye!');
          break;

        default:
          logger.warn('Invalid option');
      }
    }
  }

  /**
   * Generate sample price data for testing
   */
  private generateSamplePriceData(): PriceCandle[] {
    const candles: PriceCandle[] = [];
    let basePrice = 44000;

    for (let i = 0; i < 100; i++) {
      const change = (Math.random() - 0.5) * 200;
      const open = basePrice + change * 0.5;
      const close = basePrice + change;
      const high = Math.max(open, close) + Math.random() * 100;
      const low = Math.min(open, close) - Math.random() * 100;

      candles.push({
        timestamp: new Date(Date.now() - (100 - i) * 3600000),
        open,
        high,
        low,
        close,
        volume: Math.random() * 1000000,
      });

      basePrice = close;
    }

    return candles;
  }
}
