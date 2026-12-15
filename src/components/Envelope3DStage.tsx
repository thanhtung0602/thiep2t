import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Cake, Crown, Disc3, Heart, Lock, Plane, Sparkles, Star } from 'lucide-react';
import { ThemeId } from '../types/wedding';

export interface Envelope3DStageProps {
  isOpen: boolean;
  onStartOpen?: () => void;
  onOpen: () => void;
  groomName: string;
  brideName: string;
  groomAvatarUrl?: string;
  brideAvatarUrl?: string;
  coverPhoto: string;
  weddingDateDisplay: string;
  shortDate: string;
  weddingTimeDisplay?: string;
  themeId: ThemeId;
  isVip?: boolean;
  isBirthday?: boolean;
  birthdayAge?: string;
  contained?: boolean;
  guestName?: string;
  normalizedPasscode?: string;
  pinInput: string;
  pinError: boolean;
  onPinChange: (val: string) => void;
  onValidatePin: () => boolean;
  oceanRouteLabel?: string;
  customCardContent?: React.ReactNode;
  customSubtitle?: string;
  customButtonLabel?: string;
}

interface EnvelopePalette {
  backdrop: string;
  ambientGlow: string;
  envBase: string;
  envLeftFlap: string;
  envRightFlap: string;
  envBottomFlap: string;
  envTopFlap: string;
  linerBg: string;
  linerPatternColor: string;
  trimColor: string;
  textOnEnv: string;
  accentText: string;
  waxOuter: string;
  waxInner: string;
  waxText: string;
  waxGlow: string;
  cardBg: string;
  cardBorder: string;
  cardText: string;
  cardMuted: string;
  btnClass: string;
  isDark: boolean;
}

