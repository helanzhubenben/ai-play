'use client';

import ConfigPanel from '@/components/ConfigPanel';
import GameArea from '@/components/GameArea';
import ControlBar from '@/components/ControlBar';

export default function Home() {
  return (
    <main className="flex h-screen w-screen bg-slate-950 text-slate-200 overflow-hidden font-sans">
      <ConfigPanel />
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        <GameArea />
        <ControlBar />
      </div>
    </main>
  );
}
