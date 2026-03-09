import { Montserrat, JetBrains_Mono } from 'next/font/google';
import { cn } from '@/lib/utils';

const fontSans = Montserrat({
  subsets: ['latin'],
  variable: '--font-montserrat',
  weight: ['300', '400', '500', '600', '700']
});

const fontMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  weight: ['400', '500']
});

export const fontVariables = cn(fontSans.variable, fontMono.variable);
