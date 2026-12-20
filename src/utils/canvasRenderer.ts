import { getBackgroundById } from '../data/templates';
import { AspectRatioId, StudioConfig, UserProfile } from '../types';
import { audioEngine } from './audioEngine';

const imageCache = new Map<string, HTMLImageElement>();

export function getCanvasDimensions(ratio: AspectRatioId): { width: number; height: number } {
  switch (ratio) {
    case '9:16':
      return { width: 1080, height: 1920 };
    case '4:5':
      return { width: 1080, height: 1350 };
    case '1:1':
    default:
      return { width: 1080, height: 1080 };
  }
}

function loadImage(url: string): Promise<HTMLImageElement | null> {
  if (!url) return Promise.resolve(null);
  const cached = imageCache.get(url);
  if (cached && cached.complete && cached.naturalWidth > 0) {
    return Promise.resolve(cached);
  }
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imageCache.set(url, img);
      resolve(img);
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  focusY = 0.5
) {
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const targetRatio = w / h;
  let drawW = w;
  let drawH = h;
  let offsetX = x;
  let offsetY = y;

  if (imgRatio > targetRatio) {
    drawH = h;
    drawW = h * imgRatio;
    offsetX = x - (drawW - w) / 2;
  } else {
    drawW = w;
    drawH = w / imgRatio;
    offsetY = y - (drawH - h) * focusY;
  }
  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SF';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function drawAvatar(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  x: number,
  y: number,
  size: number,
  shape: 'circle' | 'rounded',
  fallbackName: string,
  accentColor: string,
  ringColor: string
) {
  ctx.save();
  if (shape === 'circle') {
    ctx.beginPath();
    ctx.arc(x + size / 2, y + size / 2, size / 2, 0, Math.PI * 2);
  } else {
    roundRectPath(ctx, x, y, size, size, size * 0.2);
  }
  ctx.clip();

  if (img) {
    drawCoverImage(ctx, img, x, y, size, size, 0.25);
  } else {
    ctx.fillStyle = accentColor;
    ctx.fillRect(x, y, size, size);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `600 ${Math.round(size * 0.36)}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(getInitials(fallbackName), x + size / 2, y + size / 2 + 1);
  }
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = ringColor;
  ctx.lineWidth = Math.max(2, Math.round(size * 0.032));
  if (shape === 'circle') {
    ctx.beginPath();
    ctx.arc(x + size / 2, y + size / 2, size / 2, 0, Math.PI * 2);
  } else {
    roundRectPath(ctx, x, y, size, size, size * 0.2);
  }
  ctx.stroke();
  ctx.restore();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.replace(/\r\n/g, '\n').split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      lines.push('');
      continue;
    }
    const words = trimmed.split(/\s+/);
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const candidate = `${current} ${words[i]}`;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
  }

  return lines;
}

function drawCornerAccent(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  flipX: number,
  flipY: number,
  color: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flipX, flipY);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, size);
  ctx.lineTo(0, 0);
  ctx.lineTo(size, 0);
  ctx.stroke();
  ctx.restore();
}

function drawDivineAnimation(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  t: number,
  theme: StudioConfig['theme'],
  accentColor: string
) {
  const isChristmas = theme === 'christmas';
  const isShiva = theme === 'shiva';
  const isKrishna = theme === 'krishna';

  // 1. Soft breathing divine halo behind main verse
  const pulse = 0.5 + 0.5 * Math.sin(t * 1.45);
  const haloR = width * (0.44 + pulse * 0.08);
  const halo = ctx.createRadialGradient(
    width * 0.5,
    height * 0.36,
    width * 0.04,
    width * 0.5,
    height * 0.36,
    haloR
  );
  if (isShiva) {
    halo.addColorStop(0, `rgba(180, 212, 255, ${0.14 + pulse * 0.1})`);
    halo.addColorStop(1, 'rgba(180, 212, 255, 0)');
  } else if (isKrishna) {
    halo.addColorStop(0, `rgba(110, 215, 225, ${0.14 + pulse * 0.09})`);
    halo.addColorStop(1, 'rgba(110, 215, 225, 0)');
  } else {
    halo.addColorStop(0, `rgba(255, 210, 118, ${0.18 + pulse * 0.12})`);
    halo.addColorStop(1, 'rgba(255, 210, 118, 0)');
  }
  ctx.save();
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, width, height);

  // 2. Floating golden sparks / marigold petals / snowflakes
  const count = isChristmas ? 28 : 22;
  for (let i = 0; i < count; i++) {
    const seed = i * 97.13;
    const baseX = ((Math.sin(seed) * 0.5 + 0.5) * 0.92 + 0.04) * width;
    const speed = 0.085 + (i % 5) * 0.018;
    const rawY = isChristmas
      ? ((t * speed + (seed % 1)) % 1)
      : (1 - ((t * speed + (seed % 1)) % 1));
    const x = baseX + Math.sin(t * 1.1 + i * 0.9) * (width * 0.032);
    const y = rawY * height;
    const fade = Math.sin(rawY * Math.PI);
    const r = (isChristmas ? 3.5 : 4.5) + (i % 4) * 2.2;

    if (isChristmas) {
      ctx.fillStyle = `rgba(255, 250, 235, ${0.72 * fade})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    } else if (i % 4 === 0 && !isShiva && !isKrishna) {
      // Soft glowing saffron/marigold petal
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(t * 0.8 + i);
      ctx.fillStyle = `rgba(246, 185, 68, ${0.68 * fade})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.7, r * 0.85, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      ctx.fillStyle =
        isShiva
          ? `rgba(218, 234, 255, ${0.75 * fade})`
          : isKrishna
            ? `rgba(180, 245, 215, ${0.74 * fade})`
            : accentColor;
      ctx.globalAlpha = 0.72 * fade;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }
  ctx.restore();
}

export function isAnimatedTheme(category: StudioConfig['category'], theme?: StudioConfig['theme']): boolean {
  return Boolean(
    theme || category === 'devotion' || category === 'festivals'
  );
}

export function getVideoDimensions(ratio: AspectRatioId): { width: number; height: number } {
  switch (ratio) {
    case '9:16':
      return { width: 720, height: 1280 };
    case '4:5':
      return { width: 720, height: 900 };
    case '1:1':
    default:
      return { width: 720, height: 720 };
  }
}

export function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.style.display = 'none';
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    try {
      document.body.removeChild(a);
    } catch {
      // ignore
    }
    URL.revokeObjectURL(url);
  }, 4000);
}

function paintFrameSync(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  config: StudioConfig,
  profile: UserProfile,
  bgImg: HTMLImageElement | null,
  avatarImg: HTMLImageElement | null,
  animTimeSec?: number
): void {
  const bg = getBackgroundById(config.backgroundId);
  const effectiveMode = config.modeOverride ?? profile.mode;
  const isBusiness = effectiveMode === 'business';
  const isLight = !config.customBgUrl && Boolean(bg.isLight);
  const textColor = isLight ? '#171411' : '#FFFFFF';
  const subTextColor = isLight ? 'rgba(23, 20, 17, 0.78)' : 'rgba(255, 255, 255, 0.88)';
  const ruleColor = isLight ? 'rgba(23, 20, 17, 0.16)' : 'rgba(255, 255, 255, 0.24)';
  const ringColor = isLight ? 'rgba(23, 20, 17, 0.2)' : 'rgba(255, 255, 255, 0.88)';

  ctx.clearRect(0, 0, width, height);

  // 1. Background fill (with subtle Ken Burns zoom drift when animating)
  if (bgImg) {
    if (animTimeSec !== undefined) {
      const zoom = 1.0 + 0.045 * (0.5 + 0.5 * Math.sin(animTimeSec * 0.6));
      const drawW = width * zoom;
      const drawH = height * zoom;
      const dx = (width - drawW) / 2;
      const dy = (height - drawH) / 2;
      drawCoverImage(ctx, bgImg, dx, dy, drawW, drawH, 0.5);
    } else {
      drawCoverImage(ctx, bgImg, 0, 0, width, height, 0.5);
    }
  } else {
    const stops = bg.gradientStops || ['#0F172A', '#1E293B', '#0B1120'];
    const grad = ctx.createLinearGradient(0, 0, width * 0.85, height);
    grad.addColorStop(0, stops[0]);
    grad.addColorStop(0.55, stops[1]);
    grad.addColorStop(1, stops[2] || stops[0]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Subtle radial atmospheric wash
    const radial = ctx.createRadialGradient(
      width * 0.5,
      height * 0.34,
      width * 0.05,
      width * 0.5,
      height * 0.34,
      width * 0.75
    );
    if (isLight) {
      radial.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
      radial.addColorStop(1, 'rgba(255, 255, 255, 0)');
    } else {
      radial.addColorStop(0, 'rgba(255, 255, 255, 0.08)');
      radial.addColorStop(1, 'rgba(0, 0, 0, 0)');
    }
    ctx.fillStyle = radial;
    ctx.fillRect(0, 0, width, height);
  }

  // 2. Scrim overlay for crisp high-contrast legibility
  if (config.scrimOpacity > 0) {
    const scrimGrad = ctx.createLinearGradient(0, 0, 0, height);
    const alpha = Math.min(0.92, Math.max(0, config.scrimOpacity));
    if (isLight) {
      scrimGrad.addColorStop(0, `rgba(255,255,255,${alpha * 0.3})`);
      scrimGrad.addColorStop(1, `rgba(255,255,255,${alpha * 0.48})`);
    } else {
      scrimGrad.addColorStop(0, `rgba(8, 9, 12, ${Math.max(0.32, alpha * 0.78)})`);
      scrimGrad.addColorStop(0.5, `rgba(8, 9, 12, ${Math.max(0.5, alpha * 1.06)})`);
      scrimGrad.addColorStop(1, `rgba(8, 9, 12, ${Math.min(0.94, alpha * 1.28)})`);
    }
    ctx.fillStyle = scrimGrad;
    ctx.fillRect(0, 0, width, height);
  }

  // 2b. Divine animated glow & floating sparks/petals/snow when animating
  if (animTimeSec !== undefined) {
    drawDivineAnimation(ctx, width, height, animTimeSec, config.theme, config.accentColor);
  }

  // Layout geometry
  const padX = Math.round(width * 0.085);
  const padTop = Math.round(height * (config.aspectRatio === '9:16' ? 0.08 : 0.075));
  const frameInset = 44;

  // 3. Optional decorative frame border for gallery-card
  if (config.frameStyle === 'gallery-card') {
    ctx.save();
    ctx.strokeStyle = isLight ? 'rgba(20,22,26,0.16)' : 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 2;
    ctx.strokeRect(frameInset, frameInset, width - frameInset * 2, height - frameInset * 2);

    ctx.strokeStyle = config.accentColor;
    ctx.globalAlpha = 0.72;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(
      frameInset + 14,
      frameInset + 14,
      width - (frameInset + 14) * 2,
      height - (frameInset + 14) * 2
    );
    ctx.restore();

    drawCornerAccent(ctx, frameInset - 2, frameInset - 2, 34, 1, 1, config.accentColor);
    drawCornerAccent(ctx, width - frameInset + 2, frameInset - 2, 34, -1, 1, config.accentColor);
    drawCornerAccent(ctx, frameInset - 2, height - frameInset + 2, 34, 1, -1, config.accentColor);
    drawCornerAccent(ctx, width - frameInset + 2, height - frameInset + 2, 34, -1, -1, config.accentColor);
  }

  // 4. Text block setup
  const isCentered = config.textAlign === 'center';
  const anchorX = isCentered ? width / 2 : padX + (config.frameStyle === 'gallery-card' ? 30 : 0);
  const maxTextWidth = width - (padX + (config.frameStyle === 'gallery-card' ? 30 : 0)) * 2;
  const footerReserve = config.frameStyle === 'business-strip' ? 210 : config.aspectRatio === '9:16' ? 310 : 240;
  const contentCenterY = padTop + (height - padTop - footerReserve) * 0.5;

  const basePoetrySize =
    config.aspectRatio === '9:16'
      ? 62
      : config.aspectRatio === '4:5'
        ? 58
        : 52;
  const isHindiText = /[\u0900-\u097F]/.test(config.lines);
  const fontSize = Math.round(basePoetrySize * config.fontSizeScale);
  const lineHeight = Math.round(fontSize * (isHindiText ? 1.62 : 1.5));

  const fontFamily =
    config.fontStyle === 'serif'
      ? '"Playfair Display", "Noto Serif Devanagari", Georgia, serif'
      : '"Plus Jakarta Sans", "Noto Serif Devanagari", sans-serif';

  ctx.font = `600 ${fontSize}px ${fontFamily}`;
  const wrappedLines = wrapTextLines(ctx, config.lines, maxTextWidth);
  const blockHeight = wrappedLines.length * lineHeight;
  const textStartY = contentCenterY - blockHeight / 2 + fontSize * 0.5;

  // Kicker label
  if (config.kicker.trim()) {
    ctx.save();
    ctx.textAlign = isCentered ? 'center' : 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = config.accentColor;
    ctx.font = `600 ${Math.round(width * 0.024)}px "Plus Jakarta Sans", "Noto Serif Devanagari", sans-serif`;
    const kickerY = textStartY - fontSize * 1.38;
    ctx.fillText(config.kicker.trim(), anchorX, kickerY);

    // Subtle short rule under kicker
    ctx.fillStyle = config.accentColor;
    const ruleW = 48;
    const ruleX = isCentered ? anchorX - ruleW / 2 : anchorX;
    ctx.globalAlpha = 0.85;
    ctx.fillRect(ruleX, kickerY + 28, ruleW, 2.5);
    ctx.restore();
  }

  // Main Poetry Lines
  ctx.save();
  ctx.textAlign = isCentered ? 'center' : 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = textColor;
  ctx.font = `600 ${fontSize}px ${fontFamily}`;
  if (!isLight) {
    ctx.shadowColor = 'rgba(0,0,0,0.38)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 4;
  }

  wrappedLines.forEach((line, idx) => {
    if (line === '') return;
    ctx.fillText(line, anchorX, textStartY + idx * lineHeight);
  });
  ctx.restore();

  // Attribution line
  if (config.attribution.trim()) {
    ctx.save();
    ctx.textAlign = isCentered ? 'center' : 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = subTextColor;
    ctx.font = `500 ${Math.round(width * 0.024)}px "Plus Jakarta Sans", "Noto Serif Devanagari", sans-serif`;
    const attrY = textStartY + wrappedLines.length * lineHeight + 28;
    ctx.fillText(`— ${config.attribution.trim()}`, anchorX, attrY);
    ctx.restore();
  }

  // 5. Identity footer (Name, Photo / Logo, Tagline, Business Info)
  const displayName = isBusiness
    ? profile.businessName.trim() || profile.name.trim() || 'Your Brand'
    : profile.name.trim() || 'Your Name';
  const displaySub = isBusiness
    ? [profile.phone.trim(), profile.handle.trim()].filter(Boolean).join('  ·  ') ||
      profile.tagline.trim()
    : profile.tagline.trim() || profile.handle.trim();

  if (config.frameStyle === 'business-strip') {
    const stripH = config.aspectRatio === '9:16' ? 200 : 176;
    const stripY = height - stripH;
    ctx.save();
    ctx.fillStyle = isLight ? '#111318' : 'rgba(15, 17, 23, 0.94)';
    ctx.fillRect(0, stripY, width, stripH);
    ctx.fillStyle = config.accentColor;
    ctx.fillRect(0, stripY, width, 5);
    ctx.restore();

    const avatarSize = profile.showPhoto ? 96 : 0;
    const startX = padX;
    if (profile.showPhoto) {
      drawAvatar(
        ctx,
        avatarImg,
        startX,
        stripY + (stripH - avatarSize) / 2,
        avatarSize,
        'rounded',
        displayName,
        config.accentColor,
        'rgba(255,255,255,0.4)'
      );
    }

    const textX = startX + (profile.showPhoto ? avatarSize + 30 : 0);
    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 ${Math.round(width * 0.036)}px "Playfair Display", "Noto Serif Devanagari", serif`;
    ctx.fillText(displayName, textX, stripY + stripH * 0.42);
    if (displaySub) {
      ctx.fillStyle = 'rgba(255,255,255,0.78)';
      ctx.font = `500 ${Math.round(width * 0.023)}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(displaySub, textX, stripY + stripH * 0.66);
    }
    ctx.restore();
  } else if (config.frameStyle === 'portrait-badge') {
    const badgeH = 128;
    const badgeY = height - badgeH - (config.aspectRatio === '9:16' ? 110 : 72);
    const badgeW = width - padX * 2;
    ctx.save();
    roundRectPath(ctx, padX, badgeY, badgeW, badgeH, 24);
    ctx.fillStyle = isLight ? 'rgba(255,255,255,0.88)' : 'rgba(14, 16, 22, 0.56)';
    ctx.fill();
    ctx.strokeStyle = ruleColor;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();

    const avatarSize = 84;
    if (profile.showPhoto) {
      drawAvatar(
        ctx,
        avatarImg,
        padX + 24,
        badgeY + (badgeH - avatarSize) / 2,
        avatarSize,
        'circle',
        displayName,
        config.accentColor,
        ringColor
      );
    }

    const textX = padX + (profile.showPhoto ? 24 + avatarSize + 24 : 32);
    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = textColor;
    ctx.font = `600 ${Math.round(width * 0.032)}px "Playfair Display", "Noto Serif Devanagari", serif`;
    ctx.fillText(displayName, textX, badgeY + badgeH * (displaySub ? 0.39 : 0.5));
    if (displaySub) {
      ctx.fillStyle = subTextColor;
      ctx.font = `400 ${Math.round(width * 0.021)}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(displaySub, textX, badgeY + badgeH * 0.66);
    }
    ctx.restore();

    // Right accent monogram mark
    ctx.save();
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = config.accentColor;
    ctx.font = `600 ${Math.round(width * 0.019)}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText('ShayariFrame', padX + badgeW - 30, badgeY + badgeH / 2);
    ctx.restore();
  } else if (config.frameStyle === 'editorial-bar') {
    const footerY = height - (config.aspectRatio === '9:16' ? 190 : 148);
    ctx.save();
    ctx.strokeStyle = ruleColor;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padX, footerY);
    ctx.lineTo(width - padX, footerY);
    ctx.stroke();
    ctx.restore();

    const avatarSize = 72;
    const rowY = footerY + 26;
    if (profile.showPhoto) {
      drawAvatar(
        ctx,
        avatarImg,
        padX,
        rowY,
        avatarSize,
        'rounded',
        displayName,
        config.accentColor,
        ringColor
      );
    }
    const textX = padX + (profile.showPhoto ? avatarSize + 22 : 0);
    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = textColor;
    ctx.font = `600 ${Math.round(width * 0.031)}px "Playfair Display", "Noto Serif Devanagari", serif`;
    ctx.fillText(displayName, textX, rowY + (displaySub ? 24 : avatarSize / 2));
    if (displaySub) {
      ctx.fillStyle = subTextColor;
      ctx.font = `400 ${Math.round(width * 0.02)}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(displaySub, textX, rowY + 54);
    }
    ctx.textAlign = 'right';
    ctx.fillStyle = subTextColor;
    ctx.font = `500 ${Math.round(width * 0.019)}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText('ShayariFrame', width - padX, rowY + avatarSize / 2);
    ctx.restore();
  } else {
    // gallery-card & minimal-sign centered signature
    const centerY = height - (config.aspectRatio === '9:16' ? 158 : 118);
    const avatarSize = 68;

    ctx.save();
    ctx.font = `600 ${Math.round(width * 0.03)}px "Playfair Display", "Noto Serif Devanagari", serif`;
    const nameW = ctx.measureText(displayName).width;
    ctx.font = `400 ${Math.round(width * 0.02)}px "Plus Jakarta Sans", sans-serif`;
    const subW = displaySub ? ctx.measureText(displaySub).width : 0;
    const textBlockW = Math.max(nameW, subW);
    const totalW = (profile.showPhoto ? avatarSize + 20 : 0) + textBlockW;
    const startX = (width - totalW) / 2;

    if (profile.showPhoto) {
      drawAvatar(
        ctx,
        avatarImg,
        startX,
        centerY - avatarSize / 2,
        avatarSize,
        'circle',
        displayName,
        config.accentColor,
        ringColor
      );
    }

    const textX = startX + (profile.showPhoto ? avatarSize + 20 : 0);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = textColor;
    ctx.font = `600 ${Math.round(width * 0.03)}px "Playfair Display", "Noto Serif Devanagari", serif`;
    ctx.fillText(displayName, textX, displaySub ? centerY - 12 : centerY);
    if (displaySub) {
      ctx.fillStyle = subTextColor;
      ctx.font = `400 ${Math.round(width * 0.02)}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(displaySub, textX, centerY + 18);
    }
    ctx.restore();
  }
}

