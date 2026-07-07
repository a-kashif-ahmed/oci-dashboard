interface Props {
  title: string;
  subtitle?: string;
}

export default function Navbar({ title, subtitle }: Props) {
  return (
    <header className="px-8 py-6 border-b border-console-border bg-console-bg/80 backdrop-blur sticky top-0 z-10">
      <h1 className="text-xl font-semibold text-slate-100">{title}</h1>
      {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
    </header>
  );
}
