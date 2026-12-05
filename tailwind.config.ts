import type { Config } from 'tailwindcss';

// Renkler src/lib/brand.ts + yönetim panelindeki "Marka renkleri" ayarından
// CSS değişkeni olarak gelir. Burada yalnızca değişkenlere bağlanır.
const v = (name: string) => `rgb(var(--zk-${name}) / <alpha-value>)`;

export default {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: v('black'),
        bone: v('bone'),
        blood: v('red'),
        coal: v('coal'),
        paper: v('white'),
      },
      fontFamily: {
        display: ['Anton', 'Impact', 'sans-serif'],
        sans: ['"Archivo Variable"', 'Archivo', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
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
