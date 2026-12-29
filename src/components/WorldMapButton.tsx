import React, { createContext, useContext } from 'react';
import { ArrowLeft } from 'lucide-react';

/** Takes the player back to the world map from any menu tab. */
export const WorldMapNavigation = createContext<() => void>(() => {});

export const WorldMapButton: React.FC = () => (
  <button
    onClick={useContext(WorldMapNavigation)}
    className="btn-medieval px-3 py-1.5 text-xs flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
  >
    <ArrowLeft className="w-3.5 h-3.5" />
    World Map
  </button>
);
