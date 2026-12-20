import {
  Check,
  Music2,
  Play,
  RotateCcw,
  Scissors,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { ChangeEvent, useRef } from 'react';
import { PlaybackSnapshot } from '../utils/audioEngine';
import { ActiveSong, formatTimeSec } from '../utils/songLibrary';

interface SongPickerModalProps {
  isOpen: boolean;
  songs: ActiveSong[];
  activeSong: ActiveSong | null;
  isMuted: boolean;
  volume: number;
  snapshot: PlaybackSnapshot;
  onClose: () => void;
  onUploadSong: (file: File) => void;
  onSelectSong: (song: ActiveSong) => void;
  onDeleteSong: (id: string) => void;
  onUpdateTrim: (
    id: string,
    patch: Partial<Pick<ActiveSong, 'startSec' | 'clipDurationSec'>>
  ) => void;
  onToggleMute: () => void;
  onReplay: () => void;
  onVolumeChange: (vol: number) => void;
}

export function SongPickerModal({
  isOpen,
  songs,
  activeSong,
  isMuted,
  volume,
  snapshot,
  onClose,
  onUploadSong,
  onSelectSong,
  onDeleteSong,
  onUpdateTrim,
  onToggleMute,
  onReplay,
  onVolumeChange,
}: SongPickerModalProps) {
  const fileRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onUploadSong(file);
    e.target.value = '';
  };

  const maxStart = activeSong
    ? Math.max(0, Math.floor(activeSong.totalDurationSec - activeSong.clipDurationSec))
    : 0;
  const pct =
    snapshot.durationSec > 0
      ? Math.min(100, Math.max(0, (snapshot.elapsedSec / snapshot.durationSec) * 100))
      : 0;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/82 p-0 backdrop-blur-sm sm:items-center sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Choose Real Song"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-[520px] flex-col overflow-hidden rounded-t-2xl border border-[#E9C67B]/30 bg-[#141412] shadow-2xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <input
          ref={fileRef}
          type="file"
          accept="audio/*"
          onChange={handleFile}
          className="sr-only"
        />

        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E9C67B]/15 text-[#E9C67B]">
              <Music2 className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-[#F7F5F0]">
                Choose Your Song
              </h3>
              <p className="text-[11px] text-[#C4C0B6]">
                Only your chosen real song plays — no fake tune
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/12 text-[#C4C0B6] hover:bg-white/5 hover:text-white"
            aria-label="Close song chooser"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
          {/* Upload CTA */}
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-dashed border-[#E9C67B]/55 bg-[#1B1914] px-4 py-4 text-sm font-bold text-[#F4DA9E] transition-colors hover:border-[#E9C67B] hover:bg-[#242018]"
          >
            <Upload className="h-4 w-4" />
            Upload MP3 / M4A / WAV Song from Device
          </button>

          {/* Active Song Player & Trim */}
          {activeSong && (
            <div className="space-y-3 rounded-xl border border-[#E9C67B]/30 bg-[#1B1914] p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold tracking-wider text-[#E9C67B]">
                    ACTIVE SONG
                  </p>
                  <p className="truncate text-sm font-semibold text-white">{activeSong.name}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  {!isMuted && (
                    <button
                      type="button"
                      onClick={onReplay}
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-[#0B0B0A] text-[#E9C67B] hover:border-[#E9C67B]/60"
                      title="Replay from start point"
                      aria-label="Replay song"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onToggleMute}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold ${
                      isMuted
                        ? 'border border-[#E9C67B]/50 bg-[#0B0B0A] text-[#F4DA9E]'
                        : 'bg-[#E9C67B] text-[#12110E]'
                    }`}
                  >
                    {isMuted ? (
                      <>
                        <Play className="h-3.5 w-3.5 fill-current" />
                        Play
                      </>
                    ) : (
                      <>
                        <VolumeX className="h-3.5 w-3.5" />
                        Mute
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="flex items-center gap-2.5">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#D3A752] to-[#F4DA9E] transition-[width] duration-150 ease-linear"
                    style={{ width: `${isMuted ? 0 : pct}%` }}
                  />
                </div>
                <span className="shrink-0 font-mono text-[10px] text-[#C4C0B6] tabular-nums">
                  {formatTimeSec(isMuted ? 0 : snapshot.elapsedSec)} /{' '}
                  {formatTimeSec(activeSong.clipDurationSec)}
                </span>
              </div>

              {/* Start-second trim */}
              <div className="space-y-1.5 border-t border-white/10 pt-2.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="inline-flex items-center gap-1 font-semibold text-[#F4DA9E]">
                    <Scissors className="h-3 w-3" />
                    Start Point: {formatTimeSec(activeSong.startSec)}
                  </span>
                  <span className="font-mono text-[10px] text-[#C4C0B6]">
                    Total {formatTimeSec(activeSong.totalDurationSec)}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={maxStart}
                  step={1}
                  value={Math.min(activeSong.startSec, maxStart)}
                  disabled={maxStart <= 0}
                  onChange={(e) =>
                    onUpdateTrim(activeSong.id, { startSec: Number(e.target.value) })
                  }
                  className="w-full accent-[#E9C67B]"
                />
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] text-[#C4C0B6]">Clip length:</span>
                    {([10, 12, 15] as const).map((sec) => (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => onUpdateTrim(activeSong.id, { clipDurationSec: sec })}
                        className={`cursor-pointer rounded px-2.5 py-0.5 font-mono text-[11px] font-bold ${
                          activeSong.clipDurationSec === sec
                            ? 'bg-[#E9C67B] text-[#12110E]'
                            : 'border border-white/12 bg-[#0B0B0A] text-[#C4C0B6]'
                        }`}
                      >
                        {sec}s
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <Volume2 className="h-3.5 w-3.5 text-[#C4C0B6]" />
                    <input
                      type="range"
                      min={0.05}
                      max={1}
                      step={0.05}
                      value={volume}
                      onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                      aria-label="Volume"
                      className="w-20 accent-[#E9C67B]"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Saved Song Library */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold text-[#F7F5F0]">
                My Songs Library ({songs.length})
              </span>
              <span className="text-[10px] text-[#C4C0B6]">Saved in this browser</span>
            </div>

            {songs.length === 0 ? (
              <div className="rounded-xl border border-white/10 bg-[#0F0F0D] px-4 py-7 text-center">
                <Music2 className="mx-auto mb-2 h-6 w-6 text-[#E9C67B]/70" />
                <p className="text-sm font-semibold text-[#F7F5F0]">No song added yet</p>
                <p className="mt-1 text-xs text-[#C4C0B6]">
                  Upload your favorite Hanuman Chalisa, bhajan, or festival MP3 above. It will stay saved here for every template and Status Video!
                </p>
              </div>
            ) : (
              <div className="space-y-1.5">
                {songs.map((song) => {
                  const isActive = activeSong?.id === song.id;
                  return (
                    <div
                      key={song.id}
                      className={`flex items-center gap-2 rounded-lg border px-3 py-2.5 transition-colors ${
                        isActive
                          ? 'border-[#E9C67B] bg-[#E9C67B]/14'
                          : 'border-white/8 bg-[#0F0F0D] hover:border-white/25'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectSong(song)}
                        className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 text-left"
                      >
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                            isActive
                              ? 'bg-[#E9C67B] text-[#12110E]'
                              : 'bg-white/10 text-[#F4DA9E]'
                          }`}
                        >
                          {isActive ? (
                            <Check className="h-3.5 w-3.5" />
                          ) : (
                            <Play className="h-3 w-3 fill-current" />
                          )}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-xs font-semibold text-white">
                            {song.name}
                          </div>
                          <div className="font-mono text-[10px] text-[#C4C0B6]">
                            Starts {formatTimeSec(song.startSec)} · {song.clipDurationSec}s clip
                          </div>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSong(song.id)}
                        className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-[#C4C0B6] hover:bg-red-500/15 hover:text-red-300"
                        aria-label={`Delete ${song.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
