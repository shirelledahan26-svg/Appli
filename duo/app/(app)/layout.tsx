import { SessionGate } from "@/components/Session";
import { TabBar } from "@/components/TabBar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <SessionGate>
      <div className="mx-auto flex h-dvh max-w-[960px] flex-col overflow-hidden">
        <div className="flex min-h-0 flex-1 flex-col">{children}</div>
        <TabBar />
      </div>
    </SessionGate>
  );
}
