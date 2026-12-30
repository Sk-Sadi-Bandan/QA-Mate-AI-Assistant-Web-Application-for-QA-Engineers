import Icon from "@/components/Icon";
import { MODULES } from "@/lib/modules";

export default function ModuleHeader({ id, description }: { id: keyof typeof MODULES; description: string }) {
  const { name, icon } = MODULES[id];

  return (
    <header className="flex items-center gap-3">
      <span className="rounded-xl bg-indigo-100 p-3 text-indigo-600">
        <Icon name={icon} className="size-6" />
      </span>
      <div>
        <h1 className="text-2xl font-bold">{name}</h1>
        <p className="text-sm text-slate-500">{description}</p>
      </div>
    </header>
  );
}
