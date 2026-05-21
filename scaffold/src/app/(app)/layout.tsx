import { BottomTabs } from '@/components/BottomTabs';

/**
 * Shell layout for authenticated screens (Home / Plan / Log / Coach / Settings).
 * Production wiring should redirect to / if no session.
 */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh pb-20 safe-top">
      <main>{children}</main>
      <BottomTabs />
    </div>
  );
}
