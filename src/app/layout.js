"use client";

import "./globals.css";
import { Inter } from "next/font/google";
import { useEffect } from "react";
import { ToastContainer } from "react-toastify";


const inter = Inter({ subsets: ["latin"] });

{/** 
export const metadata = {
  title: "Web Builder",
  description: "Resume Builder Application",
};
*/}
export default function RootLayout({ children }) {
   useEffect(() => {
    import("bootstrap/dist/js/bootstrap.bundle.min.js");
  }, []);
  return (
    <html lang="en">
      <body className={inter.className}>
        <ToastContainer/>
      
        {children}</body>
    </html>
  );
}
