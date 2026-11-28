import type { ReactNode } from 'react';

interface BulgeContainerProps {
  children: ReactNode;
  className?: string;
}

/** Wrapper enabling the global SVG <feDisplacementMap> convex hover lens on any HTML content. */
export function BulgeContainer({ children, className = '' }: BulgeContainerProps) {
  return <div className={`bulge-container ${className}`}>{children}</div>;
}
