/**
 * Trading Level Types
 */

export type LevelType = 'support' | 'resistance';
export type PatternType = 'bounce' | 'breakout' | 'rejection' | 'holding';
export type TradeType = 'long' | 'short';
export type SetupType = 'support_bounce' | 'resistance_breakout' | 'support_breakdown' | 'resistance_rejection';

/**
 * Price Level
 */
export interface PriceLevel {
  price: number;
  type: LevelType;
  strength: number; // 0-100
  touches: number;
  lastTouched: Date;
  createdAt: Date;
  isValid: boolean;
}

/**
 * Respectable Area (Level Cluster)
 */
export interface RespectableArea {
  id: string;
  topPrice: number;
  bottomPrice: number;
  centerPrice: number;
  type: LevelType;
  levels: PriceLevel[];
  strength: number; // 0-100
  zoneSize: number;
  touchCount: number;
}

/**
 * Footprint Pattern
 */
export interface Footprint {
  id: string;
  level: PriceLevel;
  pattern: PatternType;
  frequency: number;
  confidence: number; // 0-100
  description: string;
  detectedAt: Date;
}

/**
 * Trade Setup
 */
export interface TradeSetup {
  id: string;
  symbol: string;
  type: TradeType;
  setupType: SetupType;
  entryPrice: number;
  stopLoss: number;
  takeProfit1: number;
  takeProfit2: number;
  riskRewardRatio: number;
  confidenceScore: number; // 0-100
  footprints: Footprint[];
  relatedLevels: PriceLevel[];
  respectableArea: RespectableArea | null;
  reasoning: string;
  createdAt: Date;
  status: 'pending' | 'active' | 'completed' | 'cancelled';
}

/**
 * Active Trade
 */
export interface ActiveTrade {
  id: string;
  setup: TradeSetup;
  entryPrice: number;
  quantity: number;
  entryTime: Date;
  currentPrice?: number;
  currentProfit?: number;
  status: 'open' | 'closed';
  exitPrice?: number;
  exitTime?: Date;
  exitReason?: string;
}

/**
 * Price Data
 */
export interface PriceCandle {
  timestamp: Date;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

/**
 * Level Analysis Result
 */
export interface LevelAnalysis {
  supportLevels: PriceLevel[];
  resistanceLevels: PriceLevel[];
  respectableAreas: RespectableArea[];
  footprints: Footprint[];
  dominantPattern: PatternType | null;
  marketSentiment: 'bullish' | 'bearish' | 'neutral';
}

/**
 * Performance Metrics
 */
export interface PerformanceMetrics {
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  winRate: number;
  totalProfit: number;
  averageProfitPerTrade: number;
  bestTrade: number;
  worstTrade: number;
  profitFactor: number;
}
