import { Outlet } from "react-router";
import DummySidebaar from "../components/layout/DummySidebaar";
import { useEffect, useState } from "react";
import NoInternetModal from "../components/global/NoInternet";
import { NoInternetImage } from "../assets/export";

const DashboardLayout = () => {
  const [openNoInternet, setOpenNoInternet] = useState(false);

  useEffect(() => {
    if (!navigator.onLine) {
      setOpenNoInternet(true);
    }
  }, []);

  return (
    <div className="min-h-screen w-full bg-background">
      <DummySidebaar />
      <main className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8">
        <img src={NoInternetImage} alt="" className="hidden" />
        <NoInternetModal isOpen={openNoInternet} />
        <Outlet />
      </main>
    </div>
  );
};

export default DashboardLayout;
