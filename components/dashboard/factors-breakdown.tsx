'use client';

import { Card } from '@/components/ui/card';
import { AlertCircle, TrendingUp } from 'lucide-react';

interface Factor {
  name: string;
  value: number;
  max: number;
  status: 'good' | 'warning' | 'critical';
}

interface FactorsBreakdownProps {
  factors: Factor[];
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'good':
      return { bar: 'bg-green-500', text: 'text-green-600' };
    case 'warning':
      return { bar: 'bg-yellow-500', text: 'text-yellow-600' };
    case 'critical':
      return { bar: 'bg-red-500', text: 'text-red-600' };
    default:
      return { bar: 'bg-gray-500', text: 'text-gray-600' };
  }
};

export default function FactorsBreakdown({ factors }: FactorsBreakdownProps) {
  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
        <TrendingUp className="w-5 h-5 text-primary" />
        Burnout Factors
      </h3>

      <div className="space-y-6">
        {factors.map((factor) => {
          const colors = getStatusColor(factor.status);
          const percentage = (factor.value / factor.max) * 100;

          return (
            <div key={factor.name}>
              <div className="flex justify-between items-center mb-2">
                <label className="font-medium text-sm">{factor.name}</label>
                <span className={`text-sm font-semibold ${colors.text}`}>
                  {factor.value.toFixed(1)}/{factor.max}
                </span>
              </div>

              <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${colors.bar}`}
                  style={{ width: `${Math.min(percentage, 100)}%` }}
                />
              </div>

              {factor.status === 'critical' && (
                <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  Attention needed
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Key Insight */}
      <div className="mt-6 p-4 bg-primary/5 border border-primary/20 rounded-lg">
        <p className="text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">Top contributor:</span> The{' '}
          <span className="font-semibold">
            {factors
              .sort((a, b) => b.value - a.value)[0]
              ?.name
              .toLowerCase()}
          </span>{' '}
          factor is having the most impact on your burnout score.
        </p>
      </div>
    </Card>
  );
}
