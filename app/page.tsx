import { ScanWorkbench } from "@/components/scan-workbench";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(244,211,94,0.22),_transparent_32%),radial-gradient(circle_at_top_right,_rgba(13,148,136,0.18),_transparent_28%),linear-gradient(180deg,_#fffdf7_0%,_#f4efe2_100%)] px-4 py-6 text-ink md:px-8 md:py-10">
      <div className="mx-auto max-w-7xl">
        <ScanWorkbench />
      </div>
    </main>
  );
}

