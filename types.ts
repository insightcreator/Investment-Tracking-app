
export enum AssetType {
  EQUITY = 'Equity',
  MUTUAL_FUND = 'Mutual Fund',
  BOND = 'Bond',
  CASH = 'Cash'
}

export enum RiskProfile {
  CONSERVATIVE = 'Conservative',
  MODERATE = 'Moderate',
  AGGRESSIVE = 'Aggressive'
}

export interface PortfolioItem {
  id: string;
  type: AssetType;
  symbol: string;
  name: string;
  quantity: number;
  avgPrice: number;
  currentPrice: number;
  sector?: string;
}

export interface UserGoal {
  name: string;
  targetAmount: number;
  timeHorizonYears: number;
}

export interface PortfolioAnalysis {
  summary: string;
  diversificationScore: number;
  sectorExposure: { sector: string; percentage: number }[];
  riskAssessment: string;
  recommendations: string[];
  suggestedAdditions: { name: string; type: AssetType; reason: string }[];
}