function getEnvelopePalette(themeId: ThemeId, isBirthday: boolean): EnvelopePalette {
  if (isBirthday && themeId !== 'midnight-velvet' && themeId !== 'genz-y2k-pop') {
    return {
      backdrop:
        'radial-gradient(circle at 50% 35%, rgba(255,228,238,0.28) 0%, rgba(40,20,30,0.86) 72%)',
      ambientGlow: 'rgba(244, 114, 182, 0.45)',
      envBase: 'linear-gradient(155deg, #FFF5F8 0%, #FCE7F3 100%)',
      envLeftFlap: 'linear-gradient(135deg, #FFF9FB 0%, #FBD5E5 100%)',
      envRightFlap: 'linear-gradient(225deg, #FFF7FA 0%, #F7C7DC 100%)',
      envBottomFlap: 'linear-gradient(180deg, #FFFBFD 0%, #FCE3EE 100%)',
      envTopFlap: 'linear-gradient(180deg, #FFFDFD 0%, #FAD9E8 100%)',
      linerBg: 'linear-gradient(135deg, #F472B6 0%, #EC4899 55%, #F59E0B 100%)',
      linerPatternColor: 'rgba(255,255,255,0.28)',
      trimColor: '#EC4899',
      textOnEnv: '#501730',
      accentText: '#DB2777',
      waxOuter: 'radial-gradient(circle at 32% 28%, #FDE68A 0%, #F472B6 52%, #BE185D 100%)',
      waxInner: 'radial-gradient(circle at 35% 30%, #F9A8D4 0%, #DB2777 65%, #9D174D 100%)',
      waxText: '#FFFFFF',
      waxGlow: 'rgba(236, 72, 153, 0.55)',
      cardBg: 'linear-gradient(180deg, #FFFFFF 0%, #FFF7FA 100%)',
      cardBorder: '#F9A8D4',
      cardText: '#4A182D',
      cardMuted: '#9D4C6E',
      btnClass:
        'rounded-full bg-gradient-to-r from-[#EC4899] via-[#F472B6] to-[#F59E0B] text-white shadow-[0_12px_30px_rgba(236,72,153,0.45)]',
      isDark: false,
    };
  }

  switch (themeId) {
    case 'royal-crimson':
      return {
        backdrop:
          'radial-gradient(circle at 50% 35%, rgba(185,28,36,0.36) 0%, rgba(28,5,8,0.92) 72%)',
        ambientGlow: 'rgba(229, 193, 88, 0.48)',
        envBase: 'linear-gradient(160deg, #6E1117 0%, #4A0A0E 100%)',
        envLeftFlap: 'linear-gradient(135deg, #8B1E24 0%, #681117 100%)',
        envRightFlap: 'linear-gradient(225deg, #7E171D 0%, #5B0E13 100%)',
        envBottomFlap: 'linear-gradient(180deg, #982128 0%, #6D1117 100%)',
        envTopFlap: 'linear-gradient(180deg, #A3242B 0%, #76141A 100%)',
        linerBg: 'linear-gradient(135deg, #E5C158 0%, #B88A2E 52%, #7D5814 100%)',
        linerPatternColor: 'rgba(255,248,220,0.34)',
        trimColor: '#E5C158',
        textOnEnv: '#FAF0D7',
        accentText: '#F5DFA9',
        waxOuter: 'radial-gradient(circle at 32% 28%, #FFF1B8 0%, #D9AC42 52%, #8A6012 100%)',
        waxInner: 'radial-gradient(circle at 35% 30%, #F5D576 0%, #BA8C27 65%, #744E0D 100%)',
        waxText: '#3A090D',
        waxGlow: 'rgba(229, 193, 88, 0.65)',
        cardBg: 'linear-gradient(180deg, #FFFDF7 0%, #FAF0D8 100%)',
        cardBorder: '#D4AF37',
        cardText: '#5C0E14',
        cardMuted: '#8F6A2E',
        btnClass:
          'rounded-full bg-gradient-to-r from-[#C59B3F] via-[#F2D68A] to-[#C59B3F] text-[#2B1604] shadow-[0_12px_32px_rgba(212,175,55,0.45)]',
        isDark: true,
      };
    case 'midnight-velvet':
      return {
        backdrop:
          'radial-gradient(circle at 50% 35%, rgba(30,58,138,0.38) 0%, rgba(5,8,18,0.94) 72%)',
        ambientGlow: 'rgba(226, 194, 117, 0.42)',
        envBase: 'linear-gradient(160deg, #0D162B 0%, #070B16 100%)',
        envLeftFlap: 'linear-gradient(135deg, #162341 0%, #0E172D 100%)',
        envRightFlap: 'linear-gradient(225deg, #121D36 0%, #0A1124 100%)',
        envBottomFlap: 'linear-gradient(180deg, #19284A 0%, #0D162B 100%)',
        envTopFlap: 'linear-gradient(180deg, #1E3058 0%, #101A32 100%)',
        linerBg: 'linear-gradient(135deg, #1E293B 0%, #334155 45%, #B89342 100%)',
        linerPatternColor: 'rgba(245,223,169,0.28)',
        trimColor: '#E2C275',
        textOnEnv: '#F5EFE3',
        accentText: '#E8CFA0',
        waxOuter: 'radial-gradient(circle at 32% 28%, #FFF0B8 0%, #D4AF55 52%, #85621A 100%)',
        waxInner: 'radial-gradient(circle at 35% 30%, #F2D384 0%, #B78E32 65%, #6E4F12 100%)',
        waxText: '#141B2D',
        waxGlow: 'rgba(226, 194, 117, 0.58)',
        cardBg: 'linear-gradient(180deg, #121A2E 0%, #0B1020 100%)',
        cardBorder: '#E2C275',
        cardText: '#FAF3E6',
        cardMuted: '#CBD5E1',
        btnClass:
          'rounded-full bg-gradient-to-r from-[#C59B3F] via-[#F2D68A] to-[#C59B3F] text-[#141414] shadow-[0_12px_32px_rgba(226,194,117,0.42)]',
        isDark: true,
      };
    case 'garden-floral':
      return {
        backdrop:
          'radial-gradient(circle at 50% 35%, rgba(74,93,65,0.42) 0%, rgba(18,24,16,0.9) 72%)',
        ambientGlow: 'rgba(214, 232, 198, 0.36)',
        envBase: 'linear-gradient(160deg, #3B4C34 0%, #273422 100%)',
        envLeftFlap: 'linear-gradient(135deg, #4E6346 0%, #3A4B34 100%)',
        envRightFlap: 'linear-gradient(225deg, #475B40 0%, #33432D 100%)',
        envBottomFlap: 'linear-gradient(180deg, #566C4D 0%, #3C4E35 100%)',
        envTopFlap: 'linear-gradient(180deg, #5E7654 0%, #42553B 100%)',
        linerBg: 'linear-gradient(135deg, #F4F7F0 0%, #DCE6D5 55%, #C5D6BA 100%)',
        linerPatternColor: 'rgba(74,93,65,0.22)',
        trimColor: '#DFC07D',
        textOnEnv: '#F5F7F2',
        accentText: '#E8CFA0',
        waxOuter: 'radial-gradient(circle at 32% 28%, #FAF0CE 0%, #CFA859 52%, #8A6826 100%)',
        waxInner: 'radial-gradient(circle at 35% 30%, #EFE0AC 0%, #B89140 65%, #75551B 100%)',
        waxText: '#24311F',
        waxGlow: 'rgba(223, 192, 125, 0.55)',
        cardBg: 'linear-gradient(180deg, #FFFEFA 0%, #F4F7F0 100%)',
        cardBorder: '#B7C7AB',
        cardText: '#2A3725',
        cardMuted: '#5A6B53',
        btnClass:
          'rounded-full bg-gradient-to-r from-[#C59B3F] via-[#E8CFA0] to-[#C59B3F] text-[#212D1C] shadow-[0_12px_28px_rgba(197,160,89,0.4)]',
        isDark: true,
      };
    case 'ocean-azure':
      return {
        backdrop:
          'radial-gradient(circle at 50% 35%, rgba(14,165,233,0.34) 0%, rgba(8,47,73,0.92) 72%)',
        ambientGlow: 'rgba(125, 211, 252, 0.45)',
        envBase: 'linear-gradient(160deg, #075985 0%, #0C4A6E 100%)',
        envLeftFlap: 'linear-gradient(135deg, #0284C7 0%, #0369A1 100%)',
        envRightFlap: 'linear-gradient(225deg, #0369A1 0%, #075985 100%)',
        envBottomFlap: 'linear-gradient(180deg, #0EA5E9 0%, #0369A1 100%)',
        envTopFlap: 'linear-gradient(180deg, #38BDF8 0%, #0284C7 100%)',
        linerBg: 'linear-gradient(135deg, #E0F2FE 0%, #BAE6FD 55%, #7DD3FC 100%)',
        linerPatternColor: 'rgba(2,132,199,0.2)',
        trimColor: '#BAE6FD',
        textOnEnv: '#F0F9FF',
        accentText: '#BAE6FD',
        waxOuter: 'radial-gradient(circle at 32% 28%, #FFFFFF 0%, #7DD3FC 50%, #0284C7 100%)',
        waxInner: 'radial-gradient(circle at 35% 30%, #E0F2FE 0%, #38BDF8 60%, #0369A1 100%)',
        waxText: '#082F49',
        waxGlow: 'rgba(125, 211, 252, 0.6)',
        cardBg: 'linear-gradient(180deg, #FFFFFF 0%, #F0F9FF 100%)',
        cardBorder: '#7DD3FC',
        cardText: '#082F49',
        cardMuted: '#0369A1',
        btnClass:
          'rounded-full bg-gradient-to-r from-[#0284C7] via-[#0EA5E9] to-[#38BDF8] text-white shadow-[0_12px_30px_rgba(14,165,233,0.45)]',
        isDark: true,
      };
    case 'genz-y2k-pop':
      return {
        backdrop:
          'radial-gradient(circle at 50% 35%, rgba(255,61,154,0.34) 0%, rgba(16,6,34,0.94) 72%)',
        ambientGlow: 'rgba(255, 61, 154, 0.5)',
        envBase: 'linear-gradient(160deg, #240B42 0%, #110622 100%)',
        envLeftFlap: 'linear-gradient(135deg, #3A1269 0%, #220A3F 100%)',
        envRightFlap: 'linear-gradient(225deg, #2E1059 0%, #190733 100%)',
        envBottomFlap: 'linear-gradient(180deg, #431677 0%, #200A3C 100%)',
        envTopFlap: 'linear-gradient(180deg, #531B92 0%, #2A0D4E 100%)',
        linerBg: 'linear-gradient(135deg, #FF3D9A 0%, #A855F7 52%, #06B6D4 100%)',
        linerPatternColor: 'rgba(255,255,255,0.28)',
        trimColor: '#22D3EE',
        textOnEnv: '#FFFFFF',
        accentText: '#FEF08A',
        waxOuter: 'radial-gradient(circle at 32% 28%, #FEF08A 0%, #FF3D9A 52%, #7E22CE 100%)',
        waxInner: 'radial-gradient(circle at 35% 30%, #FF85C0 0%, #EC4899 60%, #6B21A8 100%)',
        waxText: '#FFFFFF',
        waxGlow: 'rgba(255, 61, 154, 0.65)',
        cardBg: 'linear-gradient(180deg, #1E0B38 0%, #120624 100%)',
        cardBorder: '#FF3D9A',
        cardText: '#FFFFFF',
        cardMuted: '#A5F3FC',
        btnClass:
          'rounded-xl bg-gradient-to-r from-[#FF3D9A] via-[#C026D3] to-[#06B6D4] text-white shadow-[0_12px_32px_rgba(255,61,154,0.45)]',
        isDark: true,
      };
    case 'anime-sakura':
    case 'lotus-pastel':
      return {
        backdrop:
          'radial-gradient(circle at 50% 35%, rgba(244,114,182,0.3) 0%, rgba(45,18,32,0.88) 72%)',
        ambientGlow: 'rgba(249, 168, 212, 0.5)',
        envBase: 'linear-gradient(160deg, #FCE7F3 0%, #F9D2E5 100%)',
        envLeftFlap: 'linear-gradient(135deg, #FFF5FA 0%, #FAD6E8 100%)',
        envRightFlap: 'linear-gradient(225deg, #FFF1F7 0%, #F5C7DF 100%)',
        envBottomFlap: 'linear-gradient(180deg, #FFF9FC 0%, #FADCEB 100%)',
        envTopFlap: 'linear-gradient(180deg, #FFFFFF 0%, #F9D5E7 100%)',
        linerBg: 'linear-gradient(135deg, #F472B6 0%, #EC4899 50%, #F9A8D4 100%)',
        linerPatternColor: 'rgba(255,255,255,0.28)',
        trimColor: '#EC4899',
        textOnEnv: '#5B1A3A',
        accentText: '#BE185D',
        waxOuter: 'radial-gradient(circle at 32% 28%, #FFF0F6 0%, #F472B6 50%, #BE185D 100%)',
        waxInner: 'radial-gradient(circle at 35% 30%, #FBCFE8 0%, #EC4899 65%, #9D174D 100%)',
        waxText: '#FFFFFF',
        waxGlow: 'rgba(244, 114, 182, 0.58)',
        cardBg: 'linear-gradient(180deg, #FFFFFF 0%, #FFF7FA 100%)',
        cardBorder: '#F472B6',
        cardText: '#501533',
        cardMuted: '#9D4C6E',
        btnClass:
          'rounded-full bg-gradient-to-r from-[#EC4899] via-[#F472B6] to-[#EC4899] text-white shadow-[0_12px_30px_rgba(236,72,153,0.42)]',
        isDark: false,
      };
    case 'chibi-pastel':
      return {
        backdrop:
          'radial-gradient(circle at 50% 35%, rgba(254,240,138,0.28) 0%, rgba(44,32,26,0.88) 72%)',
        ambientGlow: 'rgba(253, 224, 71, 0.45)',
        envBase: 'linear-gradient(160deg, #FFFBEB 0%, #FDE68A 100%)',
        envLeftFlap: 'linear-gradient(135deg, #FFFDF2 0%, #FEF08A 100%)',
        envRightFlap: 'linear-gradient(225deg, #FFFCE8 0%, #FDE047 100%)',
        envBottomFlap: 'linear-gradient(180deg, #FFFDF5 0%, #FEF3C7 100%)',
        envTopFlap: 'linear-gradient(180deg, #FFFFFF 0%, #FDE68A 100%)',
        linerBg: 'linear-gradient(135deg, #FF6B8B 0%, #FB7185 52%, #FBBF24 100%)',
        linerPatternColor: 'rgba(255,255,255,0.32)',
        trimColor: '#3B2F2F',
        textOnEnv: '#3B2F2F',
        accentText: '#BE123C',
        waxOuter: 'radial-gradient(circle at 32% 28%, #FFE4E6 0%, #FF6B8B 50%, #BE123C 100%)',
        waxInner: 'radial-gradient(circle at 35% 30%, #FDA4AF 0%, #F43F5E 65%, #9F1239 100%)',
        waxText: '#FFFFFF',
        waxGlow: 'rgba(255, 107, 139, 0.55)',
        cardBg: 'linear-gradient(180deg, #FFFFFF 0%, #FFFBF0 100%)',
        cardBorder: '#3B2F2F',
        cardText: '#3B2F2F',
        cardMuted: '#785D4E',
        btnClass:
          'rounded-full border-2 border-[#3B2F2F] bg-[#FF6B8B] text-white shadow-[4px_4px_0_#3B2F2F]',
        isDark: false,
      };
    case 'espresso-brown':
      return {
        backdrop:
          'radial-gradient(circle at 50% 35%, rgba(120,76,44,0.38) 0%, rgba(20,12,8,0.92) 72%)',
        ambientGlow: 'rgba(214, 174, 118, 0.45)',
        envBase: 'linear-gradient(160deg, #4A2E1E 0%, #2C1A10 100%)',
        envLeftFlap: 'linear-gradient(135deg, #5C3A26 0%, #3E2618 100%)',
        envRightFlap: 'linear-gradient(225deg, #523320 0%, #351F13 100%)',
        envBottomFlap: 'linear-gradient(180deg, #643F2A 0%, #402719 100%)',
        envTopFlap: 'linear-gradient(180deg, #6E462F 0%, #482C1C 100%)',
        linerBg: 'linear-gradient(135deg, #EFE5D8 0%, #D9C3A8 55%, #B8956A 100%)',
        linerPatternColor: 'rgba(74,46,30,0.2)',
        trimColor: '#DEC094',
        textOnEnv: '#FAF3EA',
        accentText: '#E8CFA0',
        waxOuter: 'radial-gradient(circle at 32% 28%, #FAF0D8 0%, #CDA363 52%, #7D5822 100%)',
        waxInner: 'radial-gradient(circle at 35% 30%, #EAD1A3 0%, #B48745 65%, #69471A 100%)',
        waxText: '#2A180E',
        waxGlow: 'rgba(222, 192, 148, 0.55)',
        cardBg: 'linear-gradient(180deg, #FFFDF9 0%, #F6EFE6 100%)',
        cardBorder: '#C5A059',
        cardText: '#2E1B11',
        cardMuted: '#6D5241',
        btnClass:
          'rounded-full bg-gradient-to-r from-[#C59B3F] via-[#E8CFA0] to-[#C59B3F] text-[#2A180E] shadow-[0_12px_30px_rgba(197,160,89,0.4)]',
        isDark: true,
      };
    case 'monochrome-noir':
      return {
        backdrop:
          'radial-gradient(circle at 50% 35%, rgba(255,255,255,0.12) 0%, rgba(6,6,6,0.95) 72%)',
        ambientGlow: 'rgba(255, 255, 255, 0.25)',
        envBase: 'linear-gradient(160deg, #1E1E1E 0%, #0D0D0D 100%)',
        envLeftFlap: 'linear-gradient(135deg, #2B2B2B 0%, #171717 100%)',
        envRightFlap: 'linear-gradient(225deg, #252525 0%, #121212 100%)',
        envBottomFlap: 'linear-gradient(180deg, #303030 0%, #171717 100%)',
        envTopFlap: 'linear-gradient(180deg, #363636 0%, #1B1B1B 100%)',
        linerBg: 'linear-gradient(135deg, #FAFAFA 0%, #E5E5E5 55%, #D4D4D4 100%)',
        linerPatternColor: 'rgba(17,17,17,0.14)',
        trimColor: '#E5E5E5',
        textOnEnv: '#FFFFFF',
        accentText: '#E5E5E5',
        waxOuter: 'radial-gradient(circle at 32% 28%, #FFFFFF 0%, #B5B5B5 52%, #404040 100%)',
        waxInner: 'radial-gradient(circle at 35% 30%, #E5E5E5 0%, #737373 65%, #1F1F1F 100%)',
        waxText: '#111111',
        waxGlow: 'rgba(255, 255, 255, 0.42)',
        cardBg: 'linear-gradient(180deg, #FFFFFF 0%, #F5F5F5 100%)',
        cardBorder: '#171717',
        cardText: '#111111',
        cardMuted: '#525252',
        btnClass:
          'rounded-none border border-white/80 bg-white text-[#111111] shadow-[0_12px_30px_rgba(0,0,0,0.5)] hover:bg-[#EAE6DC]',
        isDark: true,
      };
    default:
      // Modern Ivory / Champagne Pearl Luxury
      return {
        backdrop:
          'radial-gradient(circle at 50% 35%, rgba(232,207,160,0.32) 0%, rgba(28,22,18,0.88) 72%)',
        ambientGlow: 'rgba(218, 182, 108, 0.48)',
        envBase: 'linear-gradient(160deg, #EFE5D6 0%, #DFCFB8 100%)',
        envLeftFlap: 'linear-gradient(135deg, #FAF5EC 0%, #EAE0CE 100%)',
        envRightFlap: 'linear-gradient(225deg, #F6EFE3 0%, #E5D7C2 100%)',
        envBottomFlap: 'linear-gradient(180deg, #FFFDF9 0%, #EFE4D2 100%)',
        envTopFlap: 'linear-gradient(180deg, #FFFEFC 0%, #F0E4D1 100%)',
        linerBg: 'linear-gradient(135deg, #DFBE74 0%, #C59B3F 50%, #9A7228 100%)',
        linerPatternColor: 'rgba(255,250,235,0.32)',
        trimColor: '#C5A059',
        textOnEnv: '#2C2420',
        accentText: '#9A7432',
        waxOuter: 'radial-gradient(circle at 32% 28%, #FFF2C2 0%, #D4AC4E 52%, #8C6418 100%)',
        waxInner: 'radial-gradient(circle at 35% 30%, #F6DC8C 0%, #BD9132 65%, #755010 100%)',
        waxText: '#2A1B05',
        waxGlow: 'rgba(197, 160, 89, 0.62)',
        cardBg: 'linear-gradient(180deg, #FFFFFF 0%, #FCF9F2 100%)',
        cardBorder: '#D4B26E',
        cardText: '#2C2420',
        cardMuted: '#7A6F64',
        btnClass:
          'rounded-full bg-gradient-to-r from-[#C59B3F] via-[#F0D58A] to-[#C59B3F] text-[#241604] shadow-[0_12px_32px_rgba(197,160,89,0.45)]',
        isDark: false,
      };
  }
}

