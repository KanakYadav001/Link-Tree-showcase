import { Badge } from '@/components/ui/badge';

/**
 * Central map from schema enum values to Badge variants, so "published" or "paid"
 * looks the same everywhere it's rendered (theme moderation queue, order list,
 * subscription tier chip, ...) instead of each page choosing its own colors.
 * Extend STATUS_VARIANTS when a new model adds an enum status — don't hardcode
 * variant colors at the call site.
 */
const STATUS_VARIANTS = {
  // Theme.status / Profile.status
  draft: 'secondary',
  published: 'success',
  unpublished: 'outline',
  // Order.paymentStatus
  pending: 'warning',
  paid: 'success',
  failed: 'destructive',
  refunded: 'outline',
  // Order.orderStatus
  new: 'secondary',
  processing: 'warning',
  completed: 'success',
  cancelled: 'destructive',
  // User/AdminUser.status
  active: 'success',
  suspended: 'destructive',
  deleted: 'destructive',
  // Subscription tiers
  free: 'outline',
  premium: 'default',
  business: 'default',
  enterprise: 'default',
};

export function StatusBadge({ status, className }) {
  const variant = STATUS_VARIANTS[status] ?? 'secondary';
  return (
    <Badge variant={variant} className={className}>
      {status}
    </Badge>
  );
}
