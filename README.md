# 🤖 Trading Levels Bot - Marks Pass Footprint Analysis

A sophisticated trading robot that uses **Marks Pass as a footprint on future predictions** with focus on **key respectable areas** that remain valid.

## 🎯 Core Concept

This bot analyzes price action by identifying:

1. **Support & Resistance Levels** - Key price levels where the market has shown respect
2. **Footprint Patterns** - Historical price behavior at these levels
3. **Respectable Areas** - Zones where multiple levels cluster, showing strong support/resistance
4. **Trade Setups** - High-probability trade opportunities based on footprint validation

## ✨ Features

### 👣 Footprint Analysis

- **Pattern Detection**: Identifies bounce, breakout, rejection, and holding patterns
- **Frequency Scoring**: Counts how often price respects each level
- **Confidence Calculation**: Rates pattern strength based on frequency and level validity
- **Prediction Focus**: Uses historical behavior to predict future price action

### 🎯 Level Detection

- **Automatic Support/Resistance Detection**: Finds local highs and lows
- **Level Merging**: Combines similar levels within tolerance
- **Strength Calculation**: Rates level strength based on touches and recency
- **Validation**: Filters out weak or outdated levels

### 🏘️ Respectable Areas

- **Zone Clustering**: Groups nearby levels into respectable areas
- **Area Strength**: Calculates zone strength based on level density
- **Touch Counting**: Tracks how many times the market touches the area
- **Type Identification**: Distinguishes support and resistance clusters

### 🎲 Trade Setup Generation

#### 1. **Support Bounce** (LONG)
```
- Entry: At validated support level
- Stop Loss: 3% below support
- Take Profit: Previous resistance or +5% to +8%
- Confidence: Based on bounce footprint frequency
```

#### 2. **Resistance Breakout** (LONG)
```
- Entry: Just above resistance (rejection pattern)
- Stop Loss: 2% below resistance
- Take Profit: +4% to +8% above entry
- Confidence: Based on rejection pattern frequency
```

#### 3. **Support Breakdown** (SHORT)
```
- Entry: Just below support (breakout pattern)
- Stop Loss: 2% above support
- Take Profit: -4% to -8% below entry
- Confidence: Based on breakout pattern frequency
```

### 📊 Performance Tracking

- Win rate calculation
- Profit/loss tracking
- Average profit per trade
- Best and worst trades
- Profit factor analysis

## 🚀 Installation & Setup

### Prerequisites
- Node.js 14+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/romeomodisexyz-coder/Trading-levels-.git
cd Trading-levels-

# Install dependencies
npm install

# Build TypeScript
npm run build

# Start the bot
npm start
```

### Development

```bash
# Run with auto-reload
npm run dev
```

## 📖 Usage

### Interactive Mode

The bot provides a menu-driven interface:

```
1. Analyze Market
   - Loads price data
   - Detects support/resistance levels
   - Analyzes footprint patterns
   - Generates trade setups
   - Displays ranked setups by confidence

2. View Active Trades
   - Shows all open positions
   - Displays entry prices and quantities

3. Close Trade
   - Close a position manually
   - Record exit price and reason
   - Calculate profit/loss

4. View Performance
   - Win rate
   - Total profit
   - Average profit per trade
   - Profit factor

5. Exit
   - Stop the bot
```

### Example Workflow

```bash
$ npm start

═══════════════════════════════════════════════════════════════════
║         🤖 TRADING BOT - LEVELS & FOOTPRINTS                   ║
═══════════════════════════════════════════════════════════════════

📊 Options:
  1. Analyze Market
  2. View Active Trades
  3. Close Trade
  4. View Performance
  5. Exit

Select option (1-5): 1

═══════════════════════════════════════════════════════════════════
║         MARKET ANALYSIS                                         ║
═══════════════════════════════════════════════════════════════════

🔍 Detecting support and resistance levels...
👣 Analyzing footprint patterns...
🏘️ Creating respectable areas...
🎯 Generating trade setups...

✓ Analysis complete: 5 setups generated

═══════════════════════════════════════════════════════════════════
║         TRADE SETUPS                                            ║
═══════════════════════════════════════════════════════════════════

📈 TRADE SETUP [setup_1]
LONG at $44,250.00
┌─ Entry Level: Respectable Area (support)
├─ Stop Loss: $42,900.00
├─ TP 1: $45,100.00
├─ TP 2: $47,850.00
├─ Risk/Reward: 1:2.15
├─ Confidence: 78%
└─ Reason: Support bounce pattern detected. 3 footprints showing price respects this level.

Execute a setup? (setup_id or skip): setup_1
Enter quantity: 0.5
✓ Trade executed: LONG 0.5 @ $44,250.00
```

## 🏗️ Project Structure

```
Trading-levels-/
├── src/
│   ├── core/
│   │   ├── levelDetector.ts          # S/R level detection
│   │   ├── levelValidator.ts         # Level validation & strength
│   │   ├── footprintAnalyzer.ts      # Pattern analysis
│   │   ├── tradeSetupGenerator.ts    # Setup generation
│   │   └── tradingBot.ts             # Main orchestrator
│   ├── types/
│   │   └── index.ts                  # Type definitions
│   ├── utils/
│   │   └── logger.ts                 # Colored logging
│   └── index.ts                      # Entry point
├── package.json
├── tsconfig.json
├── .gitignore
└── README.md
```

## 📚 API Reference

### LevelDetector

```typescript
// Detect support and resistance levels
detectLevels(candles: PriceCandle[]): {
  support: PriceLevel[];
  resistance: PriceLevel[];
}

