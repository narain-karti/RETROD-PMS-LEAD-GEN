import React from 'react';
import { LeadTier } from '@/types';

interface LeadScoreBadgeProps {
  score: number;
  tier?: LeadTier;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
  onClick?: () => void;
  className?: string;
}

export const LeadScoreBadge: React.FC<LeadScoreBadgeProps> = ({
  score,
  tier: propTier,
  size = 'md',
  showIcon = true,
  onClick,
  className = '',
}) => {
  const tier: LeadTier = propTier || (score >= 90 ? 'HOT' : score >= 75 ? 'HIGH' : score >= 55 ? 'MEDIUM' : 'LOW');

  let bgClass = 'bg-[#FFE66D] text-[#111111]'; // Hot Yellow
  let icon = '🔥';
  let label = 'HOT';

  if (tier === 'HIGH') {
    bgClass = 'bg-[#8ED8FF] text-[#111111]'; // Electric Blue
    icon = '⚡';
    label = 'HIGH';
  } else if (tier === 'MEDIUM') {
    bgClass = 'bg-[#A8F08A] text-[#111111]'; // Mint Green
    icon = '◎';
    label = 'MED';
  } else if (tier === 'LOW') {
    bgClass = 'bg-[#EADFC9] text-[#111111]'; // Muted
    icon = '○';
    label = 'LOW';
  }

  const sizeClasses = {
    sm: 'text-xs px-1.5 py-0.5 font-bold',
    md: 'text-sm px-2.5 py-1 font-extrabold',
    lg: 'text-base px-3.5 py-1.5 font-black',
  };

  return (
    <span
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 border-2 border-[#111111] shadow-[2px_2px_0_#111111] rounded-none select-none ${
        onClick ? 'cursor-pointer hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[3px_3px_0_#111111] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none' : ''
      } ${bgClass} ${sizeClasses[size]} ${className}`}
      title={`Lead Score: ${score}/100 (${tier} priority)`}
    >
      {showIcon && <span>{icon}</span>}
      <span>{score}</span>
      <span className="text-[10px] tracking-wider opacity-80 uppercase font-bold ml-0.5">
        {label}
      </span>
    </span>
  );
};
