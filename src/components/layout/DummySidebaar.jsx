import { NavLink, useNavigate } from "react-router";
import { useState } from "react";
import { LogOut } from "lucide-react";
import { sidebarData } from "../../static/Sidebar";
import { Logo } from "../../assets/export";
import { Modal } from "../ui/primitives";

/** Top navigation bar (kept under the old file name so imports stay stable). */
const DummySidebar = () => {
  const navigate = useNavigate();
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const handleLogout = () => {
    document.cookie.split(";").forEach((c) => {
      document.cookie = c
        .replace(/^ +/, "")
        .replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
    });

    localStorage.clear();
    sessionStorage.clear();

    navigate("/auth/login");
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#374856] bg-card/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-3 px-4 sm:gap-4 sm:px-6">
          <NavLink to="/app/dashboard" aria-label="Consultants R US admin, home" className="flex-none">
            <img src={Logo} alt="Consultants R US" className="h-12 w-auto" />
          </NavLink>

          <nav aria-label="Main" className="ml-1 flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
            {sidebarData?.map((item) => (
              <NavLink
                key={item?.link}
                to={item?.link}
                title={item?.title}
                className="group relative flex h-16 flex-none items-center gap-2 px-3 text-sm font-semibold"
              >
                {({ isActive }) => (
                  <>
                    <span
                      aria-hidden="true"
                      className={`[&>svg]:size-[18px] lg:hidden ${
                        isActive ? "text-gold" : "text-muted-foreground group-hover:text-foreground"
                      }`}
                    >
                      {item?.icon}
                    </span>
                    <span
                      className={`max-lg:sr-only ${
                        isActive ? "text-foreground" : "text-muted-foreground group-hover:text-foreground"
                      }`}
                    >
                      {item?.title}
                    </span>
                    {isActive && (
                      <span className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-gold" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => setShowLogoutModal(true)}
            className="btn-outline btn-sm flex-none"
            aria-label="Log out"
          >
            <LogOut className="size-4" />
            <span className="max-sm:sr-only">Log out</span>
          </button>
        </div>
      </header>

      <Modal
        open={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
        title="Log out of the admin panel?"
        dismissOnOverlay
      >
        <p className="text-sm text-muted-foreground">You&apos;ll need to sign in again to continue.</p>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={() => setShowLogoutModal(false)} className="btn-outline">
            Cancel
          </button>
          <button type="button" onClick={handleLogout} className="btn-danger">
            Log out
          </button>
        </div>
      </Modal>
    </>
  );
};

export default DummySidebar;
