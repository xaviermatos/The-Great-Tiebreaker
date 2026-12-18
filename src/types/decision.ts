export interface ProItem {
  id: string;
  point: string;
  category: 'Financial' | 'Work-Life' | 'Career Growth' | 'Risk & Security' | 'Personal Wellbeing' | 'Social & Family' | 'Strategic' | string;
  impactWeight: number; // 1 to 5
  explanation: string;
}

export interface ConItem {
  id: string;
  point: string;
  category: 'Financial' | 'Work-Life' | 'Career Growth' | 'Risk & Security' | 'Personal Wellbeing' | 'Social & Family' | 'Strategic' | string;
  impactWeight: number; // 1 to 5
  explanation: string;
  mitigationStrategy?: string;
}

export interface SwotAnalysis {
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
  strategicAdvice: string;
}

export interface OptionAnalysis {
  optionName: string;
  shortDescription: string;
  pros: ProItem[];
  cons: ConItem[];
  swot: SwotAnalysis;
  customPros?: ProItem[];
  customCons?: ConItem[];
}

export interface CriterionRating {
  optionName: string;
  score: number; // 1 to 10
  rationale: string;
}

export interface ComparisonCriterion {
  name: string;
  description: string;
  defaultWeight: number; // 1 to 5
  userWeight?: number; // 1 to 5
  ratings: CriterionRating[];
}

export interface StressTestScenario {
  title: string;
  description: string;
  outcomeByOption: string;
}

export interface TiebreakerVerdict {
  recommendedOption: string;
  confidenceLevel: 'High' | 'Moderate' | 'Leaning' | string;
  confidencePercentage: number;
  theCrucialTippingPoint: string;
  whatWouldFlipTheDecision: string;
  devilsAdvocateCounterpoint: string;
  immediateNextStep24Hours: string;
  stressTestScenarios: StressTestScenario[];
}

export interface DecisionAnalysisResponse {
  dilemmaSummary: string;
  optionsAnalysis: OptionAnalysis[];
  comparisonCriteria: ComparisonCriterion[];
  tiebreakerVerdict: TiebreakerVerdict;
  gutCheckPrompt: string;
  modelUsed?: string;
}

export interface DevilsAdvocateResult {
  hiddenFailureModes: string[];
  cognitiveBiasesIdentified: string[];
  preMortemStory: string;
  survivalChecklist: string[];
}

export interface SuggestedCriteriaResult {
  suggestedCriteria: Array<{
    name: string;
    description: string;
    suggestedWeight: number;
  }>;
  alternativePaths: Array<{
    title: string;
    rationale: string;
  }>;
}

export interface SavedDecision {
  id: string;
  createdAt: string;
  updatedAt: string;
  title: string;
  options: string[];
  context?: string;
  userPriorities?: string;
  status: 'Pending' | 'Decided' | 'Archived';
  chosenOption?: string;
  decisionNotes?: string;
  analysis: DecisionAnalysisResponse;
}

export interface DecisionTemplate {
  id: string;
  title: string;
  category: string;
  options: string[];
  context: string;
  userPriorities: string;
}
