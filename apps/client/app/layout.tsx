import type { Metadata } from "next";
import { Nunito } from "next/font/google";
import { AuthProvider } from "@/context/AuthContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { ToastContainer, Bounce } from "react-toastify";
import ErrorBoundary from "@/components/ui/ErrorBoundary";
import AntdConfigProvider from "@/components/providers/AntdConfigProvider";
import { QueryProvider } from "@/components/providers/QueryProvider";
import "./globals.css";
import "react-toastify/dist/ReactToastify.css";

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-nunito",
});

export const metadata: Metadata = {
  title: "Project Management System",
  description: "A comprehensive project management system built with Next.js and MERN stack",
  keywords: "project management, task management, team collaboration",
  authors: [{ name: "Your Company" }],
  viewport: "width=device-width, initial-scale=1",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={nunito.variable} suppressHydrationWarning>
      <body className={`${nunito.className} antialiased bg-gray-50 dark:bg-gray-900 transition-colors duration-200`}>
        <QueryProvider>
          <ThemeProvider>
            <ErrorBoundary>
              <AntdConfigProvider>
                <AuthProvider>
                  {children}
                </AuthProvider>
                <ToastContainer 
                  position="top-right"
                  autoClose={5000}
                  hideProgressBar={false}
                  newestOnTop={false}
                  closeOnClick
                  rtl={false}
                  pauseOnFocusLoss
                  draggable
                  pauseOnHover
                  transition={Bounce}
                  theme="auto"
                />
              </AntdConfigProvider>
            </ErrorBoundary>
          </ThemeProvider>
        </QueryProvider>
      </body>
    </html>
  );
}