import React from "react";
import { Outlet } from "react-router";

const AuthLayout = () => {
  return (
    <div className="relative flex min-h-screen w-full items-center justify-center bg-background p-4 md:py-8">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(50%_100%_at_50%_0%,rgb(193_154_77/0.14),transparent)]" />
      <div className="relative z-10 flex w-full items-center justify-center">
        <Outlet />
      </div>
    </div>
  );
};

export default AuthLayout;
