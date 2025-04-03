import { ReactNode } from "react";
import Navbar from "./Navbar";

interface AuthLayoutProps {
  children: ReactNode;
}

export const AuthLayout = ({ children }: AuthLayoutProps) => {
  return (
    <>
      <Navbar />
      <div className="mt-16 h-[calc(100vh-4rem)] flex items-center justify-center">
        {children}
      </div>
    </>
  );
}; 