// Create respectable areas (level clusters)
creatRespectableAreas(levels: PriceLevel[]): RespectableArea[]

// Find nearest level to a price
findNearestLevel(price: number, levels: PriceLevel[], tolerance?: number): PriceLevel | null

// Count touches at a level
countTouches(candles: PriceCandle[], levelPrice: number, tolerance?: number): number
```

### FootprintAnalyzer

```typescript
// Analyze patterns at levels
analyzeFootprints(candles: PriceCandle[], levels: PriceLevel[]): Footprint[]
```

### TradeSetupGenerator

```typescript
// Generate all trade setups
generateSetups(
  symbol: string,
  levels: PriceLevel[],
  footprints: Footprint[],
  areas: RespectableArea[]
): TradeSetup[]
```

### TradingBot

```typescript
// Load price data
loadPriceData(candles: PriceCandle[]): void

// Analyze market and generate setups
analyzeMarket(symbol: string): TradeSetup[]

// Execute a trade
executeTrade(setup: TradeSetup, quantity: number): ActiveTrade | null

// Close a trade
closeTrade(tradeId: string, exitPrice: number, reason: string): void

// Get performance metrics
getMetrics(): PerformanceMetrics

// Get active trades
getActiveTrades(): ActiveTrade[]
```

## 🧮 How It Works

### Step 1: Level Detection
The bot scans price history to find local highs (resistance) and lows (support).

```
Price Chart:
    |
 50 |  .----.
    | /      \
 49 |/        \----.      <- Resistance detected
    |             |
 48 |             .----.
    |            /      \
 47 |           /        \  <- Support detected
    |__________________________
       Time →
```

### Step 2: Level Validation
Each level is validated based on:
- **Touches**: How many times price tested it
- **Strength**: Weighted score from touches, recency, and clustering
- **Recency**: Recent touches are more valid

### Step 3: Footprint Analysis
The bot analyzes how price behaved at each level:
- **Bounce**: Price reverses from level
- **Breakout**: Price breaks through level with momentum
- **Rejection**: Price tests level and rejects it
- **Holding**: Price respects level consistently

### Step 4: Respectable Areas
Nearby levels are grouped into zones (respectable areas):
- Higher touch count = stronger area
- Multiple confirmations = higher confidence

### Step 5: Setup Generation
Trade setups are created based on patterns with minimum risk/reward ratios enforced.

## 📊 Example Setups

### Setup 1: Support Bounce (HIGH CONFIDENCE)
```
Symbol: BTCUSD
Pattern: Support at $43,500 bounced 5 times
Footprint: Bounce pattern detected

Entry: $43,500
Stop Loss: $42,195 (3%)
TP1: $45,100
TP2: $47,850
Risk/Reward: 1:2.15
Confidence: 85%
```

### Setup 2: Resistance Breakout (MEDIUM CONFIDENCE)
```
Symbol: BTCUSD
Pattern: Resistance at $46,000 rejected 3 times
Footprint: Rejection pattern detected

Entry: $46,100
Stop Loss: $45,120 (2%)
TP1: $48,000
TP2: $49,680
Risk/Reward: 1:1.8
Confidence: 72%
```

## 🎯 Configuration

Edit `src/core/` files to customize:

```typescript
// levelDetector.ts
private minPriceDistance: number = 0.5; // Min % between levels
private zoneTolerancePercent: number = 0.75; // Zone merge tolerance

// levelValidator.ts
private minTouches: number = 2; // Minimum touches to validate
private maxLevelAge: number = 7 * 24 * 60 * 60 * 1000; // 7 days
private validityThreshold: number = 30; // Minimum strength

// tradeSetupGenerator.ts
private minConfidence: number = 50; // Minimum setup confidence
private riskRewardMinimum: number = 1.5; // Min 1:1.5 ratio
```

## 🧪 Testing

The bot generates realistic sample price data for testing:

```bash
npm test
```

## 💡 Best Practices

1. **Always Review Setups**: Check confidence scores and reasoning
2. **Start Small**: Test with small quantities first
3. **Monitor Trades**: Watch for early exit signals
4. **Record Results**: Keep detailed trade journal
5. **Refine Levels**: Adjust level detection parameters based on market
6. **Risk Management**: Follow stop-loss discipline strictly
7. **Focus on Confluence**: Prefer setups with multiple footprints

## ⚠️ Disclaimer

This trading bot is for **educational purposes only**. Trading involves substantial risk of loss. 

**Important:**
- Never trade with money you can't afford to lose
- Past performance does not guarantee future results
- Always use proper risk management
- Backtest thoroughly before live trading
- Comply with local trading regulations

The author is **not responsible** for trading losses.

## 🚀 Future Enhancements

- [ ] Real broker API integration
- [ ] Advanced footprint heatmap analysis
- [ ] Machine learning pattern recognition
- [ ] Multi-timeframe analysis
- [ ] Risk management automation
- [ ] Performance optimization
- [ ] Portfolio tracking
- [ ] Alert notifications

## 📝 License

MIT License - Free for personal and commercial use

## 🤝 Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make improvements
4. Submit pull requests

## 📞 Support

For issues or questions:
1. Check README thoroughly
2. Review code comments
3. Enable debug logging
4. Create an issue on GitHub

---

**Happy Trading! 📊🚀**
