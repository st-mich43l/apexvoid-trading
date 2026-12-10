import type { CSSProperties } from 'react';
import { useTheme } from '../hooks/useTheme';

type ApexVoidLogoProps = {
  variant?: 'symbol' | 'compact' | 'lockup';
  size?: number;
  label?: string;
  className?: string;
};

/** Shared ApexVoid identity, using the parent site’s exact theme-specific vector mark. */
export function ApexVoidLogo({ variant = 'lockup', size, label = 'ApexVoid Trading', className = '' }: ApexVoidLogoProps) {
  const { theme } = useTheme();
  const markSize = size ?? (variant === 'symbol' ? 28 : variant === 'compact' ? 32 : 40);
  const style = { '--av-logo-size': `${markSize}px` } as CSSProperties;

  return <span className={`apexvoid-logo apexvoid-logo-${variant} ${className}`.trim()} style={style} role="img" aria-label={label}>
    <img className="apexvoid-logo-mark" src={theme === 'dark' ? '/brand/apexvoid-mark-dark.svg?v=0.2.2' : '/brand/apexvoid-mark-light.svg?v=0.2.2'} width={Math.round(markSize * 888 / 524)} height={markSize} alt="" aria-hidden="true" />
    {variant !== 'symbol' && <span className="apexvoid-logo-wordmark"><span className="apexvoid-logo-name">ApexVoid</span>{variant === 'lockup' && <span className="apexvoid-logo-product">TRADING</span>}</span>}
  </span>;
}
