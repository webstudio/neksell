import { Link } from "wouter";
import { useListOrders } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrency } from "@/lib/currency";
import { useI18n } from "@/lib/i18n";
import {
  ShoppingBag,
  Package,
  CheckCircle,
  Clock,
  Truck,
  XCircle,
  ChevronRight,
  Search,
} from "lucide-react";

function StatusBadge({ status, t }: { status: string; t: (k: string) => string }) {
  const CONFIG: Record<string, { key: string; color: string; icon: React.ElementType }> = {
    pending:          { key: "status_pending",     color: "bg-yellow-100 text-yellow-700",  icon: Clock },
    processing:       { key: "status_processing",  color: "bg-blue-100 text-blue-700",      icon: Package },
    shipped:          { key: "status_shipped",     color: "bg-indigo-100 text-indigo-700",  icon: Truck },
    out_for_delivery: { key: "status_out_delivery",color: "bg-purple-100 text-purple-700",  icon: Truck },
    delivered:        { key: "status_delivered",   color: "bg-green-100 text-green-700",    icon: CheckCircle },
    cancelled:        { key: "status_cancelled",   color: "bg-red-100 text-red-700",        icon: XCircle },
  };
  const cfg = CONFIG[status] ?? { key: status, color: "bg-gray-100 text-gray-600", icon: Clock };
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${cfg.color}`}>
      <Icon className="w-3.5 h-3.5" />
      {t(cfg.key) ?? status}
    </span>
  );
}

export default function Orders() {
  const { data, isLoading } = useListOrders();
  const { format } = useCurrency();
  const { t } = useI18n();
  const orders = data?.orders ?? [];

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-10 space-y-4">
        <Skeleton className="h-8 w-40 mb-6" />
        {[1, 2, 3].map((i) => <Skeleton key={i} className="h-36 w-full rounded-xl" />)}
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <ShoppingBag className="w-6 h-6 text-orange-500" />
          {t("my_orders")}
          {orders.length > 0 && (
            <span className="text-base font-medium text-gray-400">({orders.length})</span>
          )}
        </h1>
        <Link href="/track-order">
          <button className="flex items-center gap-1.5 text-sm text-orange-500 hover:text-orange-600 font-medium transition-colors">
            <Search className="w-4 h-4" />
            {t("track_an_order")}
          </button>
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm text-center">
          <ShoppingBag className="w-16 h-16 text-gray-200 mb-4" />
          <h2 className="text-xl font-bold text-gray-800 mb-1">{t("no_orders")}</h2>
          <p className="text-gray-400 text-sm mb-6">{t("no_orders_desc")}</p>
          <Link href="/products">
            <button className="px-6 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-xl text-sm transition-colors">
              {t("start_shopping")}
            </button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order: any) => {
            const items: any[] = order.items ?? [];
            const firstItem = items[0];
            const extraCount = items.length - 1;

            return (
              <Link key={order.id} href={`/orders/${order.id}`}>
                <div className="bg-white border border-gray-100 rounded-2xl shadow-sm hover:shadow-md hover:border-orange-200 transition-all cursor-pointer p-5">
                  {/* Top row: order number + status + date */}
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-gray-900 font-mono text-sm">
                          {order.order_number ?? `#${order.id}`}
                        </span>
                        <StatusBadge status={order.status ?? "pending"} t={t} />
                      </div>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {t("placed_on")} {new Date(order.created_at).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })}
                      </p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-gray-300 shrink-0 mt-0.5" />
                  </div>

                  {/* Items preview */}
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-14 h-14 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center shrink-0">
                      <Package className="w-6 h-6 text-gray-300" />
                    </div>
                    <div className="flex-1 min-w-0">
                      {firstItem && (
                        <p className="text-sm font-semibold text-gray-800 line-clamp-1">
                          {firstItem.name ?? `Product #${firstItem.product_id}`}
                        </p>
                      )}
                      {extraCount > 0 && (
                        <p className="text-xs text-gray-400 mt-0.5">
                          +{extraCount} {t("more")}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Bottom: totals */}
                  <div className="flex items-center justify-between pt-3 border-t border-gray-50">
                    <div className="flex gap-4 text-xs text-gray-500">
                      <span>{items.length} {items.length !== 1 ? t("items") : t("item")}</span>
                      {order.discount_amount > 0 && (
                        <span className="text-green-600">−{format(Number(order.discount_amount))} {t("discount")}</span>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-400">{t("total")}</p>
                      <p className="font-bold text-gray-900">{format(Number(order.total_amount))}</p>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
