import type { QueryClient } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useLocation,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { Button } from "@/components/ui/button";
import appIcon from "@/assets/generated/app-icon.webp";
import { appSessionKey } from "@/state/session-key";

// Set the locale guard before the app's server-rendered, default-language content paints.
const prepareAppLanguage = `try {
  const entry = /^\\/app\\/?$/.test(location.pathname);
  const explicit = entry && new URLSearchParams(location.search).get("lang");
  const language = explicit === "ar" || explicit === "en"
    ? explicit
    : JSON.parse(sessionStorage.getItem(${JSON.stringify(appSessionKey)}) || "null")?.state?.language;
  if (language === "ar") {
    const root = document.documentElement;
    root.setAttribute("data-app-arabic-startup", "");
    setTimeout(() => root.removeAttribute("data-app-arabic-startup"), 8000);
  }
} catch {}`;

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-title text-foreground">This page doesn't exist</h1>
        <div className="mt-6">
          <Button asChild>
            <Link to="/">Go home</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-title text-foreground">This page didn't load</h1>
        <p className="mt-2 text-body text-muted-foreground">
          This page is unavailable. Try again or go back to Home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button
            onClick={() => {
              router.invalidate();
              reset();
            }}
          >
            Try again
          </Button>
          <Button asChild variant="secondary">
            <Link to="/">Go home</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: ({ matches }) => ({
    // Replace these placeholders with the app's name and description when first building the app.
    // Each content route, / included, must still set its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Trade Republic UAE · Payday plan (prototype)" },
      {
        name: "description",
        content:
          "Trade Republic UAE payday plan prototype with demo data. Not an offer of financial services.",
      },
      { property: "og:title", content: "Trade Republic UAE · Payday plan (prototype)" },
      {
        property: "og:description",
        content:
          "Trade Republic UAE payday plan prototype with demo data. Not an offer of financial services.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      ...(["/", "/ar", "/ar/"].includes(matches.at(-1)?.pathname ?? "")
        ? []
        : [{ rel: "stylesheet", href: appCss }]),
      { rel: "icon", href: appIcon, type: "image/webp" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  const surface = useLocation({
    select: ({ pathname }) =>
      /^\/app(?:\/|$)/.test(pathname) ? "app" : /^\/ar\/?$/.test(pathname) ? "ar" : "en",
  });
  const arabicLanding = surface === "ar";
  const app = surface === "app";
  return (
    <html
      lang={arabicLanding ? "ar" : "en"}
      dir={arabicLanding ? "rtl" : undefined}
      suppressHydrationWarning={app}
    >
      <head>
        {app && <script dangerouslySetInnerHTML={{ __html: prepareAppLanguage }} />}
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  return <Outlet />;
}