export async function renderFrameToCanvas(
  canvas: HTMLCanvasElement,
  config: StudioConfig,
  profile: UserProfile,
  animTimeSec?: number
): Promise<void> {
  const { width, height } = getCanvasDimensions(config.aspectRatio);
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  if (animTimeSec === undefined && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const bg = getBackgroundById(config.backgroundId);
  const bgUrl = config.customBgUrl || (bg.type === 'image' ? bg.imageUrl : undefined);
  const avatarUrl = profile.showPhoto ? profile.photoUrl || profile.businessLogoUrl : '';

  const [bgImg, avatarImg] = await Promise.all([
    bgUrl ? loadImage(bgUrl) : Promise.resolve(null),
    avatarUrl ? loadImage(avatarUrl) : Promise.resolve(null),
  ]);

  paintFrameSync(ctx, width, height, config, profile, bgImg, avatarImg, animTimeSec);
}

export async function exportCanvasAsPngBlob(
  config: StudioConfig,
  profile: UserProfile
): Promise<Blob | null> {
  const offscreen = document.createElement('canvas');
  await renderFrameToCanvas(offscreen, config, profile);
  return new Promise((resolve) => {
    try {
      offscreen.toBlob((blob) => resolve(blob), 'image/png', 1);
    } catch {
      resolve(null);
    }
  });
}

/**
 * Records a crisp HD animated status video (.webm or .mp4) directly in the browser.
 * Preloads images once and draws frames synchronously at 30fps so encoding never stalls.
 * Attaches audio ONLY when the user's real chosen song is actively playing.
 */
export async function recordAnimatedStatusVideo(
  config: StudioConfig,
  profile: UserProfile,
  durationSec = 10,
  onProgress?: (pct: number) => void
): Promise<{ blob: Blob; ext: string } | null> {
  if (typeof MediaRecorder === 'undefined') return null;

  const { width, height } = getVideoDimensions(config.aspectRatio);
  const offscreen = document.createElement('canvas');
  offscreen.width = width;
  offscreen.height = height;
  const ctx = offscreen.getContext('2d');
  if (!ctx) return null;

  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // ignore
    }
  }

  // Preload images ONCE before starting MediaRecorder
  const bg = getBackgroundById(config.backgroundId);
  const bgUrl = config.customBgUrl || (bg.type === 'image' ? bg.imageUrl : undefined);
  const avatarUrl = profile.showPhoto ? profile.photoUrl || profile.businessLogoUrl : '';
  const [bgImg, avatarImg] = await Promise.all([
    bgUrl ? loadImage(bgUrl) : Promise.resolve(null),
    avatarUrl ? loadImage(avatarUrl) : Promise.resolve(null),
  ]);

  // Draw initial frame synchronously
  paintFrameSync(ctx, width, height, config, profile, bgImg, avatarImg, 0);

  if (typeof offscreen.captureStream !== 'function') return null;

  let videoStream: MediaStream;
  try {
    videoStream = offscreen.captureStream(30);
  } catch {
    return null;
  }

  const videoTrack = videoStream.getVideoTracks()[0];
  if (!videoTrack) return null;

  const audioStream = audioEngine.getAudioStream();
  const hasRealAudio = Boolean(audioStream && audioStream.getAudioTracks().length > 0);
  const combinedTracks: MediaStreamTrack[] = [videoTrack];
  if (hasRealAudio && audioStream) {
    combinedTracks.push(...audioStream.getAudioTracks());
  }
  const stream = new MediaStream(combinedTracks);

  const preferredTypes = hasRealAudio
    ? [
        'video/webm;codecs=vp8,opus',
        'video/webm;codecs=vp9,opus',
        'video/webm',
        'video/mp4',
      ]
    : [
        'video/webm;codecs=vp8',
        'video/webm;codecs=vp9',
        'video/webm',
        'video/mp4',
      ];

  let mimeType = '';
  for (const type of preferredTypes) {
    try {
      if (MediaRecorder.isTypeSupported(type)) {
        mimeType = type;
        break;
      }
    } catch {
      // ignore
    }
  }

  let recorder: MediaRecorder;
  try {
    recorder = mimeType
      ? new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 2_500_000 })
      : new MediaRecorder(stream);
  } catch {
    try {
      recorder = new MediaRecorder(stream);
      mimeType = recorder.mimeType || '';
    } catch {
      return null;
    }
  }

  const finalMime = recorder.mimeType || mimeType || 'video/webm';
  const ext = finalMime.toLowerCase().includes('mp4') ? 'mp4' : 'webm';
  const chunks: BlobPart[] = [];

  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  return new Promise((resolve) => {
    let finished = false;
    let timerId = 0;
    let safetyId = 0;
    const startMs = performance.now();
    const totalMs = Math.max(3, Math.min(20, durationSec)) * 1000;

    const cleanup = () => {
      if (timerId) window.clearInterval(timerId);
      if (safetyId) window.clearTimeout(safetyId);
      try {
        videoStream.getTracks().forEach((t) => t.stop());
      } catch {
        // ignore
      }
    };

    const finishWithResult = (result: { blob: Blob; ext: string } | null) => {
      if (finished) return;
      finished = true;
      cleanup();
      resolve(result);
    };

    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: finalMime });
      onProgress?.(100);
      finishWithResult(blob.size > 0 ? { blob, ext } : null);
    };

    recorder.onerror = () => {
      finishWithResult(null);
    };

    try {
      recorder.start(250);
    } catch {
      finishWithResult(null);
      return;
    }

    const pumpFrame = () => {
      if (finished) return;
      const elapsed = performance.now() - startMs;
      const tSec = elapsed / 1000;
      paintFrameSync(ctx, width, height, config, profile, bgImg, avatarImg, tSec);

      // Push explicit frame for browsers supporting CanvasCaptureMediaStreamTrack
      const maybeReq = videoTrack as MediaStreamTrack & { requestFrame?: () => void };
      if (typeof maybeReq.requestFrame === 'function') {
        try {
          maybeReq.requestFrame();
        } catch {
          // ignore
        }
      }

      onProgress?.(Math.min(99, Math.round((elapsed / totalMs) * 100)));

      if (elapsed >= totalMs) {
        if (timerId) window.clearInterval(timerId);
        timerId = 0;
        try {
          if (recorder.state === 'recording') {
            recorder.requestData();
            recorder.stop();
          } else {
            finishWithResult(null);
          }
        } catch {
          finishWithResult(null);
        }
      }
    };

    pumpFrame();
    timerId = window.setInterval(pumpFrame, 33);
    // Hard safety net so recording promise can never hang forever
    safetyId = window.setTimeout(() => {
      if (!finished) {
        try {
          if (recorder.state === 'recording') recorder.stop();
          else finishWithResult(null);
        } catch {
          finishWithResult(null);
        }
      }
    }, totalMs + 3500);
  });
}

export function slugifyFilename(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'shayariframe-card'
  );
}
