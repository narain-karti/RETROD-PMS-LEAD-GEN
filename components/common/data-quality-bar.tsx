import React from 'react';

interface DataQualityBarProps {
  score: number; // 0-100%
  size?: 'sm' | 'md';
  showLabel?: boolean;
}

export const DataQualityBar: React.FC<DataQualityBarProps> = ({
  score,
  size = 'md',
  showLabel = true,
}) => {
  const percentage = Math.max(0, Math.min(100, score));

  return (
    <div className="flex items-center gap-2">
      {showLabel && (
        <span className="text-xs font-bold text-[#111111] uppercase tracking-wide">
          Quality: {percentage}%
        </span>
      )}
      <div
        className={`bg-white border-2 border-[#111111] shadow-[1.5px_1.5px_0_#111111] ${
          size === 'sm' ? 'w-16 h-2.5' : 'w-24 h-3.5'
        } p-0.5 overflow-hidden`}
        title={`Data Confidence: ${percentage}% (Verified sources, room count & contact verification)`}
      >
        <div
          className="h-full bg-[#A8F08A] border-r border-[#111111] transition-all duration-300"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};
