import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';

/**
 * Scaffold for a not-yet-built page. Swap this out for the real page content —
 * it exists so every route has something to render on day one instead of a
 * blank screen, and so new pages start from a consistent header pattern.
 */
export function PlaceholderPage({ title, description, children }) {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {children ?? (
        <Card>
          <CardHeader>
            <CardTitle>Not built yet</CardTitle>
            <CardDescription>This page is scaffolded and routed — implement it here.</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Import components from <code>@/components/ui</code> and <code>@/components/form</code> to build this out.
          </CardContent>
        </Card>
      )}
    </div>
  );
}
