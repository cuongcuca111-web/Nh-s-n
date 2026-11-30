import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { MATERIAL_PARTS, type MaterialPartId } from '../data/houseData';

interface MaterialInspectorDrawerProps {
  open: boolean;
  selectedPartId: MaterialPartId;
  onSelectPart: (partId: MaterialPartId) => void;
  onClose: () => void;
}

export function MaterialInspectorDrawer({
  open,
  selectedPartId,
  onSelectPart,
  onClose,
}: MaterialInspectorDrawerProps) {
  if (!open) return null;

  const currentIdx = Math.max(
    0,
    MATERIAL_PARTS.findIndex((p) => p.id === selectedPartId),
  );
  const part = MATERIAL_PARTS[currentIdx] ?? MATERIAL_PARTS[0];

  const handleStep = (delta: number) => {
    const nextIdx = (currentIdx + delta + MATERIAL_PARTS.length) % MATERIAL_PARTS.length;
    onSelectPart(MATERIAL_PARTS[nextIdx].id);
  };

  return (
    <aside
      aria-label="Giới thiệu vật liệu và cấu tạo nhà sàn"
      className="fixed top-0 right-0 bottom-0 z-30 flex w-full max-w-[420px] flex-col border-l border-stone-800 bg-stone-950/96 text-stone-100 shadow-2xl"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4 border-b border-stone-800 px-5 py-4">
        <div>
          <p className="text-xs font-medium text-amber-400">
            Vật liệu &amp; cấu tạo nhà sàn · {part.index} / {MATERIAL_PARTS.length}
          </p>
          <h2 className="mt-1 font-display text-lg font-semibold leading-snug text-stone-50">
            {part.name}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng bảng giới thiệu vật liệu"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-stone-800 bg-stone-900 text-stone-300 transition-colors hover:border-stone-600 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Quick Selector Strip for all 7 Materials */}
      <div className="border-b border-stone-800 px-5 py-3">
        <div
          className="flex flex-wrap gap-1.5"
          role="tablist"
          aria-label="Danh sách 7 hạng mục vật liệu nhà sàn"
        >
          {MATERIAL_PARTS.map((item) => {
            const active = item.id === part.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectPart(item.id)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 ${
                  active
                    ? 'bg-amber-500 text-stone-950 font-semibold'
                    : 'bg-stone-900 text-stone-300 border border-stone-800 hover:border-stone-600 hover:text-white'
                }`}
              >
                {item.index}. {item.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Architectural Material Breakdown */}
      <div className="custom-scroll flex-1 overflow-y-auto px-5 py-5 space-y-5">
        {/* Primary Material Callout */}
        <div className="rounded-lg border border-stone-800 bg-stone-900/90 p-4">
          <p className="text-xs font-medium text-stone-400">Vật liệu chủ đạo</p>
          <p className="mt-1 text-sm font-semibold leading-relaxed text-amber-200">
            {part.primaryMaterial}
          </p>
        </div>

        {/* Traditional vs Modern Comparison */}
        <div className="space-y-4">
          <div>
            <h3 className="text-xs font-semibold text-stone-400">Giá trị truyền thống</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-stone-200">
              {part.traditionalRoot}
            </p>
          </div>

          <div className="h-px bg-stone-800/90" />

          <div>
            <h3 className="text-xs font-semibold text-stone-400">Pha trộn công nghệ hiện đại</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-stone-200">
              {part.modernUpgrade}
            </p>
          </div>

          <div className="h-px bg-stone-800/90" />

          <div>
            <h3 className="text-xs font-semibold text-stone-400">Cách nhiệt &amp; chống ẩm</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-stone-200">
              {part.insulationAndMoisture}
            </p>
          </div>

          <div className="h-px bg-stone-800/90" />

          <div>
            <h3 className="text-xs font-semibold text-stone-400">Nguyên lý khoa học – STEM</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-stone-200">
              {part.stemPrinciple}
            </p>
          </div>
        </div>

        {/* Tabular Technical Specs */}
        <div className="pt-1">
          <h3 className="text-xs font-semibold text-stone-400">Thông số kỹ thuật mô hình</h3>
          <dl className="mt-2.5 divide-y divide-stone-800/80 border-y border-stone-800">
            {part.specs.map((row) => (
              <div
                key={row.label}
                className="flex items-baseline justify-between gap-4 py-2.5 text-xs"
              >
                <dt className="text-stone-400">{row.label}</dt>
                <dd className="font-mono-tabular text-right font-medium text-stone-100">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* Footer Prev / Next Stepper */}
      <div className="flex items-center justify-between gap-2 border-t border-stone-800 px-5 py-3">
        <button
          type="button"
          onClick={() => handleStep(-1)}
          className="flex min-h-[38px] items-center gap-1.5 rounded-lg border border-stone-700 bg-stone-900 px-3 py-1.5 text-xs font-medium text-stone-200 transition-colors hover:bg-stone-800 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
        >
          <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Hạng mục trước</span>
        </button>
        <button
          type="button"
          onClick={() => handleStep(1)}
          className="flex min-h-[38px] items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-1.5 text-xs font-semibold text-stone-950 transition-colors hover:bg-amber-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
        >
          <span>Hạng mục tiếp theo</span>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
