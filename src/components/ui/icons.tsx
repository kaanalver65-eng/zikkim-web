// Projeye özel, kare uçlu, 1.75px çizgili ikon seti.
type P = { className?: string };
const base = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.75, strokeLinecap: 'square' as const, strokeLinejoin: 'miter' as const };
export const IconSearch = ({ className = 'h-5 w-5' }: P) => (<svg viewBox="0 0 24 24" className={className} {...base}><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5L21 21" /></svg>);
export const IconUser = ({ className = 'h-5 w-5' }: P) => (<svg viewBox="0 0 24 24" className={className} {...base}><circle cx="12" cy="8" r="4" /><path d="M4 21v-1.5C4 16.5 7 15 12 15s8 1.5 8 4.5V21" /></svg>);
export const IconBag = ({ className = 'h-5 w-5' }: P) => (<svg viewBox="0 0 24 24" className={className} {...base}><path d="M4 7h16l-1.2 14H5.2L4 7z" /><path d="M8.5 10V6a3.5 3.5 0 017 0v4" /></svg>);
export const IconClose = ({ className = 'h-5 w-5' }: P) => (<svg viewBox="0 0 24 24" className={className} {...base}><path d="M5 5l14 14M19 5L5 19" /></svg>);
export const IconMenu = ({ className = 'h-5 w-5' }: P) => (<svg viewBox="0 0 24 24" className={className} {...base}><path d="M3 7h18M3 12h18M3 17h12" /></svg>);
export const IconArrow = ({ className = 'h-4 w-4' }: P) => (<svg viewBox="0 0 24 24" className={className} {...base}><path d="M4 12h15M13 6l6 6-6 6" /></svg>);
export const IconArrowLeft = ({ className = 'h-4 w-4' }: P) => (<svg viewBox="0 0 24 24" className={className} {...base}><path d="M20 12H5M11 6l-6 6 6 6" /></svg>);
export const IconPlus = ({ className = 'h-4 w-4' }: P) => (<svg viewBox="0 0 24 24" className={className} {...base}><path d="M12 5v14M5 12h14" /></svg>);
export const IconMinus = ({ className = 'h-4 w-4' }: P) => (<svg viewBox="0 0 24 24" className={className} {...base}><path d="M5 12h14" /></svg>);
export const IconPin = ({ className = 'h-5 w-5' }: P) => (<svg viewBox="0 0 24 24" className={className} {...base}><path d="M12 21s-7-6.2-7-11.5A7 7 0 0119 9.5C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>);
export const IconPlay = ({ className = 'h-6 w-6' }: P) => (<svg viewBox="0 0 24 24" className={className}><path d="M7 4.5v15l13-7.5-13-7.5z" fill="currentColor" /></svg>);
export const IconLocate = ({ className = 'h-5 w-5' }: P) => (<svg viewBox="0 0 24 24" className={className} {...base}><circle cx="12" cy="12" r="6" /><path d="M12 2v4M12 18v4M2 12h4M18 12h4" /></svg>);
