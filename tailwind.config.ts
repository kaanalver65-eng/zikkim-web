import type { Config } from 'tailwindcss';
import { FONT_STACKS } from './src/lib/theme';

// Renkler src/lib/theme.ts (BRAND_COLORS) + yönetim panelindeki "Marka renkleri"
// ayarından CSS değişkeni olarak gelir. Burada yalnızca değişkenlere bağlanır.
const v = (name: string) => `rgb(var(--zk-${name}) / <alpha-value>)`;

export default {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: v('black'),      // Obsidian Black
        coal: v('coal'),      // Charcoal
        bone: v('bone'),      // Bone Ivory
        silver: v('silver'),  // Antique Silver
        nazar: { DEFAULT: v('red'), soft: 'rgb(var(--zk-nazar-soft) / <alpha-value>)' }, // Nazar Blue (vurgu)
        cobalt: v('cobalt'),  // Deep Cobalt
        paper: v('white'),
        blood: v('red'),      // V1 geriye uyumluluk takma adı → nazar
        accent: 'rgb(var(--accent) / <alpha-value>)', // zemine göre okunur vurgu metni
        error: 'rgb(var(--error) / <alpha-value>)',
      },
      fontFamily: FONT_STACKS,
      letterSpacing: { tightest: '-0.03em' },
      screens: { xs: '390px', '3xl': '1920px' },
      keyframes: {
        marquee: { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
      },
      animation: { marquee: 'marquee 38s linear infinite' },
    },
  },
  plugins: [],
} satisfies Config;
