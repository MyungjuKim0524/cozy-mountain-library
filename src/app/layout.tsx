import type { Metadata } from "next";
import { Nanum_Pen_Script, Noto_Sans_KR, Plus_Jakarta_Sans, Rubik } from "next/font/google";
import "./globals.css";

const rubik = Rubik({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-rubik",
  display: "swap",
});
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jakarta",
  display: "swap",
});
const sans = Noto_Sans_KR({
  subsets: ["latin"],
  variable: "--font-noto",
  display: "swap",
});
const nanumPen = Nanum_Pen_Script({
  weight: "400",
  variable: "--font-nanum-pen",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: "Cozy Mountain Library",
  description: "해 질 녘 산장 도서관에서 함께 공부하는 3D 뽀모도로 & 플래너",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="ko"
      className={`${rubik.variable} ${jakarta.variable} ${sans.variable} ${nanumPen.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
