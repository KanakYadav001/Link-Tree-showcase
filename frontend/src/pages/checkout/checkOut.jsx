import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Download, LoaderCircle, LockKeyhole, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { publicApi } from '@/services/api';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const USE_RAZORPAY = import.meta.env.VITE_ENABLE_RAZORPAY === 'true';
const TAX_RATE = 0.18;
const SHIPPING_FEE = 99;

const initialForm = {
  profileId: '',
  productId: '',
  quantity: '1',
  name: '',
  email: '',
  phone: '',
  address: '',
  notes: '',
};

async function readResponse(response) {
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(body.message || body.error || 'Unable to create checkout order.');
  }
  return body;
}

function formatMoney(value, currency = 'INR') {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency, maximumFractionDigits: 0 }).format(value);
}

function createMockPayment(order) {
  const suffix = Math.random().toString(36).slice(2, 9).toUpperCase();
  return {
    orderId: order.order,
    receipt: `LT-MOCK-${suffix}`,
    paymentId: `pay_mock_${suffix.toLowerCase()}`,
    invoiceUrl: null,
  };
}

export default function CheckoutPage() {
  const [searchParams] = useSearchParams();
  const profileSlug = searchParams.get('profile') || searchParams.get('profileId') || '';
  const [profile, setProfile] = useState(null);
  const [loadError, setLoadError] = useState('');
  useEffect(() => {
    let isCurrent = true;
    Promise.all([publicApi.getProfileBySlug(profileSlug), publicApi.getProductsBySlug(profileSlug)])
      .then(([profileResponse, products]) => {
        if (!isCurrent) return;
        setProfile({ ...profileResponse, products });
        setForm((current) => ({ ...current, profileId: profileResponse.profile._id }));
      })
      .catch(() => {
        if (isCurrent) setLoadError('Unable to load this product right now.');
      });
    return () => { isCurrent = false; };
  }, [profileSlug]);
  const selectedProduct = useMemo(() => profile?.products.find((product) => product._id === (searchParams.get('product') || searchParams.get('productId'))) || profile?.products[0], [profile, searchParams]);
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState({ type: 'idle', message: '' });
  const [completedOrder, setCompletedOrder] = useState(null);

  const pricing = useMemo(() => {
    if (!selectedProduct) return { quantity: 1, originalSubtotal: 0, itemSubtotal: 0, discount: 0, shipping: 0, tax: 0, total: 0 };
    const quantity = Math.max(1, Number(form.quantity) || 1);
    const originalSubtotal = selectedProduct.price * quantity;
    const itemSubtotal = (selectedProduct.discountPrice ?? selectedProduct.price) * quantity;
    const discount = originalSubtotal - itemSubtotal;
    const shipping = selectedProduct.type === 'physical' ? SHIPPING_FEE : 0;
    const tax = Math.round((itemSubtotal + shipping) * TAX_RATE);
    return { quantity, originalSubtotal, itemSubtotal, discount, shipping, tax, total: itemSubtotal + shipping + tax };
  }, [form.quantity, selectedProduct]);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function startCheckout(event) {
    event.preventDefault();
    const validationMessage = validateBuyer(form, selectedProduct);
    if (validationMessage) {
      setStatus({ type: 'error', message: validationMessage });
      return;
    }
    setStatus({ type: 'loading', message: USE_RAZORPAY ? 'Creating your secure order...' : 'Preparing your local payment...' });

    try {
      if (!USE_RAZORPAY) {
        await new Promise((resolve) => window.setTimeout(resolve, 350));
        finishOrder(createMockPayment({ order: `mock_${Date.now()}` }));
        return;
      }
      if (!window.Razorpay) throw new Error('Razorpay is disabled or could not be loaded.');
      const orderResponse = await fetch(`${API_BASE_URL}/checkout`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
        profileId: form.profileId.trim(), products: [{ productId: selectedProduct._id, quantity: pricing.quantity }], name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(),
        deliveryInfo: { address: form.address.trim(), notes: form.notes.trim() },
      }) });
      const order = await readResponse(orderResponse);
      const razorpayOrder = order.razorpayInstance;
      const razorpayKey = import.meta.env.VITE_RAZORPAY_KEY_ID;

      if (!razorpayKey) {
        throw new Error('Missing VITE_RAZORPAY_KEY_ID in the frontend environment.');
      }
      if (!razorpayOrder?.id) {
        throw new Error('The checkout order did not include a Razorpay order ID.');
      }

      const razorpay = new window.Razorpay({
        key: razorpayKey,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency || order.currency || 'INR',
        name: 'Link Tree',
        description: 'Storefront purchase',
        order_id: razorpayOrder.id,
        prefill: { name: form.name, email: form.email, contact: form.phone },
        notes: { orderId: String(order.order) },
        theme: { color: '#1f382b' },
        handler: handlePaymentSuccess,
        modal: {
          ondismiss: () => setStatus({ type: 'idle', message: 'Payment was cancelled.' }),
        },
      });

      razorpay.on('payment.failed', (response) => {
        setStatus({
          type: 'error',
          message: response.error?.description || 'Payment failed. Please try again.',
        });
      });
      razorpay.open();
      setStatus({ type: 'idle', message: '' });
    } catch (error) {
      setStatus({ type: 'error', message: error.message });
    }
  }

  async function handlePaymentSuccess(payment) {
    setStatus({ type: 'loading', message: 'Confirming your payment...' });

    try {
      const verificationResponse = await fetch(`${API_BASE_URL}/checkout/webhook`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          razorpayOrderId: payment.razorpay_order_id,
          razorpayPaymentId: payment.razorpay_payment_id,
          signature: payment.razorpay_signature,
        }),
      });
      const verification = await readResponse(verificationResponse);
      finishOrder({ order: verification.orderId || orderIdFromPayment(payment), paymentId: payment.razorpay_payment_id, receipt: payment.razorpay_order_id });
    } catch (error) {
      setStatus({ type: 'error', message: `Payment received, but confirmation failed: ${error.message}` });
    }
  }

  function finishOrder(payment) {
    setCompletedOrder({ ...payment, invoiceUrl: null });
    setStatus({ type: 'success', message: 'Payment successful. Your order has been placed.' });
  }

  function downloadInvoice() {
    if (!completedOrder) return;
    const lines = [`Link Tree invoice`, `Order ID: ${completedOrder.order}`, `Receipt: ${completedOrder.receipt || 'N/A'}`, `Buyer: ${form.name}`, `Email: ${form.email}`, '', `${selectedProduct.title} x${pricing.quantity} - ${formatMoney(pricing.itemSubtotal, selectedProduct.currency)}`, `Tax (${TAX_RATE * 100}%): ${formatMoney(pricing.tax, selectedProduct.currency)}`, `Shipping: ${formatMoney(pricing.shipping, selectedProduct.currency)}`, `Total: ${formatMoney(pricing.total, selectedProduct.currency)}`];
    const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${completedOrder.order}-invoice.txt`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  if (loadError) return <main className="flex min-h-svh items-center justify-center px-6 text-center text-[#18231d]"><p>{loadError}</p></main>;
  if (!profile || !selectedProduct) return <main className="flex min-h-svh items-center justify-center px-6 text-center text-[#18231d]"><p>Loading product...</p></main>;

  return (
    <main className="min-h-svh bg-[#f5f7f3] px-3 py-4 text-[#18231d] sm:px-5 sm:py-6 alin-items-center lg:flex lg:justify-center lg:py-8">
      <div className="mx-auto grid max-w-6xl overflow-hidden rounded-2xl border border-[#dfe5df] bg-white shadow-xl shadow-[#1f382b]/10 lg:grid-cols-[0.8fr_1.2fr]">
        <section className="bg-[#1f382b] p-5 text-[#f3f4e9] sm:p-7">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#c5d17d]">Link Tree checkout</p>
          <h1 className="mt-8 max-w-xs font-serif text-3xl font-normal leading-tight sm:text-4xl">A simple way to complete your purchase.</h1>
          <div className="mt-6 border-t border-white/15 pt-4"><p className="text-xs uppercase tracking-[0.16em] text-[#c5d17d]">Buying from</p><p className="mt-1 text-lg">{profile.profile.displayName}</p><p className="mt-1 text-sm text-[#f3f4e9]/70">{selectedProduct.title}</p></div>
          <div className="mt-8 space-y-3 text-sm text-[#f3f4e9]/75">
            <p className="flex items-center gap-3"><ShieldCheck className="h-5 w-5 text-[#c5d17d]" /> Secure payment via Razorpay</p>
            <p className="flex items-center gap-3"><LockKeyhole className="h-5 w-5 text-[#c5d17d]" /> Your details stay protected</p>
          </div>
        </section>

        <form className="space-y-4 p-5 sm:p-7" onSubmit={startCheckout}>
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#6d776f]">Order details</p>
            <h2 className="mt-1 text-2xl font-semibold">Pay securely</h2>
            <p className="mt-1 text-sm text-[#6d776f]">{USE_RAZORPAY ? 'Razorpay payment' : 'Local demo payment'} · {selectedProduct.type}</p>
          </div>

          <section className="rounded-xl border border-[#dfe5df] bg-[#fbfcfa] p-3"><div className="flex items-start justify-between gap-4"><div><p className="font-semibold">{selectedProduct.title}</p><p className="mt-1 text-sm text-[#6d776f]">{formatMoney(selectedProduct.discountPrice ?? selectedProduct.price, selectedProduct.currency)} each</p></div><label className="grid gap-1 text-right text-xs font-semibold uppercase tracking-wide text-[#6d776f]">Qty<input className="h-8 w-16 rounded-lg border border-[#dfe5df] bg-white px-2 text-right text-sm font-normal text-[#18231d]" name="quantity" type="number" min="1" max="99" value={form.quantity} onChange={updateField} /></label></div><div className="mt-3 space-y-1.5 border-t border-[#dfe5df] pt-2 text-sm"><PriceRow label="Item subtotal" value={pricing.itemSubtotal} currency={selectedProduct.currency} /><PriceRow label="Discount" value={-pricing.discount} currency={selectedProduct.currency} muted={pricing.discount === 0} /><PriceRow label={`Tax (${TAX_RATE * 100}%)`} value={pricing.tax} currency={selectedProduct.currency} /><PriceRow label="Shipping" value={pricing.shipping} currency={selectedProduct.currency} muted={pricing.shipping === 0} /><div className="flex justify-between border-t border-[#dfe5df] pt-2 text-base font-semibold"><span>Total</span><span>{formatMoney(pricing.total, selectedProduct.currency)}</span></div></div></section>

          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Full name" name="name" value={form.name} onChange={updateField} required autoComplete="name" />
            <Field label="Email" name="email" type="email" value={form.email} onChange={updateField} required autoComplete="email" />
            <Field label="Phone" name="phone" type="tel" value={form.phone} onChange={updateField} required autoComplete="tel" />
          </div>

          {selectedProduct.type === 'physical' && <Field label="Delivery address" name="address" value={form.address} onChange={updateField} required placeholder="Street, city, state, PIN" />}
          <label className="grid gap-1 text-sm font-medium text-[#374238]">Order notes (optional)<Textarea className="min-h-16 h-16" name="notes" value={form.notes} onChange={updateField} maxLength="300" placeholder="Anything the seller should know?" /></label>

          {status.message && (
            <p className={`rounded-lg px-3 py-2 text-sm ${status.type === 'error' ? 'bg-red-50 text-red-700' : status.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-[#f1f4e9] text-[#526052]'}`}>
              {status.message}
            </p>
          )}

          <Button className="h-10 w-full bg-[#1f382b] text-base text-white hover:bg-[#294a38]" type="submit" disabled={status.type === 'loading'}>
            {status.type === 'loading' && <LoaderCircle className="animate-spin" />}
            {status.type === 'loading' ? 'Processing...' : 'Continue to payment'}
          </Button>
          {completedOrder && <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-900"><p className="flex items-center gap-2 font-semibold"><CheckCircle2 size={17} /> Order confirmed</p><p className="mt-2">Order ID: <strong>{completedOrder.order}</strong></p><p>Receipt: <strong>{completedOrder.receipt || 'Verified payment'}</strong></p><Button type="button" variant="outline" className="mt-3 border-green-300 bg-white text-green-900" onClick={downloadInvoice}><Download /> Download invoice</Button></div>}
        </form>
      </div>
    </main>
  );
}

