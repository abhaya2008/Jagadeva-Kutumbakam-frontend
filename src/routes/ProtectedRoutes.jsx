import { Navigate, Outlet } from "react-router-dom";
import { isUserIsAuthenticated } from "@src/utils/CommonUtils";
import { ROUTE_CONSTANTS } from "@src/constants/ui-constants";

const ProtectedRoutes = () => {
  const userToken = isUserIsAuthenticated();
  if (userToken) {
    return <Outlet />;
  } else {
    return <Navigate to={ ROUTE_CONSTANTS.LOGINPAGE} />;
  }
};

export default ProtectedRoutes;