const SPARKLE_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

export const Envelope3DStage: React.FC<Envelope3DStageProps> = ({
  isOpen,
  onStartOpen,
  onOpen,
  groomName,
  brideName,
  groomAvatarUrl,
  brideAvatarUrl,
  coverPhoto,
  weddingDateDisplay,
  shortDate,
  themeId,
  isVip = false,
  isBirthday = false,
  birthdayAge,
  contained = false,
  guestName,
  normalizedPasscode = '',
  pinInput,
  pinError,
  onPinChange,
  onValidatePin,
  oceanRouteLabel,
  customCardContent,
  customSubtitle,
  customButtonLabel,
}) => {
  // Opening choreography phases:
  // 'sealed' -> 'unsealing' (wax breaks, flap starts opening) -> 'lifting' (flap behind card, card rises up & out!) -> calls onOpen()
  const [phase, setPhase] = useState<'sealed' | 'unsealing' | 'lifting' | 'finishing'>('sealed');
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 4, ry: 0 });
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    if (!isOpen) {
      clearTimers();
      setPhase('sealed');
    }
    return () => clearTimers();
  }, [isOpen]);

  const palette = getEnvelopePalette(themeId, isBirthday);
  const initials = isBirthday
    ? groomName.trim().charAt(0).toUpperCase() || 'H'
    : `${groomName.trim().charAt(0).toUpperCase() || 'N'} & ${brideName.trim().charAt(0).toUpperCase() || 'A'}`;
  const isCrimson = themeId === 'royal-crimson';
  const isOcean = themeId === 'ocean-azure';
  const isY2k = themeId === 'genz-y2k-pop';
  const isMidnight = themeId === 'midnight-velvet';

  const triggerOpenSequence = () => {
    if (phase !== 'sealed') return;
    if (!onValidatePin()) return;

    // Immediately unlock audio inside user click gesture!
    onStartOpen?.();

    setTilt({ rx: 0, ry: 0 });
    setPhase('unsealing');

    // At 560ms: flap has cleanly passed 90deg -> switch flap behind card and lift the physical wedding card UP & OUT!
    const t1 = window.setTimeout(() => {
      setPhase('lifting');
    }, 560);

    // At 1520ms: envelope fades gracefully downward while card illuminates forward
    const t2 = window.setTimeout(() => {
      setPhase('finishing');
    }, 1520);

    // At 1920ms: hand off seamlessly to the open invitation
    const t3 = window.setTimeout(() => {
      onOpen();
    }, 1920);

    timersRef.current = [t1, t2, t3];
  };

  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (phase !== 'sealed') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2; // -1..1
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2; // -1..1
    setTilt({
      rx: Math.max(-10, Math.min(12, 4 - ny * 8)),
      ry: Math.max(-12, Math.min(12, nx * 10)),
    });
  };

  const handleStageMouseLeave = () => {
    if (phase !== 'sealed') return;
    setTilt({ rx: 4, ry: 0 });
  };

  const isFlapOpen = phase !== 'sealed';
  const isCardRising = phase === 'lifting' || phase === 'finishing';
  const isFinishing = phase === 'finishing';

  const envelopeHeightClass = contained ? 'h-[224px]' : 'h-[252px] sm:h-[286px]';
  const cardLiftY = contained ? -148 : -178;

  return (
    <AnimatePresence>
      {!isOpen && (
        <motion.div
          key={`envelope-3d-${themeId}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: isFinishing ? 0 : 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } }}
          transition={{ duration: isFinishing ? 0.45 : 0.85, ease: [0.22, 1, 0.36, 1] }}
          onMouseMove={handleStageMouseMove}
          onMouseLeave={handleStageMouseLeave}
          style={{ background: palette.backdrop }}
          className={`${
            contained ? 'absolute inset-0 z-40' : 'fixed inset-0 z-50'
          } flex flex-col items-center justify-center overflow-y-auto px-4 py-6 backdrop-blur-md`}
        >
          {/* Ambient radial spotlight behind the 3D envelope */}
          <motion.div
            aria-hidden="true"
            animate={{
              scale: isCardRising ? 1.55 : [1, 1.08, 1],
              opacity: isCardRising ? 0.85 : [0.45, 0.65, 0.45],
            }}
            transition={{
              duration: isCardRising ? 0.9 : 4.2,
              repeat: isCardRising ? 0 : Infinity,
              ease: 'easeInOut',
            }}
            style={{
              background: `radial-gradient(circle, ${palette.ambientGlow} 0%, rgba(0,0,0,0) 68%)`,
            }}
            className="pointer-events-none absolute left-1/2 top-[44%] h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-2xl"
          />

          {/* Top Floating Title Above 3D Envelope */}
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{
              opacity: isFlapOpen ? 0 : 1,
              y: isFlapOpen ? -24 : 0,
            }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 mb-5 text-center sm:mb-7"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/25 px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.24em] text-[#F5DFA9] backdrop-blur-sm">
              {isBirthday ? (
                <Cake className="h-3 w-3 text-[#F5DFA9]" />
              ) : isOcean ? (
                <Plane className="h-3 w-3 text-[#7DD3FC]" />
              ) : isVip ? (
                <Crown className="h-3 w-3 text-[#F5DFA9]" />
              ) : (
                <Sparkles className="h-3 w-3 text-[#F5DFA9]" />
              )}
              <span>
                {customSubtitle ||
                  (isBirthday
                    ? 'Thiệp Mời Sinh Nhật 3D'
                    : isOcean && oceanRouteLabel
                      ? oceanRouteLabel
                      : isCrimson
                        ? 'Hỷ Thiệp Hoàng Gia 3D'
                        : isVip
                          ? 'Phong Bì Thiệp Cưới 3D VIP'
                          : 'Thiệp Cưới Điện Tử 3D')}
              </span>
            </div>

            {isVip && guestName && guestName.trim().length > 0 && (
              <div className="mt-2.5 inline-block rounded-2xl border border-[#E8CFA0]/45 bg-black/35 px-4 py-1.5 backdrop-blur-sm">
                <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#E8CFA0]/90">
                  Trân Trọng Kính Mời Riêng
                </p>
                <p className="font-serif text-base font-bold text-white sm:text-lg">
                  {guestName.trim()}
                </p>
              </div>
            )}
          </motion.div>

          {/* TRUE 3D PERSPECTIVE ENVELOPE STAGE */}
          <div
            style={{ perspective: '1500px' }}
            className={`relative z-20 flex w-full ${
              contained ? 'max-w-[330px]' : 'max-w-[380px] sm:max-w-[430px]'
            } flex-col items-center`}
          >
            {/* 3D Envelope Assembly (Rotates & Floats in Real 3D Space) */}
            <motion.div
              initial={{ opacity: 0, y: 64, scale: 0.84, rotateX: 22, rotateY: -6 }}
              animate={{
                opacity: isFinishing ? 0 : 1,
                y: isFinishing ? 105 : isCardRising ? 68 : 0,
                scale: isFinishing ? 0.92 : 1,
                rotateX: isCardRising ? 8 : tilt.rx,
                rotateY: isCardRising ? 0 : tilt.ry,
              }}
              transition={{
                duration: phase === 'sealed' ? 0.55 : 0.9,
                ease: [0.16, 1, 0.3, 1],
              }}
              style={{ transformStyle: 'preserve-3d' }}
              className={`relative w-full ${envelopeHeightClass}`}
            >
              {/* Subtle Idle 3D Breathing Wrapper */}
              <motion.div
                animate={
                  phase === 'sealed'
                    ? {
                        y: [0, -6, 0],
                        rotateZ: [-0.4, 0.4, -0.4],
                      }
                    : { y: 0, rotateZ: 0 }
                }
                transition={{
                  duration: 4.5,
                  repeat: phase === 'sealed' ? Infinity : 0,
                  ease: 'easeInOut',
                }}
                style={{ transformStyle: 'preserve-3d' }}
                className="relative h-full w-full"
              >
                {/* LAYER 1 (z=-8px, z-10): Back Wall of Envelope + Ornate Inner Liner */}
                <div
                  style={{
                    background: palette.envBase,
                    transform: 'translateZ(-8px)',
                    boxShadow:
                      '0 34px 70px -16px rgba(0, 0, 0, 0.65), 0 12px 24px -8px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255,255,255,0.28)',
                  }}
                  className="absolute inset-0 z-10 rounded-[16px] border border-white/15"
                >
                  {/* Luxury Inner Liner visible when top flap opens */}
                  <div
                    style={{
                      background: palette.linerBg,
                      backgroundImage: `radial-gradient(${palette.linerPatternColor} 1.4px, transparent 1.4px), radial-gradient(${palette.linerPatternColor} 1.4px, transparent 1.4px)`,
                      backgroundSize: '18px 18px',
                      backgroundPosition: '0 0, 9px 9px',
                    }}
                    className="absolute inset-2 rounded-[12px] opacity-95 shadow-inner"
                  />
                </div>

                {/* LAYER 2 (z=0px -> z=18px on finish, z-25): Physical Inner Wedding Invitation Card
                    Strictly parallel to envelope plane (rotateX: 0) so it NEVER slices through the back wall! */}
                <motion.div
                  initial={false}
                  animate={{
                    y: isFinishing ? cardLiftY - 34 : isCardRising ? cardLiftY : 6,
                    scale: isFinishing ? 1.08 : isCardRising ? 1.02 : 0.94,
                    z: isFinishing ? 18 : 0,
                  }}
                  transition={{
                    duration: isFinishing ? 0.48 : 0.95,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  style={{
                    background: palette.cardBg,
                    borderColor: palette.cardBorder,
                    color: palette.cardText,
                    boxShadow: isCardRising
                      ? `0 24px 60px -10px rgba(0,0,0,0.55), 0 0 38px ${palette.ambientGlow}`
                      : '0 6px 18px rgba(0,0,0,0.22)',
                  }}
                  className="absolute inset-x-3.5 bottom-3 top-2 z-[25] flex flex-col items-center justify-start overflow-hidden rounded-[12px] border-2 px-4 pb-3 pt-4 text-center sm:pt-5"
                >
                  {/* Double inner foil frame on the rising cardstock */}
                  <div
                    style={{ borderColor: palette.cardBorder }}
                    className="pointer-events-none absolute inset-1.5 rounded-[8px] border opacity-45"
                  />

                  {customCardContent ? (
                    <div className="relative z-10 flex w-full flex-col items-center">
                      {customCardContent}
                    </div>
                  ) : (
                    <div className="relative z-10 flex w-full flex-col items-center">
                      <p
                        style={{ color: palette.cardMuted }}
                        className="text-[9px] font-bold uppercase tracking-[0.26em]"
                      >
                        {isBirthday
                          ? birthdayAge || 'Happy Birthday'
                          : isCrimson
                            ? 'Lễ Thành Hôn'
                            : 'Save The Date'}
                      </p>

                      {/* Real couple portrait photo peeking on the rising card */}
                      <div className="mt-2 flex items-center justify-center">
                        {groomAvatarUrl && brideAvatarUrl && !isBirthday ? (
                          <div className="flex items-center -space-x-2.5">
                            <img
                              src={groomAvatarUrl}
                              alt={groomName}
                              style={{ borderColor: palette.cardBorder }}
                              className="h-14 w-14 rounded-full border-2 object-cover shadow-md sm:h-16 sm:w-16"
                            />
                            <img
                              src={brideAvatarUrl}
                              alt={brideName}
                              style={{ borderColor: palette.cardBorder }}
                              className="h-14 w-14 rounded-full border-2 object-cover shadow-md sm:h-16 sm:w-16"
                            />
                          </div>
                        ) : (
                          <div
                            style={{ borderColor: palette.cardBorder }}
                            className="h-16 w-24 overflow-hidden rounded-xl border-2 shadow-md sm:h-20 sm:w-28"
                          >
                            <img
                              src={coverPhoto}
                              alt={`${groomName} ${brideName}`}
                              className="h-full w-full object-cover"
                            />
                          </div>
                        )}
                      </div>

                      <h3 className="mt-2 font-serif text-lg font-bold leading-tight sm:text-2xl">
                        {isBirthday ? (
                          groomName
                        ) : (
                          <>
                            {groomName}
                            <span style={{ color: palette.trimColor }} className="mx-1.5 italic">
                              &amp;
                            </span>
                            {brideName}
                          </>
                        )}
                      </h3>

                      <p
                        style={{ color: palette.cardMuted }}
                        className="mt-0.5 text-[11px] font-semibold tracking-wider"
                      >
                        {shortDate || weddingDateDisplay}
                      </p>
                    </div>
                  )}
                </motion.div>

                {/* LAYER 3 (z=+4px, z-30): Left & Right Folded Diagonal Side Flaps */}
                <div
                  aria-hidden="true"
                  style={{
                    background: palette.envLeftFlap,
                    clipPath: 'polygon(0 0, 50% 54%, 0 100%)',
                    transform: 'translateZ(4px)',
                  }}
                  className="pointer-events-none absolute inset-0 z-30 rounded-l-[16px]"
                />
                <div
                  aria-hidden="true"
                  style={{
                    background: palette.envRightFlap,
                    clipPath: 'polygon(100% 0, 50% 54%, 100% 100%)',
                    transform: 'translateZ(4px)',
                  }}
                  className="pointer-events-none absolute inset-0 z-30 rounded-r-[16px]"
                />

                {/* LAYER 4 (z=+5px, z-32): Bottom Front Pocket Flap + Embossed Gold Trim & Monogram */}
                <div
                  style={{
                    background: palette.envBottomFlap,
                    clipPath: 'polygon(0 100%, 0 42%, 50% 53%, 100% 42%, 100% 100%)',
                    transform: 'translateZ(5px)',
                  }}
                  className="pointer-events-none absolute inset-0 z-[32] rounded-b-[16px]"
                >
                  {/* Specular paper sheen sweeping gently across the pocket */}
                  <motion.div
                    aria-hidden="true"
                    animate={{ x: ['-120%', '220%'] }}
                    transition={{ duration: 4.8, repeat: Infinity, repeatDelay: 2.2, ease: 'easeInOut' }}
                    className="absolute inset-y-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/18 to-transparent"
                  />
                </div>

                {/* Crisp Metallic Crease Lines & Printed Front Pocket Details (z=+6px, z-34) */}
                <svg
                  viewBox="0 0 400 280"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  style={{ transform: 'translateZ(6px)' }}
                  className="pointer-events-none absolute inset-0 z-[34] h-full w-full"
                >
                  <polyline
                    points="2,118 200,148 398,118"
                    fill="none"
                    stroke={palette.trimColor}
                    strokeWidth="1.4"
                    strokeOpacity="0.65"
                  />
                  <line
                    x1="2"
                    y1="278"
                    x2="176"
                    y2="144"
                    stroke={palette.trimColor}
                    strokeWidth="0.9"
                    strokeOpacity="0.32"
                  />
                  <line
                    x1="398"
                    y1="278"
                    x2="224"
                    y2="144"
                    stroke={palette.trimColor}
                    strokeWidth="0.9"
                    strokeOpacity="0.32"
                  />
                </svg>

                {/* Front Pocket Typography (Couple Names & Date printed in foil, z=+7px) */}
                <div
                  style={{ color: palette.textOnEnv, transform: 'translateZ(7px)' }}
                  className="pointer-events-none absolute inset-x-4 bottom-4 z-[35] text-center sm:bottom-5"
                >
                  <p
                    style={{ color: palette.accentText }}
                    className="text-[9px] font-bold uppercase tracking-[0.26em] opacity-90"
                  >
                    {isBirthday ? birthdayAge || 'HAPPY BIRTHDAY' : initials}
                  </p>
                  <h2 className="mt-0.5 truncate font-serif text-lg font-semibold tracking-tight sm:text-[22px]">
                    {isBirthday ? (
                      groomName
                    ) : (
                      <>
                        {groomName}
                        <span style={{ color: palette.trimColor }} className="mx-1.5 italic">
                          &amp;
                        </span>
                        {brideName}
                      </>
                    )}
                  </h2>
                  <p className="mt-0.5 text-[10px] font-medium tracking-[0.18em] opacity-75">
                    {weddingDateDisplay}
                  </p>
                </div>

                {/* LAYER 5 (z=+9px when sealed -> moves to z=-4px behind card once open!):
                    TRUE 3D HINGED TOP TRIANGULAR FLAP WITH FRONT & BACK LINED FACES */}
                <motion.div
                  initial={false}
                  animate={{
                    rotateX: isFlapOpen ? -178 : 0,
                    z: isCardRising ? -4 : 9,
                  }}
                  transition={{
                    rotateX: {
                      duration: 0.88,
                      delay: isFlapOpen ? 0.12 : 0,
                      ease: [0.22, 1, 0.36, 1],
                    },
                    z: { duration: 0.05 },
                  }}
                  style={{
                    transformOrigin: 'top center',
                    transformStyle: 'preserve-3d',
                    zIndex: isCardRising ? 14 : 40,
                  }}
                  className="pointer-events-none absolute inset-x-0 top-0 h-[58%]"
                >
                  {/* FRONT FACE OF TOP FLAP (Closed state) */}
                  <div
                    style={{
                      background: palette.envTopFlap,
                      clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                    }}
                    className="absolute inset-0 rounded-t-[16px]"
                  >
                    <svg
                      viewBox="0 0 400 170"
                      preserveAspectRatio="none"
                      className="h-full w-full"
                    >
                      <polyline
                        points="6,2 200,164 394,2"
                        fill="none"
                        stroke={palette.trimColor}
                        strokeWidth="2.2"
                        strokeOpacity="0.78"
                      />
                    </svg>
                    <div
                      style={{ color: palette.accentText }}
                      className="absolute inset-x-0 top-4 flex flex-col items-center text-center sm:top-5"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          style={{ backgroundColor: palette.trimColor }}
                          className="h-px w-7 opacity-65"
                        />
                        {isMidnight ? (
                          <Star className="h-3 w-3 fill-current" />
                        ) : (
                          <Sparkles className="h-3 w-3" />
                        )}
                        <span
                          style={{ backgroundColor: palette.trimColor }}
                          className="h-px w-7 opacity-65"
                        />
                      </div>
                      <span className="mt-1 text-[9px] font-bold uppercase tracking-[0.28em]">
                        {isBirthday ? 'Happy Birthday' : 'Trân Trọng Kính Mời'}
                      </span>
                    </div>
                  </div>

                  {/* BACK FACE OF TOP FLAP (Ornate Inner Liner revealed as flap folds backward in 3D!) */}
                  <div
                    style={{
                      background: palette.linerBg,
                      backgroundImage: `radial-gradient(${palette.linerPatternColor} 1.4px, transparent 1.4px), radial-gradient(${palette.linerPatternColor} 1.4px, transparent 1.4px)`,
                      backgroundSize: '16px 16px',
                      backgroundPosition: '0 0, 8px 8px',
                      clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                      transform: 'rotateX(180deg)',
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                    }}
                    className="absolute inset-0 rounded-t-[16px]"
                  >
                    <svg
                      viewBox="0 0 400 170"
                      preserveAspectRatio="none"
                      className="h-full w-full"
                    >
                      <polyline
                        points="8,4 200,160 392,4"
                        fill="none"
                        stroke="rgba(255,255,255,0.45)"
                        strokeWidth="1.5"
                      />
                    </svg>
                  </div>
                </motion.div>

                {/* LAYER 6 (z=+14px, z-50): 3D MOLDED WAX SEAL BUTTON + SPARKLE BURST ON BREAK */}
                <div
                  style={{ transform: 'translate(-50%, -50%) translateZ(14px)' }}
                  className="absolute left-1/2 top-[54%] z-50"
                >
                  {/* Radial Golden Sparkle Burst when wax seal breaks */}
                  {phase === 'unsealing' &&
                    SPARKLE_ANGLES.map((deg) => {
                      const rad = (deg * Math.PI) / 180;
                      const tx = Math.cos(rad) * 64;
                      const ty = Math.sin(rad) * 64;
                      return (
                        <motion.span
                          key={deg}
                          initial={{ x: 0, y: 0, scale: 0.4, opacity: 1 }}
                          animate={{ x: tx, y: ty, scale: 1.2, opacity: 0 }}
                          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                          style={{ backgroundColor: palette.trimColor }}
                          className="pointer-events-none absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full shadow-[0_0_10px_#F5DFA9]"
                        />
                      );
                    })}

                  <motion.button
                    type="button"
                    onClick={triggerOpenSequence}
                    disabled={phase !== 'sealed'}
                    initial={{ scale: 1, opacity: 1, rotate: 0 }}
                    animate={
                      isFlapOpen
                        ? { scale: 1.35, y: -18, rotate: -16, opacity: 0 }
                        : { scale: [1, 1.06, 1], opacity: 1, rotate: 0 }
                    }
                    transition={
                      isFlapOpen
                        ? { duration: 0.36, ease: [0.22, 1, 0.36, 1] }
                        : { duration: 2.3, repeat: Infinity, ease: 'easeInOut' }
                    }
                    whileHover={phase === 'sealed' ? { scale: 1.12 } : undefined}
                    whileTap={phase === 'sealed' ? { scale: 0.93 } : undefined}
                    style={{
                      background: palette.waxOuter,
                      color: palette.waxText,
                      boxShadow: `0 12px 28px rgba(0,0,0,0.48), 0 0 26px ${palette.waxGlow}, inset 0 2px 3px rgba(255,255,255,0.55), inset 0 -3px 6px rgba(0,0,0,0.35)`,
                    }}
                    aria-label="Chạm dấu sáp 3D để mở phong bì thiệp"
                    className="group relative flex h-[68px] w-[68px] cursor-pointer items-center justify-center rounded-full sm:h-[76px] sm:w-[76px]"
                  >
                    {/* Molded recessed inner wax stamp */}
                    <span
                      style={{
                        background: palette.waxInner,
                        boxShadow:
                          'inset 0 2px 5px rgba(0,0,0,0.35), inset 0 -1px 2px rgba(255,255,255,0.4)',
                      }}
                      className="flex h-[52px] w-[52px] items-center justify-center rounded-full border border-white/40 sm:h-[58px] sm:w-[58px]"
                    >
                      {isBirthday ? (
                        <Cake className="h-6 w-6 drop-shadow-sm transition-transform duration-300 group-hover:scale-110" />
                      ) : isCrimson ? (
                        <span className="font-serif text-2xl font-bold leading-none drop-shadow-sm">
                          囍
                        </span>
                      ) : isOcean ? (
                        <Plane className="h-5 w-5 drop-shadow-sm transition-transform duration-300 group-hover:scale-110" />
                      ) : isY2k ? (
                        <Disc3 className="h-6 w-6 animate-spin-slow drop-shadow-sm" />
                      ) : (
                        <Heart className="h-6 w-6 fill-current drop-shadow-sm transition-transform duration-300 group-hover:scale-110" />
                      )}
                    </span>
                  </motion.button>
                </div>
              </motion.div>
            </motion.div>

            {/* Realistic Floating 3D Floor Shadow beneath the envelope */}
            <motion.div
              aria-hidden="true"
              animate={
                isFlapOpen
                  ? { opacity: 0, scaleX: 0.7 }
                  : { opacity: [0.55, 0.38, 0.55], scaleX: [1, 0.92, 1] }
              }
              transition={{
                duration: isFlapOpen ? 0.5 : 4.5,
                repeat: isFlapOpen ? 0 : Infinity,
                ease: 'easeInOut',
              }}
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(0,0,0,0.58) 0%, rgba(0,0,0,0) 72%)',
              }}
              className="pointer-events-none mt-4 h-5 w-[82%] rounded-full blur-xs"
            />
          </div>

          {/* Bottom Controls: PIN Input (if enabled) + Open 3D Button */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{
              opacity: isFlapOpen ? 0 : 1,
              y: isFlapOpen ? 24 : 0,
            }}
            transition={{ duration: 0.55, delay: phase === 'sealed' ? 0.25 : 0 }}
            className={`relative z-20 mt-4 w-full ${
              contained ? 'max-w-[310px]' : 'max-w-[360px]'
            } text-center`}
          >
            {normalizedPasscode && (
              <div className="mb-3">
                <div
                  className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 backdrop-blur-md ${
                    pinError
                      ? 'border-rose-400 bg-rose-950/60 text-white'
                      : 'border-[#E8CFA0]/45 bg-black/40 text-white'
                  }`}
                >
                  <Lock className="h-3.5 w-3.5 shrink-0 text-[#E8CFA0]" />
                  <input
                    type="password"
                    value={pinInput}
                    onChange={(e) => onPinChange(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        triggerOpenSequence();
                      }
                    }}
                    placeholder="Nhập mã khóa thiệp riêng tư..."
                    className="w-full bg-transparent text-xs text-white outline-none placeholder:text-white/60"
                  />
                </div>
                {pinError && (
                  <p className="mt-1 text-[10px] font-semibold text-rose-300">
                    Mã khóa chưa đúng — vui lòng kiểm tra lại với gia chủ.
                  </p>
                )}
              </div>
            )}

            <motion.button
              type="button"
              onClick={triggerOpenSequence}
              disabled={phase !== 'sealed'}
              whileHover={{ y: -2, scale: 1.01 }}
              whileTap={{ scale: 0.97 }}
              className={`inline-flex w-full cursor-pointer items-center justify-center gap-2 px-6 py-3 text-xs font-bold tracking-wide transition sm:text-sm ${palette.btnClass}`}
            >
              {normalizedPasscode ? (
                <Lock className="h-4 w-4" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              <span>
                {customButtonLabel ||
                  (normalizedPasscode
                    ? 'Mở Khóa & Mở Phong Bì 3D'
                    : isBirthday
                      ? 'Chạm Mở Phong Bì Sinh Nhật 3D'
                      : 'Chạm Dấu Sáp Để Mở Phong Bì 3D')}
              </span>
            </motion.button>

            <p className="mt-2.5 text-[11px] text-white/70">
              Chạm vào dấu sáp nổi để lật nắp phong bì 3D &amp; phát nhạc nền
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
