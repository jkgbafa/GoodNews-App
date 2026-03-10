/**
 * DHM Quote Card Templates
 *
 * Each template defines the visual style for a quote graphic.
 * Templates are rendered as React components and exported as PNG via html-to-image.
 */

export interface QuoteTemplate {
  id: string;
  name: string;
  description: string;
  /** Width x Height in pixels */
  width: number;
  height: number;
  /** Background styling */
  bgStyle: React.CSSProperties;
  /** Overlay gradient on top of the uploaded photo */
  overlayStyle: React.CSSProperties;
  /** Quote text styling */
  quoteStyle: React.CSSProperties;
  /** Author name styling */
  authorStyle: React.CSSProperties;
  /** Logo position */
  logoPosition: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  /** Photo position */
  photoPosition: 'left' | 'right' | 'bottom' | 'full-bg';
  /** Photo sizing */
  photoStyle: React.CSSProperties;
  /** Quote container position/sizing */
  quoteContainerStyle: React.CSSProperties;
  /** Whether to show decorative quote marks */
  showQuoteMarks: boolean;
  /** Highlight color for bold text */
  highlightColor: string;
  /** Overall aspect ratio label */
  aspectLabel: string;
}

export const TEMPLATES: QuoteTemplate[] = [
  {
    id: 'dhm-dark-right',
    name: 'DHM Classic',
    description:
      'Dark background, speaker left, quote right. Like the official DHM style.',
    width: 1080,
    height: 1080,
    bgStyle: {
      background:
        'linear-gradient(135deg, #0a0a1a 0%, #1a0a2e 50%, #0a1a2a 100%)'
    },
    overlayStyle: {
      background:
        'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.7) 40%, rgba(0,0,0,0.85) 100%)'
    },
    quoteStyle: {
      color: '#ffffff',
      fontSize: '36px',
      fontWeight: '400',
      lineHeight: '1.4',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    },
    authorStyle: {
      color: '#ffffff',
      fontSize: '16px',
      fontWeight: '300',
      fontStyle: 'italic',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    },
    logoPosition: 'top-left',
    photoPosition: 'left',
    photoStyle: {
      width: '55%',
      height: '100%',
      objectFit: 'cover' as const,
      objectPosition: 'center top'
    },
    quoteContainerStyle: {
      position: 'absolute' as const,
      right: '0',
      top: '0',
      width: '55%',
      height: '100%',
      display: 'flex',
      flexDirection: 'column' as const,
      justifyContent: 'center',
      padding: '60px 50px'
    },
    showQuoteMarks: false,
    highlightColor: '#ffffff',
    aspectLabel: '1:1 Square'
  },
  {
    id: 'dhm-quote-marks',
    name: 'DHM Signature',
    description:
      'Large red quote marks, speaker at bottom, signature. Premium feel.',
    width: 1080,
    height: 1080,
    bgStyle: {
      background:
        'linear-gradient(180deg, #0d0d1a 0%, #1a0a20 40%, #0a0a1a 100%)'
    },
    overlayStyle: {
      background:
        'linear-gradient(to top, transparent 0%, rgba(0,0,0,0.6) 30%, rgba(0,0,0,0.85) 60%, rgba(0,0,0,0.9) 100%)'
    },
    quoteStyle: {
      color: '#ffffff',
      fontSize: '38px',
      fontWeight: '500',
      lineHeight: '1.35',
      textAlign: 'center' as const,
      fontFamily: 'system-ui, -apple-system, sans-serif'
    },
    authorStyle: {
      color: '#ffffff',
      fontSize: '24px',
      fontWeight: '300',
      fontStyle: 'italic',
      fontFamily: 'cursive, serif'
    },
    logoPosition: 'top-right',
    photoPosition: 'bottom',
    photoStyle: {
      width: '100%',
      height: '50%',
      objectFit: 'cover' as const,
      objectPosition: 'center top',
      position: 'absolute' as const,
      bottom: '0'
    },
    quoteContainerStyle: {
      position: 'absolute' as const,
      top: '0',
      left: '0',
      width: '100%',
      height: '65%',
      display: 'flex',
      flexDirection: 'column' as const,
      justifyContent: 'center',
      alignItems: 'center',
      padding: '60px 70px',
      zIndex: 2
    },
    showQuoteMarks: true,
    highlightColor: '#ef4444',
    aspectLabel: '1:1 Square'
  },
  {
    id: 'dhm-full-bg',
    name: 'DHM Full Photo',
    description: 'Speaker fills background, quote overlay with dark gradient.',
    width: 1080,
    height: 1080,
    bgStyle: {
      background: '#000000'
    },
    overlayStyle: {
      background:
        'linear-gradient(to bottom, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.5) 40%, rgba(0,0,0,0.8) 100%)'
    },
    quoteStyle: {
      color: '#ffffff',
      fontSize: '34px',
      fontWeight: '600',
      lineHeight: '1.35',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    },
    authorStyle: {
      color: 'rgba(255,255,255,0.7)',
      fontSize: '18px',
      fontWeight: '400',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    },
    logoPosition: 'top-left',
    photoPosition: 'full-bg',
    photoStyle: {
      width: '100%',
      height: '100%',
      objectFit: 'cover' as const,
      objectPosition: 'center'
    },
    quoteContainerStyle: {
      position: 'absolute' as const,
      bottom: '0',
      left: '0',
      width: '100%',
      padding: '60px 50px',
      zIndex: 2
    },
    showQuoteMarks: false,
    highlightColor: '#22d3ee',
    aspectLabel: '1:1 Square'
  },
  {
    id: 'dhm-story',
    name: 'DHM Story',
    description: 'Vertical format for Instagram/Facebook Stories.',
    width: 1080,
    height: 1920,
    bgStyle: {
      background:
        'linear-gradient(180deg, #0a0a1a 0%, #1a0a2e 50%, #0a1a2a 100%)'
    },
    overlayStyle: {
      background:
        'linear-gradient(to top, transparent 0%, rgba(0,0,0,0.5) 40%, rgba(0,0,0,0.85) 100%)'
    },
    quoteStyle: {
      color: '#ffffff',
      fontSize: '44px',
      fontWeight: '500',
      lineHeight: '1.35',
      textAlign: 'center' as const,
      fontFamily: 'system-ui, -apple-system, sans-serif'
    },
    authorStyle: {
      color: 'rgba(255,255,255,0.7)',
      fontSize: '22px',
      fontWeight: '300',
      fontStyle: 'italic',
      fontFamily: 'cursive, serif'
    },
    logoPosition: 'top-right',
    photoPosition: 'bottom',
    photoStyle: {
      width: '100%',
      height: '55%',
      objectFit: 'cover' as const,
      objectPosition: 'center top',
      position: 'absolute' as const,
      bottom: '0'
    },
    quoteContainerStyle: {
      position: 'absolute' as const,
      top: '0',
      left: '0',
      width: '100%',
      height: '55%',
      display: 'flex',
      flexDirection: 'column' as const,
      justifyContent: 'center',
      alignItems: 'center',
      padding: '80px 50px',
      zIndex: 2
    },
    showQuoteMarks: true,
    highlightColor: '#ef4444',
    aspectLabel: '9:16 Story'
  }
];

/** Default DHM logo text (SVG-based, no external file needed) */
export const DHM_LOGO_TEXT = 'DHMM';
export const DHM_LOGO_SUBTITLE = 'DAG HEWARD-MILLS MINISTRIES';
