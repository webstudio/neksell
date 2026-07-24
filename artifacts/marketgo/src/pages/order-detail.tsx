import { useRoute, Link } from "wouter";
import { useGetOrder, getGetOrderQueryKey } from "@workspace/api-client-react";
import { useCurrency } from "@/lib/currency";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import {
  Package,
  CheckCircle,
  Clock,
  Truck,
  XCircle,
  MapPin,
  CreditCard,
  ChevronLeft,
  Search,
  Tag,
} from "lucide-react";

export default function OrderDetail() {
  const [, params] = useRoute("/orders/:id");
  const id = Number(params?.id);
  const { format } = useCurrency();
  const { t } = useI18n();

  const STATUS_STEPS = [
    { key: "pending",          label: t("order_placed_label"),   icon: Clock },
    { key: "processing",       label: t("status_processing"),    icon: Package },
    { key: "shipped",          label: t("status_shipped"),       icon: Truck },
    { key: "out_for_delivery", label: t("status_out_delivery"),  icon: Truck },
    { key: "delivered",        label: t("status_delivered"),     icon: CheckCircle },
  ];

  const STATUS_BADGES: Record<string, { label: string; cls: string; icon: React.ElementType }> = {
    pending:         { label: t("status_pending"),       cls: "bg-yellow-100 text-yellow-700", icon: Clock },
    processing:      { label: t("status_processing"),    cls: "bg-blue-100 text-blue-700",     icon: Package },
    shipped:         { label: t("status_shipped"),       cls: "bg-indigo-100 text-indigo-700", icon: Truck },
    out_for_delivery:{ label: t("status_out_delivery"),  cls: "bg-purple-100 text-purple-700", icon: Truck },
    delivered:       { label: t("status_delivered"),     cls: "bg-green-100 text-green-700",   icon: CheckCircle },
    cancelled:       { label: t("status_cancelled"),     cls: "bg-red-100 text-red-700",       icon: XCircle },
  };

  const { data: order, isLoading } = useGetOrder(id, {
    query: { enabled: !!id && !isNaN(id), queryKey: getGetOrderQueryKey(id) },
  });

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-10 space-y-4">
        <Skeleton className="h-8 w-56 mb-6" />
        <Skeleton className="h-32 w-full rounded-xl" />
        <Skeleton className="h-48 w-full rounded-xl" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <Package className="w-16 h-16 text-gray-200 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-gray-800">{t("order_not_found")}</h2>
        <Link href="/orders">
          <Button className="mt-6">{t("order_back")}</Button>
        </Link>
      </div>
    );
  }

  const status = (order as any).status ?? "pending";
  const badge = STATUS_BADGES[status] ?? { label: status, cls: "bg-gray-100 text-gray-600", icon: Clock };
  const BadgeIcon = badge.icon;
  const stepIndex = STATUS_STEPS.findIndex((s) => s.key === status);
  const isCancelled = status === "cancelled";

  const items: any[] = (order as any).items ?? [];
  const addr: any = (order as any).shipping_address ?? {};
  const orderNumber: string = (order as any).order_number ?? `#${order.id}`;

  const subtotal = Number((order as any).subtotal ?? 0);
  const shipping = Number((order as any).shipping_cost ?? 0);
  const discount = Number((order as any).discount_amount ?? 0);
  const tax = Number((order as any).tax_amount ?? 0);
  const total = Number((order as any).total_amount ?? 0);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Back link */}
      <Link href="/orders">
        <button className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-orange-500 transition-colors mb-6">
          <ChevronLeft className="w-4 h-4" /> {t("order_back")}
        </button>
      </Link>

      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t("order_details")}</h1>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <span className="font-mono text-orange-600 font-bold text-lg">{orderNumber}</span>
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${badge.cls}`}>
              <BadgeIcon className="w-3.5 h-3.5" />{badge.label}
            </span>
          </div>
          <p className="text-xs text-gray-400 mt-0.5">
            {t("placed_on")} {new Date((order as any).created_at).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" })}
          </p>
        </div>
        <Link href={`/track-order?order=${orderNumber}`}>
          <button className="flex items-center gap-1.5 text-sm text-orange-500 border border-orange-200 hover:bg-orange-50 px-3 py-2 rounded-xl transition-colors font-medium">
            <Search className="w-4 h-4" /> {t("track_order")}
          </button>
        </Link>
      </div>

      {/* Status timeline */}
      {!isCancelled && (
        <div className="bg-white border border-gray-100 rounded-2xl p-5 mb-5 shadow-sm">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">{t("order_progress")}</h2>
          <div className="flex items-center gap-0 overflow-x-auto">
            {STATUS_STEPS.map((step, i) => {
              const Icon = step.icon;
              const done = i <= stepIndex;
              const active = i === stepIndex;
              return (
                <div key={step.key} className="flex items-center flex-1 min-w-0">
                  <div className="flex flex-col items-center shrink-0">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center transition-all
                      ${active ? "bg-orange-500 shadow-md shadow-orange-200" : done ? "bg-green-500" : "bg-gray-100"}`}>
                      <Icon className={`w-4 h-4 ${done || active ? "text-white" : "text-gray-400"}`} />
                    </div>
                    <span className={`text-[10px] mt-1 text-center leading-tight max-w-[64px]
                      ${active ? "text-orange-600 font-semibold" : done ? "text-green-600 font-medium" : "text-gray-400"}`}>
                      {step.label}
                    </span>
                  </div>
                  {i < STATUS_STEPS.length - 1 && (
                    <div className={`h-1 flex-1 mx-1 rounded-full transition-all ${i < stepIndex ? "bg-green-400" : "bg-gray-100"}`} />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-3 gap-5">
        {/* Left: Items + Address */}
        <div className="md:col-span-2 space-y-5">
          {/* Items */}
          <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
            <div className="px-5 py-3 border-b border-gray-50 flex items-center gap-2">
              <Package className="w-4 h-4 text-orange-500" />
              <h3 className="font-semibold text-gray-800 text-sm">{t("order_items")} ({items.length})</h3>
            </div>
            <div className="divide-y divide-gray-50">
              {items.map((item: any, idx: number) => (
                <div key={idx} className="flex items-center gap-4 px-5 py-4">
                  <div className="w-14 h-14 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center shrink-0">
                    <Package className="w-6 h-6 text-gray-300" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-800 text-sm line-clamp-1">
                      {item.name ?? `Product #${item.product_id}`}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {format(Number(item.price ?? 0))} × {item.quantity}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-bold text-gray-900 text-sm">{format(Number(item.total ?? 0))}</p>
                  </div>
                </div>
              ))}
              {items.length === 0 && (
                <p className="px-5 py-6 text-sm text-gray-400 text-center">{t("order_no_items")}</p>
              )}
            </div>
          </div>

          {/* Shipping address */}
          <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
            <div className="px-5 py-3 border-b border-gray-50 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-orange-500" />
              <h3 className="font-semibold text-gray-800 text-sm">{t("shipping_address")}</h3>
            </div>
            <div className="px-5 py-4 text-sm text-gray-600 leading-relaxed">
              {addr.full_name && <p className="font-semibold text-gray-800">{addr.full_name}</p>}
              {addr.line1 && <p>{addr.line1}{addr.line2 ? `, ${addr.line2}` : ""}</p>}
              {(addr.city || addr.state || addr.zip) && (
                <p>{[addr.city, addr.state, addr.zip].filter(Boolean).join(", ")}</p>
              )}
              {addr.country && <p>{addr.country}</p>}
              {addr.phone && <p className="text-gray-400 mt-1">{addr.phone}</p>}
              {!addr.line1 && !addr.city && (
                <p className="text-gray-400 italic">{t("order_no_address")}</p>
              )}
            </div>
          </div>

          {/* Notes */}
          {(order as any).notes && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-sm text-amber-800">
              <p className="font-semibold mb-1">{t("special_instructions")}</p>
              <p>{(order as any).notes}</p>
            </div>
          )}
        </div>

        {/* Right: Order summary */}
        <div className="md:col-span-1">
          <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-5 sticky top-24 space-y-4">
            <div className="flex items-center gap-2 border-b border-gray-50 pb-3">
              <CreditCard className="w-4 h-4 text-orange-500" />
              <h3 className="font-semibold text-gray-800 text-sm">{t("order_summary")}</h3>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">{t("subtotal")}</span>
                <span className="text-gray-800">{format(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between items-center">
                  <span className="text-green-600 flex items-center gap-1">
                    <Tag className="w-3 h-3" />{t("discount")}
                  </span>
                  <span className="text-green-600 font-medium">−{format(discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-500">{t("shipping")}</span>
                <span className={shipping === 0 ? "text-green-600 font-medium" : "text-gray-800"}>
                  {shipping === 0 ? t("free_shipping") : format(shipping)}
                </span>
              </div>
              {tax > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-500">{t("tax")}</span>
                  <span className="text-gray-800">{format(tax)}</span>
                </div>
              )}
              <div className="flex justify-between pt-3 border-t border-gray-100 font-bold text-base">
                <span className="text-gray-900">{t("total")}</span>
                <span className="text-orange-600">{format(total)}</span>
              </div>
            </div>

            <div className="pt-2 border-t border-gray-50 text-xs text-gray-400 space-y-1">
              <div className="flex justify-between">
                <span>{t("payment")}</span>
                <span className="capitalize">{((order as any).payment_method ?? "").replace(/_/g, " ")}</span>
              </div>
              <div className="flex justify-between">
                <span>{t("order_id")}</span>
                <span>#{order.id}</span>
              </div>
            </div>

            <Button variant="outline" className="w-full text-sm" asChild>
              <Link href="/orders">← {t("order_back")}</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
