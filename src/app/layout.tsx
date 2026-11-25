import type { Metadata } from "next";
import { Nanum_Pen_Script, Noto_Sans_KR, Noto_Serif_KR } from "next/font/google";
import "./globals.css";
const sans = Noto_Sans_KR({ subsets: ["latin"], variable: "--font-noto", display: "swap" });
const serif = Noto_Serif_KR({ subsets: ["latin"], variable: "--font-serif", display: "swap" });
const nanumPen = Nanum_Pen_Script({ weight: "400", variable: "--font-nanum-pen", display: "swap", preload: false });
export const metadata: Metadata = { title: "Cozy Mountain Library", description: "해 질 녘 산장 도서관에서 함께 공부하는 3D 뽀모도로 & 플래너" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="ko" className={`${sans.variable} ${serif.variable} ${nanumPen.variable}`}><body>{children}</body></html>; }
