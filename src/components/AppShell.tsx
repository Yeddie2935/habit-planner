import type { ReactNode } from "react";

interface AppShellProps {
  header: ReactNode;
  sidebar: ReactNode;
  children: ReactNode;
}

export function AppShell({ header, sidebar, children }: AppShellProps) {
  return (
    <div className="min-h-screen px-4 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
      <div className="mx-auto max-w-[1560px]">
        <div className="panel-surface relative overflow-hidden rounded-2xl">
          <div className="relative border-b border-[color:var(--line)] px-6 py-6 sm:px-8 sm:py-7">{header}</div>

          <div className="grid gap-6 p-4 sm:p-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8 lg:p-8">
            <main className="min-w-0">{children}</main>
            <aside className="min-w-0">{sidebar}</aside>
          </div>
        </div>
      </div>
    </div>
  );
}
