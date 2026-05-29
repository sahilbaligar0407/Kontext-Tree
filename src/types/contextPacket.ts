export interface ContextPacket {
  query: string;
  generatedAt: string;
  concepts: string[];
  confidence: number;
  recommendedFirstRead: string[];
  relevantNodes: Array<{
    id: string;
    path?: string;
    type: string;
    score: number;
    summary: string;
    reason: string;
  }>;
  ancestorSummaries: Array<{
    id: string;
    path?: string;
    summary: string;
  }>;
  relatedDecisions: Array<{
    id: string;
    summary: string;
  }>;
  memoryUsed: {
    hotMatches: string[];
    warmMatches: string[];
    indexMatches: string[];
  };
}
