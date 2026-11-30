import { useState } from 'react';
import { X } from 'lucide-react';
import {
  ENGINEERING_STEPS,
  MATERIAL_PARTS,
  STEAM_PILLARS,
  STEM_FESTIVAL_CONTEXT,
} from '../data/houseData';
import type { SmartHomeMetrics } from '../utils/sceneMath';

interface StemProfileModalProps {
  open: boolean;
  onClose: () => void;
  metrics: SmartHomeMetrics;
  scenarioLabel: string;
}

type ModalTab = 'steam' | 'process' | 'materials';

export function StemProfileModal({
  open,
  onClose,
  metrics,
  scenarioLabel,
}: StemProfileModalProps) {
  const [activeTab, setActiveTab] = useState<ModalTab>('steam');

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="stem-modal-title"
      className="fixed inset-0 z-40 flex items-center justify-center bg-stone-950/82 p-4 sm:p-6"
    >
      <div className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-stone-700/80 bg-stone-950 text-stone-100 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-stone-800 px-6 py-5">
          <div>
            <p className="text-xs font-medium text-amber-400">
              {STEM_FESTIVAL_CONTEXT.organizer} · {STEM_FESTIVAL_CONTEXT.dates}
            </p>
            <h2
              id="stem-modal-title"
              className="mt-1 font-display text-xl sm:text-2xl font-semibold text-stone-50"
            >
              Hồ sơ sản phẩm trưng bày: Mô hình Nhà sàn Thông minh
            </h2>
            <p className="mt-1 text-xs text-stone-400">
              {STEM_FESTIVAL_CONTEXT.venue} · Lĩnh vực: {STEM_FESTIVAL_CONTEXT.domain}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hồ sơ STEM"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-stone-800 bg-stone-900 text-stone-300 transition-colors hover:border-stone-600 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Live Simulated Smart House Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-stone-800 border-b border-stone-800 bg-stone-900/60">
          <div className="px-5 py-3">
            <p className="text-[11px] text-stone-400">Nhiệt độ trong / ngoài</p>
            <p className="mt-0.5 font-mono-tabular text-sm font-semibold text-stone-100">
              {metrics.indoorTempC.toFixed(1)}°C / {metrics.outdoorTempC.toFixed(1)}°C
            </p>
          </div>
          <div className="px-5 py-3">
            <p className="text-[11px] text-stone-400">Độ ẩm &amp; Điều hòa</p>
            <p className="mt-0.5 font-mono-tabular text-sm font-semibold text-stone-100">
              {metrics.humidityPct}% · {metrics.acState}
            </p>
          </div>
          <div className="px-5 py-3">
            <p className="text-[11px] text-stone-400">Công suất điện mặt trời</p>
            <p className="mt-0.5 font-mono-tabular text-sm font-semibold text-amber-300">
              {metrics.solarYieldKw.toFixed(1)} kW ({scenarioLabel})
            </p>
          </div>
          <div className="px-5 py-3">
            <p className="text-[11px] text-stone-400">Cảm biến gầm sàn PIR</p>
            <p className="mt-0.5 text-xs font-medium text-stone-200">{metrics.motionStatus}</p>
          </div>
        </div>

        {/* Section Tabs */}
        <div className="flex items-center gap-2 border-b border-stone-800 px-6 py-3" role="tablist">
          {(
            [
              { id: 'steam', label: 'Tích hợp 5 yếu tố STEAM' },
              { id: 'process', label: 'Quy trình thiết kế 6 bước' },
              { id: 'materials', label: 'Bảng tổng hợp vật liệu' },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[36px] rounded-lg px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 ${
                  active
                    ? 'bg-amber-500 text-stone-950 font-semibold'
                    : 'bg-stone-900 text-stone-300 border border-stone-800 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div className="custom-scroll flex-1 overflow-y-auto px-6 py-5">
          {activeTab === 'steam' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {STEAM_PILLARS.map((pillar) => (
                <section
                  key={pillar.code}
                  className="rounded-lg border border-stone-800 bg-stone-900/70 p-4"
                >
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-display text-lg font-bold text-amber-400">
                      {pillar.code}
                    </span>
                    <h3 className="text-sm font-semibold text-stone-100">{pillar.title}</h3>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-stone-300">
                    {pillar.summary}
                  </p>
                  <ul className="mt-3 space-y-1.5 border-t border-stone-800 pt-3 text-xs leading-relaxed text-stone-400">
                    {pillar.details.map((line) => (
                      <li key={line}>— {line}</li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )}

          {activeTab === 'process' && (
            <div className="space-y-3">
              <p className="text-xs text-stone-400">
                Áp dụng đúng chuỗi 6 bước thiết kế kỹ thuật theo Công văn hướng dẫn Ngày hội STEM
                năm học 2026–2027 của Sở GDĐT Sơn La ({STEM_FESTIVAL_CONTEXT.boothSpec}).
              </p>
              <ol className="divide-y divide-stone-800 border-y border-stone-800">
                {ENGINEERING_STEPS.map((item) => (
                  <li key={item.step} className="grid grid-cols-1 sm:grid-cols-12 gap-2 py-3.5">
                    <div className="sm:col-span-4 flex items-baseline gap-2.5">
                      <span className="font-mono-tabular text-xs font-semibold text-amber-400">
                        {item.step}.
                      </span>
                      <span className="text-sm font-semibold text-stone-100">{item.title}</span>
                    </div>
                    <p className="sm:col-span-8 text-xs leading-relaxed text-stone-300">
                      {item.detail}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {activeTab === 'materials' && (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-stone-700 text-stone-400">
                    <th className="py-2.5 pr-4 font-semibold">Hạng mục</th>
                    <th className="py-2.5 pr-4 font-semibold">Vật liệu sử dụng</th>
                    <th className="py-2.5 font-semibold">Công năng &amp; ứng dụng STEM</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-800">
                  {MATERIAL_PARTS.map((item) => (
                    <tr key={item.id} className="align-top">
                      <td className="py-3 pr-4 font-medium text-stone-100 whitespace-nowrap">
                        {item.index}. {item.shortLabel}
                      </td>
                      <td className="py-3 pr-4 text-amber-200/95">{item.primaryMaterial}</td>
                      <td className="py-3 text-stone-300 leading-relaxed">{item.stemPrinciple}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
