import type { ReactElement } from 'react';

/**
 * Full-screen 2.5D isometric Sapporo game island (bootstrapped in Phase 1).
 */
export function SapporoGameIsland(): ReactElement {
  return (
    <div className="flex h-full w-full items-center justify-center bg-[#0B1324] text-[#EEF3F9]">
      <span className="font-pixel text-sm tracking-wider">Loading Sapporo...</span>
    </div>
  );
}
