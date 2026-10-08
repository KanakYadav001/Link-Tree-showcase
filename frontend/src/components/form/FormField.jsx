import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

/**
 * Composes Label + control + error text so every dashboard form (link editor,
 * product form, lead notes, plan editor, ...) shares one layout and one way of
 * showing validation errors, instead of every page reinventing it.
 *
 * <FormField label="Link title" error={errors.title} htmlFor="title">
 *   <Input id="title" {...register('title')} />
 * </FormField>
 */
export function FormField({ label, htmlFor, error, hint, required, className, children }) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <Label htmlFor={htmlFor}>
          {label}
          {required && <span className="ml-0.5 text-destructive">*</span>}
        </Label>
      )}
      {children}
      {hint && !error && <p className="text-xs text-muted-foreground">{hint}</p>}
      {error && <p className="text-xs font-medium text-destructive">{error}</p>}
    </div>
  );
}
