import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AD WALLET | Watch Ads • Earn Rewards",
  description: "AD WALLET rewards platform demo",
  manifest: "/manifest.webmanifest",
  themeColor: "#101827"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
