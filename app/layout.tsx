import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Digital Atelier | AI Marketing Workbench",
  description: "AI-powered marketing creative workbench for global brands",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html className="dark" lang="zh-CN" suppressHydrationWarning>
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@100;300;400;600;800;900&family=Playfair+Display:ital,wght@0,400;0,700;0,900;1,400;1,700&family=Montserrat:ital,wght@0,100;0,300;0,400;0,600;0,700;0,900;1,400;1,700&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-background h-screen overflow-hidden" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
