import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { X } from "lucide-react";

const BASE = (import.meta as any).env.BASE_URL?.replace(/\/$/, "") ?? "";

type Ad = {
  id: number; type: string; title: string | null; description: string | null;
  image_url: string | null; target_url: string | null; placement: string;
};

async function track(id: number, eventType: string) {
  try {
    await fetch(`${BASE}/api/ads/${id}/track`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: eventType }),
    });
  } catch { /* silent */ }
}

/* ── Inline Ad (image or text) ─────────────────────── */
function InlineAd({ ad, onClose }: { ad: Ad; onClose?: () => void }) {
  const tracked = useRef(false);
  useEffect(() => {
    if (!tracked.current) { tracked.current = true; track(ad.id, "impression"); }
  }, [ad.id]);

  const handleClick = () => {
    track(ad.id, "click");
    if (ad.target_url) window.open(ad.target_url, "_blank", "noopener,noreferrer");
  };

  if (ad.type === "image" && ad.image_url) {
    return (
      <div className="relative rounded-xl overflow-hidden border border-gray-100 shadow-sm group cursor-pointer" onClick={handleClick}>
        <img src={ad.image_url} alt={ad.title ?? "Advertisement"} className="w-full object-cover max-h-40 sm:max-h-52" />
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all" />
        <span className="absolute bottom-2 right-2 text-[10px] text-white/70 bg-black/30 px-1.5 py-0.5 rounded">Ad</span>
        {ad.title && <p className="absolute bottom-2 left-2 text-xs font-semibold text-white drop-shadow">{ad.title}</p>}
        {onClose && <button onClick={(e) => { e.stopPropagation(); onClose(); }} className="absolute top-2 right-2 bg-black/30 hover:bg-black/50 text-white rounded-full p-0.5 transition-all"><X className="w-3 h-3" /></button>}
      </div>
    );
  }

  if (ad.type === "text") {
    return (
      <div className="rounded-xl border border-orange-100 bg-orange-50 p-4 cursor-pointer hover:bg-orange-100 transition-colors relative group" onClick={handleClick}>
        <span className="absolute top-2 right-2 text-[10px] text-orange-300">Ad</span>
        {ad.title && <p className="font-semibold text-orange-800 text-sm mb-1">{ad.title}</p>}
        {ad.description && <p className="text-xs text-orange-700 leading-relaxed">{ad.description}</p>}
        {ad.target_url && <p className="text-xs text-orange-500 mt-2 font-medium group-hover:underline truncate">{ad.target_url}</p>}
        {onClose && <button onClick={(e) => { e.stopPropagation(); onClose(); }} className="absolute top-2 left-2 text-orange-300 hover:text-orange-600 transition-colors"><X className="w-3 h-3" /></button>}
      </div>
    );
  }

  return null;
}

/* ── Popup Ad ─────────────────────────────────────── */
function PopupAd({ ad, onClose }: { ad: Ad; onClose: () => void }) {
  const tracked = useRef(false);
  useEffect(() => {
    if (!tracked.current) { tracked.current = true; track(ad.id, "impression"); }
  }, [ad.id]);

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full overflow-hidden" onClick={(e) => e.stopPropagation()}>
        {ad.image_url && (
          <img src={ad.image_url} alt={ad.title ?? "Ad"} className="w-full object-cover max-h-48" />
        )}
        <div className="p-5">
          {ad.title && <p className="font-bold text-gray-900 text-lg mb-2">{ad.title}</p>}
          {ad.description && <p className="text-sm text-gray-600 mb-4">{ad.description}</p>}
          <div className="flex gap-3">
            {ad.target_url && (
              <button
                className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-semibold py-2.5 rounded-xl text-sm transition-colors"
                onClick={() => { track(ad.id, "click"); if (ad.target_url) window.open(ad.target_url, "_blank"); onClose(); }}
              >
                Learn More
              </button>
            )}
            <button onClick={onClose} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2.5 rounded-xl text-sm transition-colors">
              Close
            </button>
          </div>
        </div>
        <span className="absolute top-3 right-3 text-[10px] text-gray-400 bg-white/80 px-1.5 py-0.5 rounded">Ad</span>
      </div>
    </div>
  );
}

/* ── AdSlot — drop this anywhere ─────────────────── */
export function AdSlot({ placement, className = "" }: { placement: string; className?: string }) {
  const [dismissed, setDismissed] = useState<Set<number>>(new Set());
  const [popupShown, setPopupShown] = useState(false);

  const { data } = useQuery({
    queryKey: ["ads/slot", placement],
    queryFn: () => fetch(`${BASE}/api/ads/slot/${placement}`).then((r) => r.json()),
    staleTime: 60_000,
  });

  const ads: Ad[] = (data?.ads ?? []).filter((a: Ad) => !dismissed.has(a.id));
  const inlineAds = ads.filter((a) => a.type !== "popup");
  const popupAd = ads.find((a) => a.type === "popup");

  const dismiss = (id: number) => setDismissed((s) => new Set([...s, id]));

  if (inlineAds.length === 0 && !popupAd) return null;

  return (
    <>
      {inlineAds.length > 0 && (
        <div className={`space-y-3 ${className}`}>
          {inlineAds.map((ad) => (
            <InlineAd key={ad.id} ad={ad} onClose={() => dismiss(ad.id)} />
          ))}
        </div>
      )}
      {popupAd && !popupShown && (
        <PopupAdTrigger ad={popupAd} onClose={() => { dismiss(popupAd.id); setPopupShown(true); }} />
      )}
    </>
  );
}

/* Delays popup by 3 seconds */
function PopupAdTrigger({ ad, onClose }: { ad: Ad; onClose: () => void }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setShow(true), 3000);
    return () => clearTimeout(t);
  }, []);
  if (!show) return null;
  return <PopupAd ad={ad} onClose={onClose} />;
}
