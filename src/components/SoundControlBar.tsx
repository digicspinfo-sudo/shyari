import {
  ChevronDown,
  Music2,
  RotateCcw,
  Scissors,
  Trash2,
  Upload,
  VolumeX,
} from 'lucide-react';
import { ChangeEvent, useRef, useState } from 'react';
import { HANUMAN_SONGS, SoundTrack } from '../data/soundTracks';
import { CustomAudioClip, PlaybackSnapshot } from '../utils/audioEngine';

interface SoundControlBarProps {
  track: SoundTrack;
  suggestedTracks: SoundTrack[];
  isMuted: boolean;
  volume: number;
  isHanumanContext: boolean;
  snapshot: PlaybackSnapshot;
  customClip: CustomAudioClip | null;
  onToggleMute: () => void;
  onSelectTrack: (track: SoundTrack) => void;
  onVolumeChange: (vol: number) => void;
  onReplay: () => void;
  onUploadCustomAudio: (file: File) => void;
  onUpdateCustomClip: (patch: Partial<Pick<CustomAudioClip, 'startSec' | 'clipDurationSec'>>) => void;
  onClearCustomClip: () => void;
}

function formatSec(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem.toString().padStart(2, '0')}`;
}

export function SoundControlBar({
  track,
  suggestedTracks,
  isMuted,
  volume,
  isHanumanContext,
  snapshot,
  customClip,
  onToggleMute,
  onSelectTrack,
  onVolumeChange,
  onReplay,
  onUploadCustomAudio,
  onUpdateCustomClip,
  onClearCustomClip,
}: SoundControlBarProps) {
  const [listOpen, setListOpen] = useState(false);
  const [showAllHanuman, setShowAllHanuman] = useState(isHanumanContext);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const displayedList = showAllHanuman ? HANUMAN_SONGS : suggestedTracks;
  const activeDuration = customClip ? customClip.clipDurationSec : track.durationSec;
  const progressPct =
    snapshot.durationSec > 0
      ? Math.min(100, Math.max(0, (snapshot.elapsedSec / snapshot.durationSec) * 100))
      : 0;

  const maxStart = customClip
    ? Math.max(0, Math.floor(customClip.totalDurationSec - customClip.clipDurationSec))
    : 0;

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onUploadCustomAudio(file);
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
            onClick={onToggleMute}
            className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
              isMuted
                ? 'border border-[#E9C67B]/45 bg-[#1E1C16] text-[#F4DA9E] hover:bg-[#2A261B]'
                : 'bg-[#E9C67B] text-[#12110E] hover:opacity-92'
            }`}
            aria-label={isMuted ? 'Unmute background sound' : 'Mute background sound'}
          >
            {isMuted ? (
              <VolumeX className="h-3.5 w-3.5" />
            ) : (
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
            )}
            {isMuted ? 'Unmute' : 'Playing'}
          </button>

          {!isMuted && (
            <button
              type="button"
              onClick={onReplay}
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-white/12 bg-[#181713] text-[#E9C67B] transition-colors hover:border-[#E9C67B]/50 hover:bg-[#23211B]"
              title="Replay viral hook from start"
              aria-label="Replay hook from start"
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
                  {customClip ? customClip.name : track.title}
                </span>
                <span className="shrink-0 font-mono text-[10px] font-semibold text-[#E9C67B] tabular-nums">
                  {activeDuration}s
                </span>
              </div>
              <div className="truncate text-[10px] text-[#C4C0B6]">
                {isMuted
                  ? customClip
                    ? `Custom hook ready · Starts ${formatSec(customClip.startSec)}`
                    : `Muted · ${track.hookLine}`
                  : snapshot.lyricCue || (customClip ? customClip.name : track.hookLine)}
              </div>
            </div>
            <ChevronDown
              className={`h-3.5 w-3.5 shrink-0 text-[#C4C0B6] transition-transform ${
                listOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg border border-white/12 bg-[#181713] px-2.5 py-1.5 text-[11px] font-semibold text-[#F4DA9E] transition-colors hover:border-[#E9C67B]/50 hover:bg-[#23211B]"
            title="Upload your own MP3 song & pick exact 10–15s famous point"
          >
            <Upload className="h-3 w-3" />
            <span className="hidden sm:inline">Upload MP3</span>
          </button>
        </div>

        <div className="hidden items-center gap-2 sm:flex">
          <input
            type="range"
            min={0.05}
            max={1}
            step={0.05}
            value={volume}
            onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
            aria-label="Sound volume"
            className="w-20 accent-[#E9C67B]"
          />
          <span className="w-8 text-right font-mono text-[10px] text-[#C4C0B6] tabular-nums">
            {Math.round(volume * 100)}%
          </span>
        </div>
      </div>

      {/* Live 10–15s Hook Progress Bar & Synced Lyric Line */}
      <div className="mt-2 flex items-center gap-2.5">
        <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#D3A752] to-[#F4DA9E] transition-[width] duration-150 ease-linear"
            style={{ width: `${isMuted ? 0 : progressPct}%` }}
          />
        </div>
        <span className="shrink-0 font-mono text-[10px] text-[#C4C0B6] tabular-nums">
          {formatSec(isMuted ? 0 : snapshot.elapsedSec)} / {formatSec(activeDuration)}
        </span>
      </div>

      {/* Custom MP3 Trim Strip when active */}
      {customClip && (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E9C67B]/30 bg-[#1B1914] px-3 py-2">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#F4DA9E]">
              <Scissors className="h-3 w-3" />
              Start {formatSec(customClip.startSec)}
            </span>
            <input
              type="range"
              min={0}
              max={maxStart}
              step={1}
              value={Math.min(customClip.startSec, maxStart)}
              onChange={(e) => onUpdateCustomClip({ startSec: Number(e.target.value) })}
              disabled={maxStart <= 0}
              aria-label="Song start point in seconds"
              className="min-w-[100px] flex-1 accent-[#E9C67B]"
            />
          </div>
          <div className="flex items-center gap-1.5">
            {([10, 12, 15] as const).map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => onUpdateCustomClip({ clipDurationSec: sec })}
                className={`cursor-pointer rounded px-2 py-0.5 font-mono text-[10px] font-bold ${
                  customClip.clipDurationSec === sec
                    ? 'bg-[#E9C67B] text-[#12110E]'
                    : 'border border-white/10 bg-[#0B0B0A] text-[#C4C0B6]'
                }`}
              >
                {sec}s
              </button>
            ))}
            <button
              type="button"
              onClick={onClearCustomClip}
              className="ml-1 inline-flex cursor-pointer items-center gap-1 rounded border border-white/12 px-2 py-0.5 text-[10px] font-medium text-[#C4C0B6] hover:border-red-400/50 hover:text-red-300"
              aria-label="Remove uploaded audio"
            >
              <Trash2 className="h-3 w-3" />
              Remove
            </button>
          </div>
        </div>
      )}

      {/* Expandable Track Picker */}
      {listOpen && (
        <div className="mt-2.5 rounded-xl border border-white/10 bg-[#161512] p-2.5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1 rounded-lg bg-[#0B0B0A] p-0.5">
              <button
                type="button"
                onClick={() => setShowAllHanuman(false)}
                className={`cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-semibold ${
                  !showAllHanuman ? 'bg-[#E9C67B] text-[#12110E]' : 'text-[#C4C0B6]'
                }`}
              >
                Matching ({suggestedTracks.length})
              </button>
              <button
                type="button"
                onClick={() => setShowAllHanuman(true)}
                className={`cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-semibold ${
                  showAllHanuman ? 'bg-[#E9C67B] text-[#12110E]' : 'text-[#C4C0B6]'
                }`}
              >
                Hanuman Ji (20 Songs)
              </button>
            </div>
            <span className="text-[10px] text-[#C4C0B6]">10–15s famous hook points</span>
          </div>

          <div className="grid max-h-48 grid-cols-1 gap-1 overflow-y-auto pr-1 sm:grid-cols-2">
            {displayedList.map((item) => {
              const active = !customClip && item.id === track.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTrack(item)}
                  className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-left transition-colors ${
                    active
                      ? 'border-[#E9C67B] bg-[#E9C67B]/15 text-white'
                      : 'border-white/5 bg-[#0F0F0D] text-[#D6D2C9] hover:border-white/20'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="truncate text-xs font-medium">{item.title}</div>
                    <div className="truncate text-[10px] text-[#C4C0B6]">{item.hookLine}</div>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="font-mono text-[10px] font-semibold text-[#E9C67B] tabular-nums">
                      {item.durationLabel}
                    </div>
                    {active && (
                      <div className="text-[9px] font-bold text-[#F4DA9E]">
                        {isMuted ? 'Ready' : 'On'}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
