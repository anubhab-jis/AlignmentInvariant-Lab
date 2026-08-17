import type {Metadata} from 'next';
import './globals.css'; // Global styles

export const metadata: Metadata = {
  title: 'AlignmentInvariant Lab - Empirical AI Alignment Stress Testing',
  description: 'An empirical safety evaluation framework stress-testing LLM behavioral stability under controlled perturbations.',
  openGraph: {
    title: 'AlignmentInvariant Lab',
    description: 'An empirical safety evaluation framework stress-testing LLM behavioral stability under controlled perturbations.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AlignmentInvariant Lab',
    description: 'An empirical safety evaluation framework stress-testing LLM behavioral stability under controlled perturbations.',
  },
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
