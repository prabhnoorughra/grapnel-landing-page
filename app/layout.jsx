import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { ThemeProvider } from "next-themes";
import "./site.css";

export const metadata = {
  title: "Grapnel | Open infrastructure for global trading",
  description: "One API to offer stocks, ETFs, perpetual futures and equity options inside your app.",
  icons: {
    icon: [
      { url: "/favicon.png" },
      { url: "/favicon-dark.png", media: "(prefers-color-scheme: dark)" },
    ],
    apple: "/favicon.png",
  },
};

export default function Layout({ children }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`} suppressHydrationWarning>
      <body id="top">
        <ThemeProvider storageKey="grapnel-theme">{children}</ThemeProvider>
      </body>
    </html>
  );
}
