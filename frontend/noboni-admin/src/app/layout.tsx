import type { Metadata, ReactNode } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "react-hot-toast";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Noboni EduCare — Admin",
  description: "Admin dashboard for Noboni EduCare LMS",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: "#071828",
              color: "#fff",
              fontSize: "13px",
              borderRadius: "10px",
              padding: "12px 16px",
            },
            success: {
              iconTheme: { primary: "#7ec8e3", secondary: "#071828" },
            },
          }}
        />
      </body>
    </html>
  );
}
