import { useEffect, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import Navbar from "@src/components/common/Navbar/Navbar";
import { ToastContainer } from "react-toastify";
import { AUTH_CONSTANT,ROUTE_CONSTANTS } from "@src/constants/ui-constants";

const AppLayout = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [role, setRole] = useState(null);
  const navigate = useNavigate();
  const isMobile = window.innerWidth < 480;

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("baseUserDetails"));
    if (user) {
      setIsAuthenticated(true);
      setRole(user.role);
    }
    const userData = localStorage.getItem(AUTH_CONSTANT.USER_DETAILS);
    if (!userData) return;

    const parsedUser = JSON.parse(userData);
    const role = parsedUser?.role;

    if (role === AUTH_CONSTANT.PROMOTER_ROLE) {
      navigate(ROUTE_CONSTANTS.PROMOTER_HOME, { replace: true });
    } else if (role === AUTH_CONSTANT.ADMIN_ROLE) {
      navigate(ROUTE_CONSTANTS.ADMIN_HOME, { replace: true });
    } else {
      navigate(ROUTE_CONSTANTS.USER_HOME, { replace: true });
    }
  }, []);

  return (
    <div>
      <ToastContainer
        autoClose={AUTH_CONSTANT.TOAST_TIMER}
          position={isMobile ? "top-center" : "bottom-right"}
        style={{ zIndex: 999 }}
      />
      <Navbar isAuthenticated={isAuthenticated} role={role} />
      <Outlet />
    </div>
  );
};

export default AppLayout;
