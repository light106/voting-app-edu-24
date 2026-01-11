import React from 'react';

export const Logo: React.FC<{ className?: string }> = ({ className = "w-32 h-32" }) => (
  <img 
    src="/logo.png" 
    alt="24th BCS Logo" 
    className={`object-contain ${className}`}
    onError={(e) => {
      // Fallback to a placeholder if /logo.png is missing
      e.currentTarget.src = "https://placehold.co/400x400/ecfdf5/047857?text=24th+BCS";
    }}
  />
);