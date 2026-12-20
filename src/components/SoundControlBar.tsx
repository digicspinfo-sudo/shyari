import { ChevronDown, Music2, VolumeX } from 'lucide-react';
import { useState } from 'react';
import { HANUMAN_SONGS, SoundTrack } from '../data/soundTracks';

interface SoundControlBarProps {
  track: SoundTrack;
  suggestedTracks: SoundTrack[];
  isMuted: boolean;
  volume: number;
  isHanumanContext: boolean;
  onToggleMute: () => void;
  onSelectTrack: (track: SoundTrack) => void;
  onVolumeChange: (vol: number) => void;
}

export function SoundControlBar({
  track,
  suggestedTracks,
  isMuted,
  volume,
  isHanumanContext,
  onToggleMute,
  onSelectTrack,
  onVolumeChange,
}: SoundControlBarProps) {
  const [listOpen, setListOpen] = useState(false);
  const [showAllHanuman, setShowAllHanuman] = useState(isHanumanContext);

  const displayedList = showAllHanuman ? HANUMAN_SONGS : suggestedTracks;

  return (
    <div className="border-t border-white/10 bg-[#10100E] px-4 py-2.5 sm:px-5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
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

          <button
            type="button"
            onClick={() => setListOpen((prev) => !prev)}
            className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-lg border border-white/10 bg-[#181713] px-2.5 py-1.5 text-left hover:border-[#E9C67B]/40"
          >
            <Music2 className="h-3.5 w-3.5 shrink-0 text-[#E9C67B]" />
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-semibold text-white">{track.title}</div>
              <div className="truncate text-[10px] text-[#C4C0B6]">
                {isMuted ? 'Muted by default · Tap Unmute to play' : track.subtitle}
              </div>
            </div>
            <ChevronDown
              className={`h-3.5 w-3.5 shrink-0 text-[#C4C0B6] transition-transform ${
                listOpen ? 'rotate-180' : ''
              }`}
            />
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
            <span className="text-[10px] text-[#C4C0B6]">Default muted until Unmute</span>
          </div>

          <div className="grid max-h-44 grid-cols-1 gap-1 overflow-y-auto pr-1 sm:grid-cols-2">
            {displayedList.map((item) => {
              const active = item.id === track.id;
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
                    <div className="truncate text-[10px] text-[#C4C0B6]">{item.subtitle}</div>
                  </div>
                  {active && (
                    <span className="shrink-0 text-[10px] font-bold text-[#E9C67B]">
                      {isMuted ? 'Selected' : 'Playing'}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
