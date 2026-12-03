import { createRootRoute, HeadContent, Link, Outlet, Scripts } from "@tanstack/react-router";
import { AuthProvider } from "@/lib/auth/provider";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import appCss from "../styles.css?url";

const APP_NAME = "Queen Disco";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: APP_NAME },
      { name: "theme-color", content: "#07070A" },
    ],
    links: [
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "stylesheet", href: appCss },
      { rel: "manifest", href: "/__grok/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/__grok/icon-180.png" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&family=Syne:wght@600;700;800&display=swap",
      },
    ],
  }),
  component: Root,
});

function Root() {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <PreviewHostBridge />
        <AuthProvider>
          <div className="mx-auto min-h-screen max-w-lg bg-bg text-fg">
            <Outlet />
            <footer className="flex justify-center gap-6 px-6 pb-10 pt-2 text-sm text-muted">
              <Link to="/" search={{ rrpp: "CASA" }} className="underline-offset-4 hover:text-fg hover:underline">
                Evento
              </Link>
              <Link to="/admin" className="underline-offset-4 hover:text-fg hover:underline">
                Validar
              </Link>
              <Link to="/puerta" className="underline-offset-4 hover:text-fg hover:underline">
                Puerta
              </Link>
            </footer>
          </div>
        </AuthProvider>
        <Scripts />
      </body>
    </html>
  );
}
