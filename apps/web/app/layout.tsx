import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { getWorkspaceContext } from "@/lib/workspace";
import { ThemeProvider } from "@/lib/theme";
import { ThemeProvider as NextThemesProvider } from "next-themes";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export async function generateMetadata(): Promise<Metadata> {
  const { db, workspaceId, portalType } = await getWorkspaceContext();
  
  if (portalType === 'admin') {
     return { title: 'Relay Admin' };
  }
  
  if (db && workspaceId) {
    const ws = await db.workspace.findUnique({
      where: { id: workspaceId },
      select: { name: true, faviconUrl: true, primaryColor: true },
    });

    if (ws) {
      return {
        title:  { default: ws.name, template: `%s \u2014 ${ws.name}` },
        icons:  ws.faviconUrl ? { icon: ws.faviconUrl } : undefined,
      };
    }
  }

  return { title: "Relay Portal" };
}

export async function generateViewport() {
  const { db, workspaceId, portalType } = await getWorkspaceContext();
  
  if (portalType === 'client' && db && workspaceId) {
    const ws = await db.workspace.findUnique({
      where: { id: workspaceId },
      select: { primaryColor: true }
    });
    if (ws?.primaryColor) {
      return { themeColor: ws.primaryColor };
    }
  }
  return { themeColor: "#2563EB" };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { db, workspaceId, portalType } = await getWorkspaceContext();
  let primaryColor = '#2563EB'; // Base default

  if (portalType === 'client' && db && workspaceId) {
     const ws = await db.workspace.findUnique({
       where: { id: workspaceId },
       select: { primaryColor: true }
     });
     if (ws?.primaryColor) primaryColor = ws.primaryColor;
  }

  return (
    <html lang="en">
      <head>
        <ThemeProvider primaryColor={primaryColor} />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <NextThemesProvider attribute="class">
          {children}
        </NextThemesProvider>
      </body>
    </html>
  );
}
