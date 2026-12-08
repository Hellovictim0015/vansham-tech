import type { ReactNode } from "react";

export function PageHeader({
  icon,
  title,
  sub,
  action,
}: {
  icon: ReactNode;
  title: string;
  sub?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="vs-rise mb-7 flex flex-wrap items-end justify-between gap-4">
      <div className="flex items-center gap-4">
        <div className="flex size-14 shrink-0 items-center justify-center rounded-full border-4 border-double border-gold bg-maroon text-gold-light shadow-lg">
          {icon}
        </div>
        <div>
          <h1 className="font-display text-3xl leading-tight text-maroon sm:text-4xl">{title}</h1>
          {sub && <p className="mt-0.5 text-[#5A3D26]">{sub}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

export function Panel({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <div className={`vs-panel vs-rise p-6 sm:p-8 ${className}`} style={{ animationDelay: `${delay}s` }}>
      <div className="pointer-events-none absolute inset-2.5 border-2 border-double border-gold-dark" />
      <div className="relative">{children}</div>
    </div>
  );
}
