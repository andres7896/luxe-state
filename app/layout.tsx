import type { Metadata } from"next";
import { Inter } from"next/font/google";
import"./globals.css";

const inter = Inter({
 variable:"--font-inter",
 subsets: ["latin"],
 display:"swap",
});

export const metadata: Metadata = {
 title:"Luxe Estate - Premium Real Estate",
 description:"Find your sanctuary with Luxe Estate",
};

export default function RootLayout({
 children,
}: Readonly<{
 children: React.ReactNode;
}>) {
 return (
 <html
 lang="en"
 className={`${inter.variable} h-full antialiased`}
 >
 <head>
 <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet" />
 </head>
 <body className="min-h-full flex flex-col selection:bg-mosque selection:text-white">
 {children}
 </body>
 </html>
 );
}
