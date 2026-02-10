export interface StoreListing {
  storeName: string;
  price: number;
  currency: string;
  inStock: boolean;
  link: string; // Real link from search if available
}

export interface FeatureRating {
  feature: string;
  score: number; // 1-100
}

export interface ProductAnalysis {
  productName: string;
  category: string;
  description: string;
  aiScore: number; // 1-10
  verdict: string;
  pros: string[];
  cons: string[];
  priceRange: {
    min: number;
    max: number;
    currency: string;
  };
  listings: StoreListing[];
  featureRatings: FeatureRating[];
  lastUpdated: string;
  sourceLinks: string[]; // URLs used for grounding
}

export enum AnalysisState {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}