import { useEffect, useMemo, useState } from 'react';
import { Check, Clock3, Download, Loader2, Package, Search, Truck } from 'lucide-react';
import { StatusBadge } from '@/components/ui/shared/StatusBadge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import api from '@/services/api';

const ORDER_TABS = [
  { value: 'all', label: 'All orders' },
  { value: 'new', label: 'New' },
  { value: 'processing', label: 'Processing' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

const MOCK_ORDERS = [
  { _id: 'ord-1008', createdAt: '2026-09-30T10:30:00.000Z', buyer: { name: 'Ananya Mehta', email: 'ananya.mehta@example.com', phone: '+91 98765 43120' }, items: [{ product: 'prod-1', nameSnapshot: 'Studio Starter Kit', priceSnapshot: 1999, quantity: 1 }, { product: 'prod-4', nameSnapshot: 'Limited Edition Poster', priceSnapshot: 1200, quantity: 1 }], totalAmount: 3199, currency: 'INR', paymentStatus: 'paid', transaction: { paymentId: 'pay_RZP8J4D2', gateway: 'razorpay', gatewayTransactionId: 'rzp_txn_8J4D2', amount: 3199, currency: 'INR', status: 'succeeded', createdAt: '2026-09-30T10:31:00.000Z' }, orderStatus: 'processing', fulfillmentStatus: 'processing', deliveryInfo: { address: '14 Lake View Road, Bengaluru, Karnataka 560001', notes: 'Please call before delivery.' }, invoiceUrl: null },
  { _id: 'ord-1007', createdAt: '2026-09-28T15:15:00.000Z', buyer: { name: 'Kabir Shah', email: 'kabir.shah@example.com', phone: '+91 99887 22110' }, items: [{ product: 'prod-3', nameSnapshot: 'The Creator Field Notes', priceSnapshot: 599, quantity: 1 }], totalAmount: 599, currency: 'INR', paymentStatus: 'paid', transaction: { paymentId: 'pay_RZP3Q1L9', gateway: 'razorpay', gatewayTransactionId: 'rzp_txn_3Q1L9', amount: 599, currency: 'INR', status: 'succeeded', createdAt: '2026-09-28T15:16:00.000Z' }, orderStatus: 'completed', fulfillmentStatus: 'delivered', deliveryInfo: { address: '', notes: '' }, invoiceUrl: 'https://example.com/invoices/ord-1007.pdf' },
  { _id: 'ord-1006', createdAt: '2026-09-27T09:05:00.000Z', buyer: { name: 'Mira Kapoor', email: 'mira.kapoor@example.com', phone: '+91 91234 55678' }, items: [{ product: 'prod-2', nameSnapshot: 'Brand Clarity Workshop', priceSnapshot: 4500, quantity: 1 }], totalAmount: 4500, currency: 'INR', paymentStatus: 'pending', transaction: { paymentId: 'pay_RZP0X7K4', gateway: 'razorpay', gatewayTransactionId: 'rzp_txn_0X7K4', amount: 4500, currency: 'INR', status: 'initiated', createdAt: '2026-09-27T09:06:00.000Z' }, orderStatus: 'new', fulfillmentStatus: 'new', deliveryInfo: { address: '', notes: 'Customer requested a weekday evening slot.' }, invoiceUrl: null },
  { _id: 'ord-1005', createdAt: '2026-09-23T12:45:00.000Z', buyer: { name: 'Rohan Iyer', email: 'rohan.iyer@example.com', phone: '+91 90011 22334' }, items: [{ product: 'prod-1', nameSnapshot: 'Studio Starter Kit', priceSnapshot: 1999, quantity: 1 }], totalAmount: 1999, currency: 'INR', paymentStatus: 'paid', transaction: { paymentId: 'pay_RZP7N2H1', gateway: 'razorpay', gatewayTransactionId: 'rzp_txn_7N2H1', amount: 1999, currency: 'INR', status: 'succeeded', createdAt: '2026-09-23T12:46:00.000Z' }, orderStatus: 'completed', fulfillmentStatus: 'shipped', deliveryInfo: { address: '22 Palm Grove, Pune, Maharashtra 411001', notes: '' }, invoiceUrl: null },
  { _id: 'ord-1004', createdAt: '2026-09-21T08:20:00.000Z', buyer: { name: 'Sara Fernandes', email: 'sara.fernandes@example.com', phone: '+91 88877 66554' }, items: [{ product: 'prod-4', nameSnapshot: 'Limited Edition Poster', priceSnapshot: 1200, quantity: 1 }], totalAmount: 1200, currency: 'INR', paymentStatus: 'refunded', transaction: { paymentId: 'pay_RZP5B6T2', gateway: 'razorpay', gatewayTransactionId: 'rzp_txn_5B6T2', amount: 1200, currency: 'INR', status: 'refunded', createdAt: '2026-09-21T08:21:00.000Z' }, orderStatus: 'cancelled', fulfillmentStatus: 'cancelled', deliveryInfo: { address: '8 Rose Lane, Mumbai, Maharashtra 400050', notes: 'Cancelled by buyer.' }, invoiceUrl: null },
];

const STATUS_LABELS = { new: 'New', processing: 'Processing', shipped: 'Shipped', delivered: 'Delivered', cancelled: 'Cancelled' };

function formatMoney(order, value = order.totalAmount) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: order.currency || 'INR', maximumFractionDigits: 0 }).format(value);
}

