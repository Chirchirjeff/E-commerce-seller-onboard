/*
 * Illustrative dashboard mock-up for the landing page.
 * Pure markup — the numbers are sample data, not live stats.
 */

const bars = [38, 52, 44, 61, 57, 72, 66, 84, 78, 92, 88, 100]

const orders = [
  { id: 'QZ-10482', item: 'Kiondo basket, large', amount: '2,400', status: 'Paid' },
  { id: 'QZ-10481', item: 'Maasai shuka throw', amount: '1,850', status: 'Shipped' },
  { id: 'QZ-10479', item: 'Soapstone bowl set', amount: '3,200', status: 'Delivered' },
]

const statusStyle: Record<string, string> = {
  Paid: 'text-emerald-700 dark:text-emerald-400',
  Shipped: 'text-foreground',
  Delivered: 'text-muted-foreground',
}

export function DashboardPreview() {
  return (
    <figure className="w-full" aria-hidden="true">
      <div className="overflow-hidden rounded-lg border bg-card shadow-[0_24px_60px_-30px_rgba(0,0,0,0.35)]">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <span className="text-xs font-medium">Overview</span>
          <span className="text-[11px] text-muted-foreground">Last 12 weeks</span>
        </div>

        <div className="grid grid-cols-3 divide-x border-b">
          {[
            { label: 'Revenue', value: 'KES 184,300' },
            { label: 'Orders', value: '126' },
            { label: 'Shop visits', value: '3,412' },
          ].map((kpi) => (
            <div key={kpi.label} className="px-4 py-3">
              <p className="text-[11px] text-muted-foreground">{kpi.label}</p>
              <p className="mt-0.5 text-sm font-semibold tabular-nums sm:text-base">{kpi.value}</p>
            </div>
          ))}
        </div>

        <div className="border-b px-4 py-4">
          <div className="flex h-24 items-end gap-1.5">
            {bars.map((h, i) => (
              <div key={i} className="flex-1 bg-primary" style={{ height: `${h}%` }} />
            ))}
          </div>
        </div>

        <table className="w-full text-left text-xs">
          <thead className="text-[11px] text-muted-foreground">
            <tr className="border-b">
              <th className="px-4 py-2 font-medium">Order</th>
              <th className="hidden px-4 py-2 font-medium sm:table-cell">Item</th>
              <th className="px-4 py-2 text-right font-medium">Amount</th>
              <th className="px-4 py-2 text-right font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {orders.map((o) => (
              <tr key={o.id}>
                <td className="px-4 py-2.5 tabular-nums">{o.id}</td>
                <td className="hidden px-4 py-2.5 sm:table-cell">{o.item}</td>
                <td className="px-4 py-2.5 text-right tabular-nums">KES {o.amount}</td>
                <td className={`px-4 py-2.5 text-right font-medium ${statusStyle[o.status]}`}>{o.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <figcaption className="mt-3 text-xs text-muted-foreground">
        The seller dashboard, shown with sample data.
      </figcaption>
    </figure>
  )
}
