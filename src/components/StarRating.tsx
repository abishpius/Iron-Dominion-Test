import React from 'react';

/** A settlement's level, in the same bronze, silver and gold as on the world map. */
export const StarRating: React.FC<{ stars: number }> = ({ stars }) => {
  const color = stars >= 5 ? '#ffd23f' : stars >= 3 ? '#f0f4f8' : '#f09a52';
  return (
    <span
      role="img"
      aria-label={`${stars}-star`}
      title={`${stars}-star settlement`}
      className="inline-block px-1.5 rounded-sm bg-[#1c140e] text-[11px] leading-4 tracking-wide shrink-0"
      style={{ color }}
    >
      {'★'.repeat(stars)}
    </span>
  );
};