function formatDate(value) {
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(value));
}

function displayStatus(order) {
  return order.fulfillmentStatus || (order.orderStatus === 'completed' ? 'delivered' : order.orderStatus);
}

function getItemCount(order) {
  return (order.items || []).reduce((count, item) => count + (item.quantity || 1), 0);
}

function mapToApiStatus(status) {
  return status === 'shipped' || status === 'delivered' ? 'completed' : status;
}

/** /dashboard/orders — Connected to /api/orders with graceful mock fallback. */
export default function OrdersPage() {
  const [orders, setOrders] = useState(MOCK_ORDERS);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [pendingStatus, setPendingStatus] = useState('');
  const [notice, setNotice] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isUsingMock, setIsUsingMock] = useState(false);

  useEffect(() => {
    let isCurrent = true;

    async function fetchOrders() {
      try {
        const data = await api.orders.getOrders();
        if (!isCurrent) return;
        const list = Array.isArray(data) ? data : data?.orders;
        if (Array.isArray(list) && list.length) {
          setOrders(list);
          setIsUsingMock(false);
        } else if (Array.isArray(list)) {
          setOrders([]);
          setIsUsingMock(false);
        }
      } catch {
        if (!isCurrent) return;
        setOrders(MOCK_ORDERS);
        setIsUsingMock(true);
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    }

    fetchOrders();
    return () => {
      isCurrent = false;
    };
  }, []);

  const filteredOrders = useMemo(() => orders.filter((order) => {
    const query = search.toLowerCase();
    const buyer = order.buyer || {};
    const items = order.items || [];
    const matchesSearch = !query || [order._id, buyer.name, buyer.email, ...items.map((i) => i.nameSnapshot || '')].join(' ').toLowerCase().includes(query);
    const matchesStatus = statusFilter === 'all' || displayStatus(order) === statusFilter;
    return matchesSearch && matchesStatus;
  }), [orders, search, statusFilter]);

  const statusCounts = ORDER_TABS.reduce((counts, tab) => {
    counts[tab.value] = tab.value === 'all' ? orders.length : orders.filter((order) => displayStatus(order) === tab.value).length;
    return counts;
  }, {});

  function openStatusEditor(order) {
    setSelectedOrder(order);
    setPendingStatus(displayStatus(order));
    setStatusDialogOpen(true);
  }

  async function updateStatus() {
    const apiStatus = mapToApiStatus(pendingStatus);
    if (!isUsingMock && selectedOrder?._id && !selectedOrder._id.startsWith('ord-')) {
      try {
        await api.orders.updateOrderStatus(selectedOrder._id, apiStatus);
      } catch (err) {
        console.warn('Order status update error:', err);
      }
    }
    setOrders((current) => current.map((order) => order._id === selectedOrder._id ? { ...order, fulfillmentStatus: pendingStatus, orderStatus: apiStatus } : order));
    setSelectedOrder((current) => ({ ...current, fulfillmentStatus: pendingStatus, orderStatus: apiStatus }));
    setStatusDialogOpen(false);
    setNotice(`Order ${selectedOrder._id} marked as ${STATUS_LABELS[pendingStatus].toLowerCase()}.`);
    window.setTimeout(() => setNotice(''), 3500);
  }

  function downloadInvoice(order) {
    const buyer = order.buyer || {};
    const items = order.items || [];
    const lines = [`Invoice for ${order._id}`, `Buyer: ${buyer.name || 'Customer'}`, `Email: ${buyer.email || ''}`, '', ...items.map((item) => `${item.nameSnapshot || 'Item'} x${item.quantity || 1} - ${formatMoney(order, (item.priceSnapshot || 0) * (item.quantity || 1))}`), '', `Total: ${formatMoney(order)}`];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${order._id}-invoice.txt`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex flex-col gap-6 text-foreground">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Storefront</p>
            {isUsingMock && (
              <Badge variant="outline" className="text-[10px] text-muted-foreground border-dashed">
                Mock / Offline Mode
              </Badge>
            )}
          </div>
          <h1 className="mt-1 text-2xl font-semibold leading-tight tracking-tight">Orders & fulfillment</h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">Track buyer payments, prepare shipments, and issue receipts.</p>
        </div>
      </div>

      {notice && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">
          {notice}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card><CardContent className="flex items-center justify-between p-4"><div><p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">New orders</p><p className="mt-1 text-2xl font-semibold">{statusCounts.new || 0}</p></div><div className="rounded-xl bg-sky-50 p-3 text-sky-700"><Clock3 size={19} /></div></CardContent></Card>
        <Card><CardContent className="flex items-center justify-between p-4"><div><p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Processing</p><p className="mt-1 text-2xl font-semibold">{statusCounts.processing || 0}</p></div><div className="rounded-xl bg-amber-50 p-3 text-amber-700"><Package size={19} /></div></CardContent></Card>
        <Card><CardContent className="flex items-center justify-between p-4"><div><p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Shipped</p><p className="mt-1 text-2xl font-semibold">{statusCounts.shipped || 0}</p></div><div className="rounded-xl bg-indigo-50 p-3 text-indigo-700"><Truck size={19} /></div></CardContent></Card>
        <Card><CardContent className="flex items-center justify-between p-4"><div><p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Delivered</p><p className="mt-1 text-2xl font-semibold">{statusCounts.delivered || 0}</p></div><div className="rounded-xl bg-emerald-50 p-3 text-emerald-700"><Check size={19} /></div></CardContent></Card>
      </div>

      <Card>
        <CardHeader className="gap-4 pb-4">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <CardTitle>Order repository</CardTitle>
              <CardDescription>{filteredOrders.length} of {orders.length} orders shown</CardDescription>
            </div>
            <div className="relative w-full sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search orders" className="pl-9" />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {ORDER_TABS.map((tab) => (
              <Button key={tab.value} size="sm" variant={statusFilter === tab.value ? 'default' : 'outline'} onClick={() => setStatusFilter(tab.value)}>
                {tab.label} <Badge variant="secondary" className="ml-1.5">{statusCounts[tab.value] ?? 0}</Badge>
              </Button>
            ))}
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16 text-muted-foreground">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
              <p className="text-sm">Loading orders...</p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed py-16 text-center">
              <Package className="text-muted-foreground" />
              <h3 className="font-semibold">No orders in this view</h3>
              <p className="text-sm text-muted-foreground">Try clearing the search query or changing filters.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-180 text-sm">
                <thead>
                  <tr className="border-b text-left text-xs uppercase tracking-wide text-muted-foreground">
                    <th className="pb-3 font-medium">Order ID</th>
                    <th className="pb-3 font-medium">Date</th>
                    <th className="pb-3 font-medium">Customer</th>
                    <th className="pb-3 font-medium">Items</th>
                    <th className="pb-3 font-medium">Total</th>
                    <th className="pb-3 font-medium">Payment</th>
                    <th className="pb-3 font-medium">Status</th>
                    <th className="pb-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((order) => {
                    const buyer = order.buyer || {};
                    return (
                      <tr key={order._id} className="border-b last:border-0 hover:bg-muted/30">
                        <td className="py-3 font-medium">{order._id}</td>
                        <td className="py-3 text-xs text-muted-foreground">{formatDate(order.createdAt)}</td>
                        <td className="py-3">
                          <p className="font-medium">{buyer.name || 'Customer'}</p>
                          <p className="text-xs text-muted-foreground">{buyer.email}</p>
                        </td>
                        <td className="py-3 text-xs">{getItemCount(order)} items</td>
                        <td className="py-3 font-medium">{formatMoney(order)}</td>
                        <td className="py-3"><StatusBadge status={order.paymentStatus} /></td>
                        <td className="py-3"><StatusBadge status={displayStatus(order)} /></td>
                        <td className="py-3 text-right">
                          <Button size="sm" variant="outline" onClick={() => openStatusEditor(order)}>
                            Manage
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={statusDialogOpen} onOpenChange={setStatusDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Manage order {selectedOrder?._id}</DialogTitle>
            <DialogDescription>Update shipment status or print receipt.</DialogDescription>
          </DialogHeader>
          {selectedOrder && (
            <div className="flex flex-col gap-4">
              <div className="rounded-lg border bg-muted/20 p-3 text-xs">
                <p><strong>Customer:</strong> {selectedOrder.buyer?.name} ({selectedOrder.buyer?.email})</p>
                <p><strong>Total:</strong> {formatMoney(selectedOrder)}</p>
                {selectedOrder.deliveryInfo?.address && (
                  <p><strong>Address:</strong> {selectedOrder.deliveryInfo.address}</p>
                )}
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium">Fulfillment Status</label>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(STATUS_LABELS).map(([key, label]) => (
                    <Button key={key} type="button" size="sm" variant={pendingStatus === key ? 'default' : 'outline'} onClick={() => setPendingStatus(key)}>
                      {label}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          )}
          <DialogFooter className="flex flex-col gap-2 sm:flex-row">
            {selectedOrder && (
              <Button type="button" variant="outline" onClick={() => downloadInvoice(selectedOrder)}>
                <Download size={14} /> Download Receipt
              </Button>
            )}
            <Button type="button" onClick={updateStatus}>Save status</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
