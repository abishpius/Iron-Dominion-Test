import React, { useEffect, useState } from 'react';
import { Download, Upload, Trash2, Save, X } from 'lucide-react';
import { GameState, SaveMeta } from '../data/types';
import {
  autoSave,
  deleteSave,
  exportSaveJson,
  getFreeSaveSlots,
  isAutoSave,
  listSaves,
  loadGame,
  parseImportedSaveJson,
  SAVE_SLOT_LIMIT,
  saveGame,
} from '../persistence/saveDb';

interface SaveLoadModalProps {
  currentState: GameState | null;
  /** Why the saves were opened, if it wasn't the player's choice. */
  notice?: string;
  onClose: () => void;
  onLoaded: (state: GameState) => void;
  onSaved?: (name: string) => void;
}

export const SaveLoadModal: React.FC<SaveLoadModalProps> = ({
  currentState,
  notice,
  onClose,
  onLoaded,
  onSaved,
}) => {
  const [saves, setSaves] = useState<SaveMeta[]>([]);
  const [saveName, setSaveName] = useState(currentState?.campaignName || 'My Campaign');
  const [statusMsg, setStatusMsg] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [confirmOverwrite, setConfirmOverwrite] = useState<string | null>(null);
  const freeSlots = getFreeSaveSlots(saves, currentState?.campaignId);

  const refresh = async () => {
    setSaves(await listSaves());
  };

  useEffect(() => {
    refresh();
  }, []);

  const handleSaveNew = async () => {
    if (!currentState) return;
    if (getFreeSaveSlots(await listSaves(), currentState.campaignId) <= 0) {
      await refresh();
      return;
    }
    const slotId = `slot_${Date.now().toString(36)}`;
    const name = saveName.trim() || `${currentState.hero.name} (Day ${currentState.day})`;
    await saveGame(slotId, name, currentState);
    setStatusMsg(`Saved "${name}".`);
    onSaved?.(name);
    await refresh();
  };

  const handleOverwrite = async (meta: SaveMeta) => {
    if (!currentState) return;
    await saveGame(meta.slotId, meta.name, currentState);
    setConfirmOverwrite(null);
    setStatusMsg(`Overwrote "${meta.name}".`);
    await refresh();
  };

  const handleLoad = async (slotId: string) => {
    const data = await loadGame(slotId);
    if (!data) {
      setStatusMsg('This save is damaged or from a newer version of the game.');
      return;
    }
    onLoaded(data);
    onClose();
  };

  const handleDelete = async (slotId: string) => {
    await deleteSave(slotId);
    setConfirmDelete(null);
    setStatusMsg('Save deleted.');
    await refresh();
  };

  const handleExport = () => {
    if (!currentState) return;
    const blob = new Blob([exportSaveJson(currentState)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `iron-dominion-${currentState.hero.name.toLowerCase().replace(/\s+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Exported JSON save file.');
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const parsed = parseImportedSaveJson(String(reader.result || ''));
      if (!parsed) {
        setStatusMsg('This file is not a valid save, or is from a newer version of the game.');
        return;
      }
      if (getFreeSaveSlots(await listSaves()) <= 0) {
        setStatusMsg(`All ${SAVE_SLOT_LIMIT} save slots are in use. Delete a save to import this one.`);
        return;
      }
      // Becomes a campaign of its own, so it can't replace the auto-save of the one it was exported from
      const imported = { ...parsed, campaignId: `imp${Date.now().toString(36)}` };
      await autoSave(imported);
      onLoaded(imported);
      onClose();
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 short:p-1.5">
      <div className="parchment-panel w-full max-w-2xl max-h-[85dvh] flex flex-col overflow-hidden">
        <div className="px-5 py-3 border-b border-[#8c704a] bg-[#e2d1a9] flex items-center justify-between">
          <h3 className="text-xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
            Chronicle Saves
          </h3>
          <button onClick={onClose} aria-label="Close" className="btn-medieval p-1.5 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          {notice && saves.length >= SAVE_SLOT_LIMIT && (
            <div className="parchment-inset p-3 text-sm font-bold text-[#9f2b1c]">{notice}</div>
          )}
          {currentState && (
            <div className="parchment-inset p-3 flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={saveName}
                onChange={(e) => setSaveName(e.target.value)}
                className="flex-1 min-w-[160px] px-3 py-1.5 text-sm bg-[#faf3e2] border border-[#8c704a]"
                placeholder="Save name"
              />
              <button onClick={handleSaveNew} disabled={freeSlots <= 0} className="btn-gold px-4 py-1.5 text-xs font-bold flex items-center gap-1.5 cursor-pointer">
                <Save className="w-3.5 h-3.5" />
                Save New
              </button>
              <button onClick={handleExport} className="btn-medieval px-3 py-1.5 text-xs flex items-center gap-1 cursor-pointer">
                <Download className="w-3.5 h-3.5" />
                Export
              </button>
            </div>
          )}

          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[#4a3824]">{saves.length} of {SAVE_SLOT_LIMIT} save slots used</span>
            <label className="btn-medieval px-3 py-1 text-[11px] flex items-center gap-1 cursor-pointer">
              <Upload className="w-3 h-3" />
              Import JSON
              <input type="file" accept=".json" onChange={handleImport} className="hidden" />
            </label>
          </div>

          {currentState && freeSlots <= 0 && (
            <div className="text-xs text-[#7a3f1a]">
              {saves.length >= SAVE_SLOT_LIMIT
                ? 'No free slots. Overwrite or delete a save to make room.'
                : "The last slot is kept for this campaign's auto-save. Overwrite or delete a save to make room."}
            </div>
          )}

          {statusMsg && <div className="text-xs font-semibold text-[#2e6b3f]">{statusMsg}</div>}

          {saves.length === 0 ? (
            <div className="parchment-inset p-4 text-xs text-[#695238]">No saved campaigns found yet.</div>
          ) : (
            <div className="space-y-2">
              {saves.map((m) => (
                <div key={m.slotId} className="parchment-inset p-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="text-sm font-bold" style={{ fontFamily: 'var(--font-display)' }}>{m.name}</div>
                    <div className="font-mono text-[11px] text-[#5c462e]">
                      {m.heroName} Lvl {m.heroLevel} · {m.settlementsOwned} holdings · {m.gold.toLocaleString()}g · Day {m.day}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button onClick={() => handleLoad(m.slotId)} className="btn-gold px-3 py-1.5 text-xs font-bold cursor-pointer">
                      Load
                    </button>
                    {currentState && !isAutoSave(m.slotId) && (
                      <button
                        onClick={() => (confirmOverwrite === m.slotId ? handleOverwrite(m) : setConfirmOverwrite(m.slotId))}
                        className={`${confirmOverwrite === m.slotId ? 'btn-crimson font-bold' : 'btn-medieval'} px-2.5 py-1.5 text-xs cursor-pointer`}
                      >
                        {confirmOverwrite === m.slotId ? 'Replace save?' : 'Overwrite'}
                      </button>
                    )}
                    {confirmDelete === m.slotId ? (
                      <button onClick={() => handleDelete(m.slotId)} className="btn-crimson px-2.5 py-1.5 text-xs font-bold cursor-pointer">
                        Confirm
                      </button>
                    ) : (
                      <button onClick={() => setConfirmDelete(m.slotId)} className="btn-medieval p-1.5 cursor-pointer" title="Delete save">
                        <Trash2 className="w-3.5 h-3.5 text-[#e07d70]" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
