import { Link } from 'react-router-dom';

interface BrandLogoProps {
  to?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function BrandLogo({ to = '/', size = 'md', className = '' }: BrandLogoProps) {
  const sizeClasses = {
    sm: 'text-xl',
    md: 'text-2xl',
    lg: 'text-3xl sm:text-[34px]',
  }[size];

  const wordmark = (
    <span
      className={`font-display font-extrabold tracking-tight leading-none whitespace-nowrap shrink-0 select-none ${sizeClasses} ${className}`}
    >
      <span className="text-slate-950">Civic</span>
      <span className="text-[#2052FF]">Maps</span>
    </span>
  );

  if (!to) return wordmark;

  return (
    <Link to={to} className="inline-flex items-center focus-visible:outline-2 focus-visible:outline-[#2052FF] rounded-md">
      {wordmark}
    </Link>
  );
}
