import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider } from "@/contexts/AuthContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "JuriAI - Assistente Jurídico com IA",
  description: "Plataforma inteligente para auxiliar advogados no atendimento aos seus clientes com inteligência artificial, chat contextualizado e gestão completa.",
  keywords: ["JuriAI", "Jurídico", "IA", "Advogados", "Gestão de Processos", "WhatsApp", "Agendamento"],
  authors: [{ name: "Z.ai Team" }],
  icons: {
    icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
  },
  openGraph: {
    title: "JuriAI - Assistente Jurídico com IA",
    description: "Plataforma inteligente para auxiliar advogados no atendimento aos seus clientes",
    url: "https://chat.z.ai",
    siteName: "JuriAI",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "JuriAI - Assistente Jurídico com IA",
    description: "Plataforma inteligente para auxiliar advogados no atendimento aos seus clientes",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <AuthProvider>
          {children}
          <Toaster />
        </AuthProvider>
      </body>
    </html>
  );
}