function Field({ label, name, ...props }) {
  return (
    <label className="grid gap-2 text-sm font-medium text-[#374238]">
      {label}
      <input className="h-11 rounded-lg border border-[#dfe5df] bg-white px-3 font-normal outline-none transition focus:border-[#1f382b] focus:ring-2 focus:ring-[#c5d17d]/60" name={name} {...props} />
    </label>
  );
}

function validateBuyer(form, product) {
  if (!form.name.trim()) return 'Enter the buyer name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return 'Enter a valid email address.';
  if (!/^[+\d][\d\s()-]{7,}$/.test(form.phone.trim())) return 'Enter a valid phone number.';
  if (product.type === 'physical' && form.address.trim().length < 10) return 'Enter a complete delivery address for this physical product.';
  if (!Number.isInteger(Number(form.quantity)) || Number(form.quantity) < 1 || Number(form.quantity) > 99) return 'Choose a quantity between 1 and 99.';
  return '';
}

function orderIdFromPayment(payment) {
  return payment.razorpay_order_id || 'verified-order';
}

function PriceRow({ label, value, currency, muted }) {
  return <div className={muted ? 'flex justify-between text-[#9aa39b]' : 'flex justify-between'}><span>{label}</span><span>{value < 0 ? '-' : ''}{formatMoney(Math.abs(value), currency)}</span></div>;
}