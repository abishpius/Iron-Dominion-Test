import React from 'react';
import { RotateCw } from 'lucide-react';

export const RotatePrompt: React.FC = () => (
  <div role="alert" className="fixed inset-0 z-[100] bg-[#18120e] flex flex-col items-center justify-center gap-4 p-8 text-center">
    <RotateCw className="w-12 h-12 text-[#f0cb75]" />
    <h2 className="text-2xl font-bold text-[#fff4db]" style={{ fontFamily: 'var(--font-display)' }}>
      Turn Your Phone Sideways
    </h2>
    <p className="text-sm text-[#eadbc0] max-w-xs">If nothing happens, turn off your phone's rotation lock.</p>
  </div>
);
