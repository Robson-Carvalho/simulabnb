import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { cn } from './utils';

const badgeVariants = cva(
  'inline-flex items-center rounded px-2 py-0.5 text-xs font-medium tracking-tight border',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-[#F9EBEE] text-[#A6193C]',
        neutral: 'border-[#E2E8F0] bg-[#F8F9FA] text-[#4B5563]',
        accent: 'border-[#E87722]/25 bg-[#FFF5ED] text-[#B45309]',
        success: 'border-[#15803D]/25 bg-[#F0FDF4] text-[#15803D]',
        error: 'border-[#B91C1C]/25 bg-[#FEF2F2] text-[#B91C1C]',
        warning: 'border-[#B45309]/25 bg-[#FFFBEB] text-[#B45309]'
      }
    },
    defaultVariants: {
      variant: 'neutral'
    }
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
