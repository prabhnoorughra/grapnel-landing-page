import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { ThemeProvider } from "next-themes";
import "./site.css";

export const metadata = {
  title: "Grapnel — Trading API for fintech teams",
  description: "Test US stock and spot crypto orders with Grapnel’s simulated trading API. Fixed prices, virtual USD, no live trading.",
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
