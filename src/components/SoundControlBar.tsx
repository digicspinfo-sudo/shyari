import {
  ChevronDown,
  Music2,
  Play,
  RotateCcw,
  Scissors,
  Trash2,
  Upload,
  VolumeX,
} from 'lucide-react';
import { ChangeEvent, useRef, useState } from 'react';
import { PlaybackSnapshot } from '../utils/audioEngine';
import { ActiveSong, formatTimeSec } from '../utils/songLibrary';

interface SoundControlBarProps {
  songs: ActiveSong[];
  activeSong: ActiveSong | null;
  isMuted: boolean;
  volume: number;
  snapshot: PlaybackSnapshot;
  onToggleMute: () => void;
  onSelectSong: (song: ActiveSong) => void;
  onUploadSong: (file: File) => void;
  onUpdateTrim: (
    id: string,
    patch: Partial<Pick<ActiveSong, 'startSec' | 'clipDurationSec'>>
  ) => void;
  onDeleteSong: (id: string) => void;
  onVolumeChange: (vol: number) => void;
  onReplay: () => void;
}

export function SoundControlBar({
  songs,
  activeSong,
  isMuted,
  volume,
  snapshot,
  onToggleMute,
  onSelectSong,
  onUploadSong,
  onUpdateTrim,
  onDeleteSong,
  onVolumeChange,
  onReplay,
}: SoundControlBarProps) {
  const [listOpen, setListOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const progressPct =
    snapshot.durationSec > 0
      ? Math.min(100, Math.max(0, (snapshot.elapsedSec / snapshot.durationSec) * 100))
      : 0;

  const maxStart = activeSong
    ? Math.max(0, Math.floor(activeSong.totalDurationSec - activeSong.clipDurationSec))
    : 0;

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onUploadSong(file);
    e.target.value = '';
  };

  return (
    <div className="border-t border-white/10 bg-[#10100E] px-4 py-2.5 sm:px-5">
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        onChange={handleFileChange}
        className="sr-only"
      />

      {/* Primary Transport Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <button
            type="button"
            onClick={activeSong ? onToggleMute : () => fileInputRef.current?.click()}
            className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
              !activeSong || isMuted
                ? 'border border-[#E9C67B]/45 bg-[#1E1C16] text-[#F4DA9E] hover:bg-[#2A261B]'
                : 'bg-[#E9C67B] text-[#12110E] hover:opacity-92'
            }`}
            aria-label={
              !activeSong
                ? 'Choose a song file to play'
                : isMuted
                  ? 'Play selected song'
                  : 'Mute song'
            }
          >
            {!activeSong ? (
              <>
                <Upload className="h-3.5 w-3.5" />
                Add Song
              </>
            ) : isMuted ? (
              <>
                <VolumeX className="h-3.5 w-3.5" />
                Unmute
              </>
            ) : (
              <>
                <span className="inline-flex h-3.5 items-end gap-[2px]" aria-hidden="true">
                  <span className="animate-eq-bar h-full w-[2.5px] rounded-full bg-[#12110E]" />
                  <span
                    className="animate-eq-bar h-full w-[2.5px] rounded-full bg-[#12110E]"
                    style={{ animationDelay: '0.18s' }}
                  />
                  <span
                    className="animate-eq-bar h-full w-[2.5px] rounded-full bg-[#12110E]"
                    style={{ animationDelay: '0.36s' }}
                  />
                </span>
                Playing
              </>
            )}
          </button>

          {activeSong && !isMuted && (
            <button
              type="button"
              onClick={onReplay}
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-white/12 bg-[#181713] text-[#E9C67B] transition-colors hover:border-[#E9C67B]/50 hover:bg-[#23211B]"
              title="Replay song from start point"
              aria-label="Replay song from start point"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setListOpen((prev) => !prev)}
            className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-lg border border-white/10 bg-[#181713] px-2.5 py-1.5 text-left hover:border-[#E9C67B]/40"
          >
            <Music2 className="h-3.5 w-3.5 shrink-0 text-[#E9C67B]" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-xs font-semibold text-white">
                  {activeSong ? activeSong.name : 'No song selected'}
                </span>
                {activeSong && (
                  <span className="shrink-0 font-mono text-[10px] font-semibold text-[#E9C67B] tabular-nums">
                    {activeSong.clipDurationSec}s
                  </span>
                )}
              </div>
              <div className="truncate text-[10px] text-[#C4C0B6]">
                {activeSong
                  ? isMuted
                    ? `Muted · Starts at ${formatTimeSec(activeSong.startSec)} (Tap Unmute)`
                    : `Playing your song · Starts ${formatTimeSec(activeSong.startSec)}`
                  : 'Upload MP3/M4A/WAV · Only your song plays'}
              </div>
            </div>
            <ChevronDown
              className={`h-3.5 w-3.5 shrink-0 text-[#C4C0B6] transition-transform ${
                listOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {activeSong && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg border border-white/12 bg-[#181713] px-2.5 py-1.5 text-[11px] font-semibold text-[#F4DA9E] transition-colors hover:border-[#E9C67B]/50 hover:bg-[#23211B]"
              title="Upload another MP3 song"
            >
              <Upload className="h-3 w-3" />
              <span className="hidden sm:inline">Upload</span>
            </button>
          )}
        </div>

        {activeSong && (
          <div className="hidden items-center gap-2 sm:flex">
            <input
              type="range"
              min={0.05}
              max={1}
              step={0.05}
              value={volume}
              onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
              aria-label="Song volume"
              className="w-20 accent-[#E9C67B]"
            />
            <span className="w-8 text-right font-mono text-[10px] text-[#C4C0B6] tabular-nums">
              {Math.round(volume * 100)}%
            </span>
          </div>
        )}
      </div>

      {/* Progress bar when a song is selected */}
      {activeSong && (
        <div className="mt-2 flex items-center gap-2.5">
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#D3A752] to-[#F4DA9E] transition-[width] duration-150 ease-linear"
              style={{ width: `${isMuted ? 0 : progressPct}%` }}
            />
          </div>
          <span className="shrink-0 font-mono text-[10px] text-[#C4C0B6] tabular-nums">
            {formatTimeSec(isMuted ? 0 : snapshot.elapsedSec)} /{' '}
            {formatTimeSec(activeSong.clipDurationSec)}
          </span>
        </div>
      )}

      {/* Expandable Library + Trim Drawer */}
      {listOpen && (
        <div className="mt-2.5 space-y-2.5 rounded-xl border border-white/10 bg-[#161512] p-3">
          {activeSong && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E9C67B]/25 bg-[#1B1914] px-3 py-2">
              <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#F4DA9E]">
                  <Scissors className="h-3 w-3" />
                  Start {formatTimeSec(activeSong.startSec)}
                </span>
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
                  className="min-w-[100px] flex-1 accent-[#E9C67B]"
                />
              </div>
              <div className="flex items-center gap-1">
                {([10, 12, 15] as const).map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => onUpdateTrim(activeSong.id, { clipDurationSec: sec })}
                    className={`cursor-pointer rounded px-2 py-0.5 font-mono text-[10px] font-bold ${
                      activeSong.clipDurationSec === sec
                        ? 'bg-[#E9C67B] text-[#12110E]'
                        : 'border border-white/10 bg-[#0B0B0A] text-[#C4C0B6]'
                    }`}
                  >
                    {sec}s
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-[#F7F5F0]">
              My Songs ({songs.length})
            </span>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-bold text-[#E9C67B] hover:underline"
            >
              <Upload className="h-3 w-3" />
              Add MP3 / Song
            </button>
          </div>

          {songs.length === 0 ? (
            <p className="py-2 text-center text-[11px] text-[#C4C0B6]">
              No songs added yet. Upload an MP3/M4A/WAV file — synthetic tunes have been removed.
            </p>
          ) : (
            <div className="grid max-h-36 grid-cols-1 gap-1 overflow-y-auto pr-1 sm:grid-cols-2">
              {songs.map((song) => {
                const active = activeSong?.id === song.id;
                return (
                  <div
                    key={song.id}
                    className={`flex items-center gap-1.5 rounded-lg border px-2 py-1.5 ${
                      active
                        ? 'border-[#E9C67B] bg-[#E9C67B]/15 text-white'
                        : 'border-white/8 bg-[#0F0F0D] text-[#D6D2C9] hover:border-white/25'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectSong(song)}
                      className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left"
                    >
                      <Play className="h-3 w-3 shrink-0 text-[#E9C67B]" />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[11px] font-semibold">{song.name}</div>
                        <div className="font-mono text-[9.5px] text-[#C4C0B6]">
                          {formatTimeSec(song.startSec)} · {song.clipDurationSec}s
                        </div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteSong(song.id)}
                      className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded text-[#C4C0B6] hover:bg-red-500/15 hover:text-red-300"
                      aria-label={`Delete ${song.name}`}
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
