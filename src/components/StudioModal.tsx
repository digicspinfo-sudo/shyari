import {
  AlignCenter,
  AlignLeft,
  Bookmark,
  Building2,
  Check,
  Copy,
  Download,
  Film,
  ImagePlus,
  Lock,
  Music2,
  RotateCcw,
  Scissors,
  Share2,
  Sparkles,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { ChangeEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  HANUMAN_SONGS,
  SoundTrack,
  getDefaultTrackForTemplate,
  getSuggestedTracks,
} from '../data/soundTracks';
import { ACCENT_SWATCHES, BACKGROUNDS, FRAME_STYLES } from '../data/templates';
import {
  AspectRatioId,
  FrameStyleId,
  ProfileMode,
  StudioConfig,
  UserProfile,
} from '../types';
import {
  CustomAudioClip,
  PlaybackSnapshot,
  audioEngine,
} from '../utils/audioEngine';
import {
  exportCanvasAsPngBlob,
  getCanvasDimensions,
  isAnimatedTheme,
  recordAnimatedStatusVideo,
  renderFrameToCanvas,
  slugifyFilename,
} from '../utils/canvasRenderer';
import { readImageFileAsDataUrl } from '../utils/storage';
import { SoundControlBar } from './SoundControlBar';

interface StudioModalProps {
  isOpen: boolean;
  config: StudioConfig;
  profile: UserProfile;
  isSaved: boolean;
  onChange: (next: StudioConfig) => void;
  onProfileChange: (next: UserProfile) => void;
  onSave: (config: StudioConfig) => void;
  onClose: () => void;
  onNotify: (message: string) => void;
}

const RATIOS: { id: AspectRatioId; label: string; sub: string }[] = [
  { id: '9:16', label: '9:16', sub: 'Status' },
  { id: '4:5', label: '4:5', sub: 'Portrait' },
  { id: '1:1', label: '1:1', sub: 'Square' },
];

export function StudioModal({
  isOpen,
  config,
  profile,
  isSaved,
  onChange,
  onProfileChange,
  onSave,
  onClose,
  onNotify,
}: StudioModalProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bgUploadRef = useRef<HTMLInputElement>(null);
  const soundUploadRef = useRef<HTMLInputElement>(null);
  const effectiveMode: ProfileMode = config.modeOverride ?? profile.mode;
  const canEditTemplate = effectiveMode === 'business';

  const [activeTab, setActiveTab] = useState<'text' | 'design' | 'sound' | 'identity'>(
    canEditTemplate ? 'text' : 'sound'
  );
  const [exporting, setExporting] = useState(false);
  const [recordingPct, setRecordingPct] = useState<number | null>(null);
  const [copiedText, setCopiedText] = useState(false);
  const [animateStatus, setAnimateStatus] = useState(() =>
    isAnimatedTheme(config.category, config.theme)
  );

  // Sound state — strictly MUTED by default until user clicks Unmute!
  const [isMuted, setIsMuted] = useState(true);
  const [volume, setVolume] = useState(0.85);
  const [selectedTrack, setSelectedTrack] = useState<SoundTrack>(() =>
    getDefaultTrackForTemplate(config.category, config.theme)
  );
  const [customClip, setCustomClip] = useState<CustomAudioClip | null>(null);
  const [playbackSnap, setPlaybackSnap] = useState<PlaybackSnapshot>(() => {
    const initial = getDefaultTrackForTemplate(config.category, config.theme);
    return {
      isPlaying: false,
      elapsedSec: 0,
      durationSec: initial.durationSec,
      lyricCue: initial.hookLine,
      isCustomAudio: false,
    };
  });

  const dims = getCanvasDimensions(config.aspectRatio);
  const suggestedTracks = useMemo(
    () => getSuggestedTracks(config.category, config.theme),
    [config.category, config.theme]
  );
  const isHanumanContext = config.theme === 'hanuman';
  const activeClipDuration = customClip ? customClip.clipDurationSec : selectedTrack.durationSec;

  // Sync default matching sound & animation whenever a new template is opened, keeping sound muted by default
  useEffect(() => {
    if (!isOpen) return;
    const defaultTrack = getDefaultTrackForTemplate(config.category, config.theme);
    setSelectedTrack(defaultTrack);
    setCustomClip(null);
    audioEngine.setCustomClip(null);
    setIsMuted(true);
    audioEngine.setMuted(true, defaultTrack);
    audioEngine.setVolume(0.85);
    setVolume(0.85);
    setPlaybackSnap({
      isPlaying: false,
      elapsedSec: 0,
      durationSec: defaultTrack.durationSec,
      lyricCue: defaultTrack.hookLine,
      isCustomAudio: false,
    });
    setAnimateStatus(isAnimatedTheme(config.category, config.theme));
    setActiveTab((config.modeOverride ?? profile.mode) === 'business' ? 'text' : 'sound');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, config.templateId]);

  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) {
      audioEngine.stopAll();
      return;
    }
    const unsub = audioEngine.subscribe((snap) => {
      setPlaybackSnap(snap);
    });
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        audioEngine.stopAll();
        onCloseRef.current();
      }
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      unsub();
      audioEngine.stopAll();
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !canvasRef.current) return;
    const canvas = canvasRef.current;

    if (!animateStatus) {
      void renderFrameToCanvas(canvas, config, profile);
      return;
    }

    let active = true;
    let rafId = 0;
    const startMs = performance.now();

    const tick = (now: number) => {
      if (!active) return;
      const tSec = (now - startMs) / 1000;
      void renderFrameToCanvas(canvas, config, profile, tSec);
      rafId = requestAnimationFrame(tick);
    };

    void renderFrameToCanvas(canvas, config, profile, 0).then(() => {
      if (active) rafId = requestAnimationFrame(tick);
    });

    return () => {
      active = false;
      cancelAnimationFrame(rafId);
    };
  }, [isOpen, config, profile, animateStatus]);

  if (!isOpen) return null;

  const handleDownloadVideo = async () => {
    setExporting(true);
    setRecordingPct(0);
    const recSeconds = activeClipDuration;
    try {
      // Restart hook from beginning when recording with sound so video starts right at the viral point
      if (!isMuted) {
        audioEngine.replayFromStart();
      }
      const result = await recordAnimatedStatusVideo(config, profile, recSeconds, (pct) =>
        setRecordingPct(pct)
      );
      if (!result) {
        onNotify('Animated video recording is not supported on this browser — use Download PNG.');
        return;
      }
      const url = URL.createObjectURL(result.blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${slugifyFilename(config.title)}-${recSeconds}s-status.${result.ext}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1200);
      onNotify(
        isMuted
          ? `Downloaded ${recSeconds}s animated status video (.${result.ext})!`
          : `Downloaded ${recSeconds}s status video with hook sound (.${result.ext})!`
      );
    } catch {
      onNotify('Could not export status video. Please try Download PNG.');
    } finally {
      setRecordingPct(null);
      setExporting(false);
    }
  };

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    audioEngine.setMuted(nextMuted, selectedTrack);
    onNotify(
      nextMuted
        ? 'Sound muted.'
        : `Playing ${activeClipDuration}s hook: ${customClip ? customClip.name : selectedTrack.title}`
    );
  };

  const handleReplay = () => {
    audioEngine.replayFromStart();
  };

  const handleSelectTrack = (track: SoundTrack) => {
    setCustomClip(null);
    setSelectedTrack(track);
    if (!isMuted) {
      audioEngine.playTrack(track);
      onNotify(`Now playing ${track.durationLabel}: ${track.title}`);
    } else {
      audioEngine.setCustomClip(null);
      audioEngine.setMuted(true, track);
      onNotify(`Selected: ${track.title} (tap Unmute to listen)`);
    }
  };

  const handleUploadCustomAudio = (file: File) => {
    if (!file.type.startsWith('audio/')) {
      onNotify('Please select an MP3, WAV, or M4A audio file.');
      return;
    }
    const url = URL.createObjectURL(file);
    const probe = new Audio();
    probe.preload = 'metadata';
    probe.src = url;
    const finalize = (totalSec: number) => {
      const safeTotal = Number.isFinite(totalSec) && totalSec > 0 ? totalSec : 30;
      const defaultDur: 10 | 12 | 15 = safeTotal >= 12 ? 12 : 10;
      const clip: CustomAudioClip = {
        file,
        url,
        name: file.name.replace(/\.[^.]+$/, ''),
        totalDurationSec: safeTotal,
        startSec: 0,
        clipDurationSec: defaultDur,
      };
      setCustomClip(clip);
      audioEngine.setCustomClip(clip);
      setPlaybackSnap({
        isPlaying: !isMuted,
        elapsedSec: 0,
        durationSec: defaultDur,
        lyricCue: clip.name,
        isCustomAudio: true,
      });
      onNotify(
        isMuted
          ? `Loaded "${clip.name}" — trim start point & tap Unmute.`
          : `Playing ${defaultDur}s clip from "${clip.name}".`
      );
    };
    probe.onloadedmetadata = () => finalize(probe.duration);
    probe.onerror = () => {
      URL.revokeObjectURL(url);
      onNotify('Could not read audio file duration. Try another MP3.');
    };
  };

  const handleUpdateCustomClip = (
    patch: Partial<Pick<CustomAudioClip, 'startSec' | 'clipDurationSec'>>
  ) => {
    setCustomClip((prev) => {
      if (!prev) return null;
      const nextDur = patch.clipDurationSec ?? prev.clipDurationSec;
      const maxStart = Math.max(0, Math.floor(prev.totalDurationSec - nextDur));
      const nextStart = Math.max(0, Math.min(maxStart, patch.startSec ?? prev.startSec));
      const next: CustomAudioClip = {
        ...prev,
        startSec: nextStart,
        clipDurationSec: nextDur,
      };
      audioEngine.setCustomClip(next);
      return next;
    });
  };

  const handleClearCustomClip = () => {
    setCustomClip(null);
    audioEngine.setCustomClip(null);
    setPlaybackSnap({
      isPlaying: !isMuted,
      elapsedSec: 0,
      durationSec: selectedTrack.durationSec,
      lyricCue: selectedTrack.hookLine,
      isCustomAudio: false,
    });
    onNotify(`Returned to built-in track: ${selectedTrack.title}`);
  };

  const handleVolumeChange = (nextVol: number) => {
    setVolume(nextVol);
    audioEngine.setVolume(nextVol);
  };

  const handleSwitchToBusiness = () => {
    onChange({ ...config, modeOverride: 'business', frameStyle: 'business-strip' });
    onProfileChange({ ...profile, mode: 'business', defaultFrameStyle: 'business-strip' });
    onNotify('Business mode enabled — full template editing unlocked.');
  };

  const handleDownload = async () => {
    setExporting(true);
    try {
      const blob = await exportCanvasAsPngBlob(config, profile);
      if (!blob) throw new Error('Export failed');
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${slugifyFilename(config.title)}-${config.aspectRatio.replace(':', 'x')}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      onNotify(`Downloaded ${dims.width}×${dims.height} PNG.`);
    } catch {
      onNotify('Could not export image. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  const handleCopyImage = async () => {
    setExporting(true);
    try {
      const blob = await exportCanvasAsPngBlob(config, profile);
      if (!blob) throw new Error('Export failed');
      if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        onNotify('Frame image copied to clipboard.');
      } else {
        await handleDownload();
      }
    } catch {
      onNotify('Clipboard copy unavailable — use Download PNG.');
    } finally {
      setExporting(false);
    }
  };

  const handleCopyText = async () => {
    const author =
      effectiveMode === 'business' ? profile.businessName || profile.name : profile.name;
    const text = `${config.lines}\n\n— ${author}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedText(true);
      onNotify('Text copied to clipboard.');
      setTimeout(() => setCopiedText(false), 1800);
    } catch {
      onNotify('Could not copy text.');
    }
  };

  const handleShare = async () => {
    setExporting(true);
    try {
      const blob = await exportCanvasAsPngBlob(config, profile);
      const author =
        effectiveMode === 'business' ? profile.businessName || profile.name : profile.name;
      const shareText = `${config.lines}\n\n— ${author}`;

      if (blob && typeof navigator.share === 'function') {
        const file = new File([blob], `${slugifyFilename(config.title)}.png`, {
          type: 'image/png',
        });
        const canShareFiles =
          typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] });
        if (canShareFiles) {
          await navigator.share({ files: [file], title: config.title, text: shareText });
          onNotify('Shared successfully.');
          return;
        }
        await navigator.share({ title: config.title, text: shareText });
        return;
      }

      if (blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${slugifyFilename(config.title)}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText);
      }
      onNotify('PNG downloaded and caption copied — ready to share.');
    } catch {
      // cancelled
    } finally {
      setExporting(false);
    }
  };

  const handleCustomBgUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readImageFileAsDataUrl(file, 1440);
      onChange({
        ...config,
        customBgUrl: dataUrl,
        scrimOpacity: Math.max(0.45, config.scrimOpacity),
      });
      onNotify('Custom background photo applied.');
    } catch {
      onNotify('Please upload a valid image file.');
    } finally {
      e.target.value = '';
    }
  };

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
    `${config.lines}\n\n— ${
      effectiveMode === 'business' ? profile.businessName || profile.name : profile.name
    }`
  )}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/84 p-0 backdrop-blur-sm sm:items-center sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Frame Studio Editor"
      onClick={onClose}
    >
      <div
        className="flex h-[96vh] w-full max-w-[1160px] flex-col overflow-y-auto rounded-t-2xl border border-[#E9C67B]/25 bg-[#141412] shadow-2xl sm:h-auto sm:max-h-[92vh] sm:rounded-2xl lg:h-[86vh] lg:flex-row lg:overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left: Live High-Res Canvas Stage */}
        <div className="flex flex-1 flex-col bg-[#0B0B0A] lg:min-w-0">
          <div className="flex items-center justify-between gap-4 border-b border-white/8 bg-[#141412] px-5 py-3.5">
            <div className="min-w-0">
              <h3 className="font-display truncate text-lg font-bold text-[#F7F5F0]">
                {config.title || 'Custom Frame'}
              </h3>
              <p className="font-mono text-[11px] text-[#C4C0B6] tabular-nums">
                {dims.width} × {dims.height} px · {config.aspectRatio}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAnimateStatus((prev) => !prev)}
                className={`inline-flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  animateStatus
                    ? 'border-[#E9C67B] bg-[#E9C67B]/18 text-[#F4DA9E]'
                    : 'border-white/15 bg-[#1C1B18] text-[#C4C0B6] hover:text-white'
                }`}
                title="Toggle divine animated aura & sparks"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{animateStatus ? 'Animated' : 'Still'}</span>
              </button>
              <button
                type="button"
                onClick={() => onSave(config)}
                className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors duration-150 ${
                  isSaved
                    ? 'border-[#E0BA6F] bg-[#E0BA6F] text-[#12110E]'
                    : 'border-white/15 bg-[#1C1B18] text-[#F7F5F0] hover:border-[#E0BA6F]/50'
                }`}
              >
                <Bookmark className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`} />
                {isSaved ? 'Saved' : 'Save'}
              </button>
              <button
                type="button"
                onClick={() => {
                  audioEngine.stopAll();
                  onClose();
                }}
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/12 text-[#C4C0B6] hover:bg-white/5 hover:text-white lg:hidden"
                aria-label="Close studio"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex min-h-[220px] flex-1 items-center justify-center overflow-auto px-4 py-4 sm:min-h-[270px] sm:p-6">
            <canvas
              ref={canvasRef}
              className="max-h-[36vh] w-auto max-w-full rounded-xl shadow-[0_24px_60px_rgba(0,0,0,0.7)] sm:max-h-[46vh] lg:max-h-[58vh]"
              aria-label="Live personalized ShayariFrame preview"
            />
          </div>

          <SoundControlBar
            track={selectedTrack}
            suggestedTracks={suggestedTracks}
            isMuted={isMuted}
            volume={volume}
            isHanumanContext={isHanumanContext}
            snapshot={playbackSnap}
            customClip={customClip}
            onToggleMute={handleToggleMute}
            onSelectTrack={handleSelectTrack}
            onVolumeChange={handleVolumeChange}
            onReplay={handleReplay}
            onUploadCustomAudio={handleUploadCustomAudio}
            onUpdateCustomClip={handleUpdateCustomClip}
            onClearCustomClip={handleClearCustomClip}
          />

          <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-white/10 bg-[#141412] px-4 py-3 sm:px-5 sm:py-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadVideo}
                disabled={exporting}
                className="bg-gold-cta inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-bold text-[#12110E] transition-opacity hover:opacity-92 disabled:opacity-60"
              >
                <Film className="h-4 w-4" />
                {recordingPct !== null
                  ? `Recording ${recordingPct}%`
                  : `${activeClipDuration}s Status Video`}
              </button>

              <button
                type="button"
                onClick={handleDownload}
                disabled={exporting}
                className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E9C67B]/45 bg-[#1C1B18] px-3.5 py-2 text-sm font-semibold text-[#F4DA9E] transition-colors hover:border-[#E9C67B] disabled:opacity-60"
              >
                <Download className="h-4 w-4" />
                {exporting && recordingPct === null ? 'Saving...' : 'PNG'}
              </button>

              <button
                type="button"
                onClick={handleShare}
                disabled={exporting}
                className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/14 bg-[#1C1B18] px-3.5 py-2 text-sm font-medium text-[#F7F5F0] transition-colors hover:border-[#E0BA6F]/50"
              >
                <Share2 className="h-4 w-4" />
                Share
              </button>

              <button
                type="button"
                onClick={handleCopyImage}
                disabled={exporting}
                className="hidden cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/14 bg-[#1C1B18] px-3.5 py-2 text-sm font-medium text-[#F7F5F0] transition-colors hover:border-[#E0BA6F]/50 sm:inline-flex"
              >
                <Copy className="h-4 w-4" />
                Copy Image
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyText}
                className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap px-2.5 py-1.5 text-xs font-medium text-[#C4C0B6] hover:text-white"
              >
                {copiedText ? <Check className="h-3.5 w-3.5 text-[#E0BA6F]" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedText ? 'Copied' : 'Copy Text'}
              </button>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="whitespace-nowrap px-2.5 py-1.5 text-xs font-semibold text-[#E0BA6F] hover:underline"
              >
                WhatsApp Text
              </a>
            </div>
          </div>
        </div>

        {/* Right: Controls Sidebar */}
        <aside className="flex w-full shrink-0 flex-col border-t border-white/8 bg-[#141412] lg:w-[375px] lg:border-t-0 lg:border-l">
          <div className="flex items-center justify-between border-b border-white/8 px-4 py-3">
            <div className="flex items-center gap-1 rounded-lg bg-[#0B0B0A] p-1">
              {(
                [
                  { id: 'sound', label: 'Sound' },
                  { id: 'identity', label: 'Identity' },
                  { id: 'text', label: 'Text' },
                  { id: 'design', label: 'Design' },
                ] as const
              ).map((tab) => {
                const locked = !canEditTemplate && (tab.id === 'text' || tab.id === 'design');
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors duration-150 ${
                      activeTab === tab.id
                        ? 'bg-[#E0BA6F] text-[#12110E]'
                        : 'text-[#C4C0B6] hover:text-[#F7F5F0]'
                    }`}
                  >
                    {locked && <Lock className="h-3 w-3 opacity-80" />}
                    {tab.label}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => {
                audioEngine.stopAll();
                onClose();
              }}
              className="hidden h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/12 text-[#C4C0B6] hover:bg-white/5 hover:text-white lg:inline-flex"
              aria-label="Close studio"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-5">
            {activeTab === 'sound' && (
              <div className="space-y-4">
                <input
                  ref={soundUploadRef}
                  type="file"
                  accept="audio/*"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleUploadCustomAudio(f);
                    e.target.value = '';
                  }}
                  className="sr-only"
                />

                <div className="rounded-xl border border-[#E9C67B]/25 bg-[#1B1914] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Music2 className="h-4 w-4 text-[#E9C67B]" />
                      <span className="text-xs font-bold text-[#F4DA9E]">
                        {activeClipDuration}s Famous Hook
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {!isMuted && (
                        <button
                          type="button"
                          onClick={handleReplay}
                          className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-white/12 bg-[#0B0B0A] text-[#E9C67B] hover:border-[#E9C67B]/50"
                          title="Replay from hook start"
                          aria-label="Replay from hook start"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleToggleMute}
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold ${
                          isMuted
                            ? 'border border-[#E9C67B]/50 bg-[#0B0B0A] text-[#F4DA9E]'
                            : 'bg-[#E9C67B] text-[#12110E]'
                        }`}
                      >
                        {isMuted ? (
                          <VolumeX className="h-3.5 w-3.5" />
                        ) : (
                          <Volume2 className="h-3.5 w-3.5" />
                        )}
                        {isMuted ? 'Unmute' : 'Mute'}
                      </button>
                    </div>
                  </div>

                  <p className="mt-2 truncate text-xs font-semibold text-white">
                    {customClip ? customClip.name : selectedTrack.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#F4DA9E]/90">
                    {isMuted
                      ? customClip
                        ? `Custom clip ready · Starts at ${Math.floor(customClip.startSec)}s`
                        : selectedTrack.hookLine
                      : playbackSnap.lyricCue || selectedTrack.hookLine}
                  </p>

                  {/* Live Hook Progress Bar */}
                  <div className="mt-2.5 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#D3A752] to-[#F4DA9E] transition-[width] duration-150 ease-linear"
                        style={{
                          width: `${
                            isMuted || playbackSnap.durationSec <= 0
                              ? 0
                              : Math.min(100, (playbackSnap.elapsedSec / playbackSnap.durationSec) * 100)
                          }%`,
                        }}
                      />
                    </div>
                    <span className="shrink-0 font-mono text-[10px] text-[#C4C0B6] tabular-nums">
                      0:{Math.floor(isMuted ? 0 : playbackSnap.elapsedSec)
                        .toString()
                        .padStart(2, '0')}{' '}
                      / 0:{activeClipDuration.toString().padStart(2, '0')}
                    </span>
                  </div>

                  <div className="mt-3 flex items-center gap-2.5">
                    <span className="text-[11px] text-[#C4C0B6]">Volume</span>
                    <input
                      type="range"
                      min={0.05}
                      max={1}
                      step={0.05}
                      value={volume}
                      onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                      className="flex-1 accent-[#E9C67B]"
                    />
                    <span className="w-8 text-right font-mono text-[11px] text-[#E9C67B] tabular-nums">
                      {Math.round(volume * 100)}%
                    </span>
                  </div>
                </div>

                {/* Upload Real MP3 Viral Clip */}
                <div className="rounded-xl border border-white/10 bg-[#0F0F0D] p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-white">Add Real Song (MP3)</p>
                      <p className="text-[10px] text-[#C4C0B6]">
                        Upload any bhajan/song &amp; pick exact 10–15s viral part
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => soundUploadRef.current?.click()}
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-[#E9C67B]/45 bg-[#1B1914] px-3 py-1.5 text-[11px] font-bold text-[#F4DA9E] hover:bg-[#27231A]"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      {customClip ? 'Change' : 'Upload'}
                    </button>
                  </div>

                  {customClip && (
                    <div className="mt-3 space-y-2 border-t border-white/8 pt-2.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="inline-flex items-center gap-1 font-semibold text-[#F4DA9E]">
                          <Scissors className="h-3 w-3" />
                          Start at {Math.floor(customClip.startSec)}s
                        </span>
                        <button
                          type="button"
                          onClick={handleClearCustomClip}
                          className="inline-flex cursor-pointer items-center gap-1 text-[10px] text-[#C4C0B6] hover:text-red-300"
                        >
                          <Trash2 className="h-3 w-3" />
                          Remove
                        </button>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={Math.max(0, Math.floor(customClip.totalDurationSec - customClip.clipDurationSec))}
                        step={1}
                        value={Math.min(
                          customClip.startSec,
                          Math.max(0, Math.floor(customClip.totalDurationSec - customClip.clipDurationSec))
                        )}
                        onChange={(e) => handleUpdateCustomClip({ startSec: Number(e.target.value) })}
                        className="w-full accent-[#E9C67B]"
                      />
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] text-[#C4C0B6]">Length:</span>
                        {([10, 12, 15] as const).map((sec) => (
                          <button
                            key={sec}
                            type="button"
                            onClick={() => handleUpdateCustomClip({ clipDurationSec: sec })}
                            className={`cursor-pointer rounded px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                              customClip.clipDurationSec === sec
                                ? 'bg-[#E9C67B] text-[#12110E]'
                                : 'border border-white/10 bg-[#181713] text-[#C4C0B6]'
                            }`}
                          >
                            {sec}s
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#F7F5F0]">
                      {isHanumanContext ? 'Hanuman Ji — 20 Bhakti Songs' : 'Recommended Sounds'}
                    </span>
                    <span className="text-[11px] text-[#C4C0B6]">{suggestedTracks.length} tracks</span>
                  </div>
                  <div className="max-h-56 space-y-1.5 overflow-y-auto pr-1">
                    {suggestedTracks.map((song) => {
                      const active = !customClip && song.id === selectedTrack.id;
                      return (
                        <button
                          key={song.id}
                          type="button"
                          onClick={() => handleSelectTrack(song)}
                          className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left transition-colors ${
                            active
                              ? 'border-[#E9C67B] bg-[#E9C67B]/14 text-white'
                              : 'border-white/8 bg-[#0B0B0A] text-[#D6D2C9] hover:border-white/25'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="truncate text-xs font-semibold">{song.title}</div>
                            <div className="truncate text-[10px] text-[#C4C0B6]">{song.hookLine}</div>
                          </div>
                          <div className="shrink-0 text-right">
                            <div className="font-mono text-[10px] font-semibold text-[#E9C67B] tabular-nums">
                              {song.durationLabel}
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

                {!isHanumanContext && (
                  <div className="border-t border-white/8 pt-3">
                    <span className="mb-2 block text-xs font-semibold text-[#F4DA9E]">
                      Hanuman Ji Bhakti Playlist (20 Songs)
                    </span>
                    <div className="max-h-48 space-y-1.5 overflow-y-auto pr-1">
                      {HANUMAN_SONGS.map((song) => {
                        const active = !customClip && song.id === selectedTrack.id;
                        return (
                          <button
                            key={song.id}
                            type="button"
                            onClick={() => handleSelectTrack(song)}
                            className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-1.5 text-left transition-colors ${
                              active
                                ? 'border-[#E9C67B] bg-[#E9C67B]/14 text-white'
                                : 'border-white/8 bg-[#0B0B0A] text-[#D6D2C9] hover:border-white/25'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="truncate text-xs font-medium">{song.title}</div>
                              <div className="truncate text-[10px] text-[#C4C0B6]">{song.hookLine}</div>
                            </div>
                            <span className="shrink-0 font-mono text-[10px] font-semibold text-[#E9C67B] tabular-nums">
                              {song.durationLabel}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'text' && !canEditTemplate && (
              <div className="space-y-4 rounded-xl border border-[#E9C67B]/30 bg-[#1B1914] p-5 text-center">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#E9C67B]/15 text-[#E9C67B]">
                  <Lock className="h-5 w-5" />
                </div>
                <h4 className="font-display text-base font-bold text-white">
                  Editing is for Business accounts only
                </h4>
                <p className="text-xs leading-relaxed text-[#C4C0B6]">
                  Personal accounts can use all ready-made templates directly with their own Name, Photo, and Sound — template text cannot be changed.
                </p>
                <button
                  type="button"
                  onClick={handleSwitchToBusiness}
                  className="bg-gold-cta inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold text-[#12110E] hover:opacity-92"
                >
                  <Building2 className="h-4 w-4" />
                  Switch to Business Mode to Edit
                </button>
              </div>
            )}

            {activeTab === 'text' && canEditTemplate && (
              <div className="space-y-5">
                <div>
                  <span className="mb-2 block text-xs font-medium text-[#C8C4BA]">Canvas Size</span>
                  <div className="grid grid-cols-3 gap-2">
                    {RATIOS.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => onChange({ ...config, aspectRatio: r.id })}
                        className={`cursor-pointer rounded-lg border px-2 py-2 text-center transition-colors ${
                          config.aspectRatio === r.id
                            ? 'border-[#E0BA6F] bg-[#E0BA6F] text-[#12110E]'
                            : 'border-white/10 bg-[#0B0B0A] text-[#F7F5F0] hover:border-[#E0BA6F]/40'
                        }`}
                      >
                        <div className="font-mono text-xs font-semibold tabular-nums">{r.label}</div>
                        <div
                          className={`text-[10px] ${
                            config.aspectRatio === r.id ? 'text-[#12110E]/75' : 'text-[#C4C0B6]'
                          }`}
                        >
                          {r.sub}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="studio-kicker" className="mb-1.5 block text-xs font-medium text-[#C8C4BA]">
                    Occasion / Header
                  </label>
                  <input
                    id="studio-kicker"
                    type="text"
                    value={config.kicker}
                    onChange={(e) => onChange({ ...config, kicker: e.target.value })}
                    className="w-full rounded-lg border border-white/12 bg-[#0B0B0A] px-3 py-2 text-sm text-[#F7F5F0] focus:border-[#E0BA6F] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="studio-lines" className="mb-1.5 block text-xs font-medium text-[#C8C4BA]">
                    Shayari or Message
                  </label>
                  <textarea
                    id="studio-lines"
                    rows={5}
                    value={config.lines}
                    onChange={(e) => onChange({ ...config, lines: e.target.value })}
                    className="font-poetry w-full resize-none rounded-lg border border-white/12 bg-[#0B0B0A] px-3 py-2.5 text-base leading-relaxed text-[#F7F5F0] focus:border-[#E0BA6F] focus:outline-none"
                  />
                  <p className="mt-1 text-[11px] text-[#C4C0B6]">
                    Supports English, Hinglish, and हिन्दी (Devanagari).
                  </p>
                </div>

                <div>
                  <label htmlFor="studio-attr" className="mb-1.5 block text-xs font-medium text-[#C8C4BA]">
                    Small Note / Attribution
                  </label>
                  <input
                    id="studio-attr"
                    type="text"
                    value={config.attribution}
                    onChange={(e) => onChange({ ...config, attribution: e.target.value })}
                    className="w-full rounded-lg border border-white/12 bg-[#0B0B0A] px-3 py-2 text-sm text-[#F7F5F0] focus:border-[#E0BA6F] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="mb-1.5 block text-xs font-medium text-[#C8C4BA]">Typeface</span>
                    <div className="flex gap-1 rounded-lg bg-[#0B0B0A] p-1">
                      <button
                        type="button"
                        onClick={() => onChange({ ...config, fontStyle: 'serif' })}
                        className={`flex-1 cursor-pointer rounded-md py-1.5 text-xs font-semibold ${
                          config.fontStyle === 'serif' ? 'bg-[#E0BA6F] text-[#12110E]' : 'text-[#C4C0B6]'
                        }`}
                      >
                        Serif
                      </button>
                      <button
                        type="button"
                        onClick={() => onChange({ ...config, fontStyle: 'sans' })}
                        className={`flex-1 cursor-pointer rounded-md py-1.5 text-xs font-semibold ${
                          config.fontStyle === 'sans' ? 'bg-[#E0BA6F] text-[#12110E]' : 'text-[#C4C0B6]'
                        }`}
                      >
                        Sans
                      </button>
                    </div>
                  </div>
                  <div>
                    <span className="mb-1.5 block text-xs font-medium text-[#C8C4BA]">Align</span>
                    <div className="flex gap-1 rounded-lg bg-[#0B0B0A] p-1">
                      <button
                        type="button"
                        onClick={() => onChange({ ...config, textAlign: 'center' })}
                        className={`flex flex-1 cursor-pointer items-center justify-center rounded-md py-1.5 ${
                          config.textAlign === 'center' ? 'bg-[#E0BA6F] text-[#12110E]' : 'text-[#C4C0B6]'
                        }`}
                        aria-label="Center align"
                      >
                        <AlignCenter className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onChange({ ...config, textAlign: 'left' })}
                        className={`flex flex-1 cursor-pointer items-center justify-center rounded-md py-1.5 ${
                          config.textAlign === 'left' ? 'bg-[#E0BA6F] text-[#12110E]' : 'text-[#C4C0B6]'
                        }`}
                        aria-label="Left align"
                      >
                        <AlignLeft className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-medium text-[#C8C4BA]">Text Size</span>
                    <span className="font-mono text-[#E0BA6F] tabular-nums">
                      {Math.round(config.fontSizeScale * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.72}
                    max={1.28}
                    step={0.04}
                    value={config.fontSizeScale}
                    onChange={(e) =>
                      onChange({ ...config, fontSizeScale: parseFloat(e.target.value) })
                    }
                    className="w-full accent-[#E0BA6F]"
                  />
                </div>
              </div>
            )}

            {activeTab === 'design' && !canEditTemplate && (
              <div className="space-y-4 rounded-xl border border-[#E9C67B]/30 bg-[#1B1914] p-5 text-center">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#E9C67B]/15 text-[#E9C67B]">
                  <Lock className="h-5 w-5" />
                </div>
                <h4 className="font-display text-base font-bold text-white">
                  Design edits are locked for Personal mode
                </h4>
                <p className="text-xs leading-relaxed text-[#C4C0B6]">
                  Personal accounts use ready-made designs as-is. Switch to Business mode to customize background, frame layout, colors, and upload your own photo.
                </p>
                <button
                  type="button"
                  onClick={handleSwitchToBusiness}
                  className="bg-gold-cta inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold text-[#12110E] hover:opacity-92"
                >
                  <Building2 className="h-4 w-4" />
                  Switch to Business Mode to Edit
                </button>
              </div>
            )}

            {activeTab === 'design' && canEditTemplate && (
              <div className="space-y-5">
                <div>
                  <span className="mb-2 block text-xs font-medium text-[#C8C4BA]">Frame Style</span>
                  <div className="grid grid-cols-2 gap-2">
                    {FRAME_STYLES.map((frame) => (
                      <button
                        key={frame.id}
                        type="button"
                        onClick={() =>
                          onChange({ ...config, frameStyle: frame.id as FrameStyleId })
                        }
                        className={`cursor-pointer rounded-lg border px-3 py-2 text-left text-xs font-semibold transition-colors ${
                          config.frameStyle === frame.id
                            ? 'border-[#E0BA6F] bg-[#E0BA6F] text-[#12110E]'
                            : 'border-white/10 bg-[#0B0B0A] text-[#F7F5F0] hover:border-[#E0BA6F]/40'
                        }`}
                      >
                        {frame.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-medium text-[#C8C4BA]">Background</span>
                    <button
                      type="button"
                      onClick={() => bgUploadRef.current?.click()}
                      className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#E0BA6F] hover:underline"
                    >
                      <ImagePlus className="h-3.5 w-3.5" />
                      Upload photo
                    </button>
                    <input
                      ref={bgUploadRef}
                      type="file"
                      accept="image/*"
                      onChange={handleCustomBgUpload}
                      className="sr-only"
                    />
                  </div>
                  <div className="grid grid-cols-5 gap-2">
                    {BACKGROUNDS.map((bg) => {
                      const active = !config.customBgUrl && config.backgroundId === bg.id;
                      return (
                        <button
                          key={bg.id}
                          type="button"
                          onClick={() =>
                            onChange({
                              ...config,
                              backgroundId: bg.id,
                              customBgUrl: undefined,
                              accentColor: bg.defaultAccent,
                              scrimOpacity: bg.defaultScrim,
                            })
                          }
                          title={bg.label}
                          aria-label={`Select ${bg.label} background`}
                          className={`aspect-square cursor-pointer overflow-hidden rounded-lg border transition-transform active:scale-95 ${
                            active
                              ? 'border-[#E0BA6F] ring-2 ring-[#E0BA6F]/45'
                              : 'border-white/12 hover:border-white/30'
                          }`}
                          style={
                            bg.type === 'gradient'
                              ? {
                                  backgroundImage: `linear-gradient(155deg, ${bg.gradientStops?.[0]}, ${bg.gradientStops?.[1]})`,
                                }
                              : undefined
                          }
                        >
                          {bg.type === 'image' && bg.imageUrl && (
                            <img
                              src={bg.imageUrl}
                              alt={bg.label}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="mb-2 block text-xs font-medium text-[#C8C4BA]">Accent Color</span>
                  <div className="flex flex-wrap items-center gap-2.5">
                    {ACCENT_SWATCHES.map((swatch) => (
                      <button
                        key={swatch.id}
                        type="button"
                        onClick={() => onChange({ ...config, accentColor: swatch.hex })}
                        title={swatch.label}
                        aria-label={`Accent ${swatch.label}`}
                        className={`h-8 w-8 cursor-pointer rounded-full border transition-transform active:scale-95 ${
                          config.accentColor.toLowerCase() === swatch.hex.toLowerCase()
                            ? 'scale-105 border-white ring-2 ring-[#E0BA6F]/60'
                            : 'border-white/20'
                        }`}
                        style={{ backgroundColor: swatch.hex }}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-medium text-[#C8C4BA]">Overlay Darkness</span>
                    <span className="font-mono text-[#E0BA6F] tabular-nums">
                      {Math.round(config.scrimOpacity * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={0.85}
                    step={0.05}
                    value={config.scrimOpacity}
                    onChange={(e) =>
                      onChange({ ...config, scrimOpacity: parseFloat(e.target.value) })
                    }
                    className="w-full accent-[#E0BA6F]"
                  />
                </div>
              </div>
            )}

            {activeTab === 'identity' && (
              <div className="space-y-4">
                <div>
                  <span className="mb-2 block text-xs font-medium text-[#C8C4BA]">Card Mode</span>
                  <div className="flex gap-1 rounded-lg bg-[#0B0B0A] p-1">
                    <button
                      type="button"
                      onClick={() => onChange({ ...config, modeOverride: 'personal' })}
                      className={`flex-1 cursor-pointer rounded-md py-1.5 text-xs font-semibold ${
                        effectiveMode === 'personal' ? 'bg-[#E0BA6F] text-[#12110E]' : 'text-[#C4C0B6]'
                      }`}
                    >
                      Personal
                    </button>
                    <button
                      type="button"
                      onClick={() => onChange({ ...config, modeOverride: 'business' })}
                      className={`flex-1 cursor-pointer rounded-md py-1.5 text-xs font-semibold ${
                        effectiveMode === 'business' ? 'bg-[#E0BA6F] text-[#12110E]' : 'text-[#C4C0B6]'
                      }`}
                    >
                      Business
                    </button>
                  </div>
                </div>

                {effectiveMode === 'personal' ? (
                  <>
                    <div>
                      <label htmlFor="id-name" className="mb-1.5 block text-xs font-medium text-[#C8C4BA]">
                        Your Name
                      </label>
                      <input
                        id="id-name"
                        type="text"
                        value={profile.name}
                        onChange={(e) => onProfileChange({ ...profile, name: e.target.value })}
                        className="w-full rounded-lg border border-white/12 bg-[#0B0B0A] px-3 py-2 text-sm text-[#F7F5F0] focus:border-[#E0BA6F] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="id-tagline" className="mb-1.5 block text-xs font-medium text-[#C8C4BA]">
                        Subtitle / Handle
                      </label>
                      <input
                        id="id-tagline"
                        type="text"
                        value={profile.tagline}
                        onChange={(e) => onProfileChange({ ...profile, tagline: e.target.value })}
                        className="w-full rounded-lg border border-white/12 bg-[#0B0B0A] px-3 py-2 text-sm text-[#F7F5F0] focus:border-[#E0BA6F] focus:outline-none"
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <label htmlFor="id-biz" className="mb-1.5 block text-xs font-medium text-[#C8C4BA]">
                        Business Name
                      </label>
                      <input
                        id="id-biz"
                        type="text"
                        value={profile.businessName}
                        onChange={(e) =>
                          onProfileChange({ ...profile, businessName: e.target.value })
                        }
                        className="w-full rounded-lg border border-white/12 bg-[#0B0B0A] px-3 py-2 text-sm text-[#F7F5F0] focus:border-[#E0BA6F] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="id-phone" className="mb-1.5 block text-xs font-medium text-[#C8C4BA]">
                        Phone Number
                      </label>
                      <input
                        id="id-phone"
                        type="text"
                        value={profile.phone}
                        onChange={(e) => onProfileChange({ ...profile, phone: e.target.value })}
                        className="w-full rounded-lg border border-white/12 bg-[#0B0B0A] px-3 py-2 text-sm text-[#F7F5F0] focus:border-[#E0BA6F] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="id-handle" className="mb-1.5 block text-xs font-medium text-[#C8C4BA]">
                        City or Handle
                      </label>
                      <input
                        id="id-handle"
                        type="text"
                        value={profile.handle}
                        onChange={(e) => onProfileChange({ ...profile, handle: e.target.value })}
                        className="w-full rounded-lg border border-white/12 bg-[#0B0B0A] px-3 py-2 text-sm text-[#F7F5F0] focus:border-[#E0BA6F] focus:outline-none"
                      />
                    </div>
                  </>
                )}

                <label className="flex cursor-pointer items-center gap-2.5 pt-2 text-xs font-medium text-[#F7F5F0]">
                  <input
                    type="checkbox"
                    checked={profile.showPhoto}
                    onChange={(e) => onProfileChange({ ...profile, showPhoto: e.target.checked })}
                    className="h-4 w-4 rounded border-white/20 accent-[#E0BA6F]"
                  />
                  Show your photo inside frame
                </label>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
