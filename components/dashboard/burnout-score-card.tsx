'use client';

import { Card } from '@/components/ui/card';

interface BurnoutScoreCardProps {
  score: number;
  riskLevel: 'low' | 'moderate' | 'high' | 'critical';
}

const getRiskColor = (level: string) => {
  switch (level) {
    case 'low':
      return { bg: 'bg-green-100/20', border: 'border-green-500/30', text: 'text-green-600' };
    case 'moderate':
      return { bg: 'bg-yellow-100/20', border: 'border-yellow-500/30', text: 'text-yellow-600' };
    case 'high':
      return { bg: 'bg-orange-100/20', border: 'border-orange-500/30', text: 'text-orange-600' };
    case 'critical':
      return { bg: 'bg-red-100/20', border: 'border-red-500/30', text: 'text-red-600' };
    default:
      return { bg: 'bg-gray-100/20', border: 'border-gray-500/30', text: 'text-gray-600' };
  }
};

const getRecommendation = (level: string) => {
  switch (level) {
    case 'low':
      return 'Your burnout levels are healthy. Continue current practices.';
    case 'moderate':
      return 'Consider taking more breaks and monitoring your workload.';
    case 'high':
      return 'Action recommended: reduce workload and prioritize rest.';
    case 'critical':
      return 'Immediate intervention needed: consult with management or HR.';
    default:
      return 'Loading assessment...';
  }
};

export default function BurnoutScoreCard({ score, riskLevel }: BurnoutScoreCardProps) {
  const colors = getRiskColor(riskLevel);

  return (
    <Card className={`p-8 border-2 ${colors.border} ${colors.bg}`}>
      <div className="text-center space-y-4">
        <div>
          <p className="text-sm font-medium text-muted-foreground mb-1">Burnout Score</p>
          <div className="flex items-baseline justify-center gap-2">
            <span className={`text-5xl font-bold ${colors.text}`}>{score.toFixed(1)}</span>
            <span className="text-2xl text-muted-foreground">/100</span>
          </div>
        </div>

        {/* Risk Level Badge */}
        <div className="flex justify-center">
          <span className={`px-4 py-1 rounded-full font-semibold text-sm uppercase tracking-wide ${colors.text} ${colors.bg} border ${colors.border}`}>
            {riskLevel} Risk
          </span>
        </div>

        {/* Recommendation */}
        <p className="text-sm text-muted-foreground italic">{getRecommendation(riskLevel)}</p>

        {/* Progress Bar */}
        <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${
              riskLevel === 'low'
                ? 'bg-green-500'
                : riskLevel === 'moderate'
                  ? 'bg-yellow-500'
                  : riskLevel === 'high'
                    ? 'bg-orange-500'
                    : 'bg-red-500'
            }`}
            style={{ width: `${score}%` }}
          />
        </div>

        {/* Last Updated */}
        <p className="text-xs text-muted-foreground">Last updated: just now</p>
      </div>
    </Card>
  );
}
