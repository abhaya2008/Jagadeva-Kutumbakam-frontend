import { Navigate } from "react-router-dom";
import AppLayout from "@src/components/AppLayout/AppLayout";
import LandingPage from "@src/pages/LandingPage/LandingPage";
import ProtectedRoutes from "@src/routes/ProtectedRoutes";
import {
  isUserIsAuthenticated,
  getCurrentUserRole,
} from "@src/utils/CommonUtils";
import AdminRoutes from "@src/routes/AdminRoutes";
import UserRoutes from "@src/routes/UserRoutes";
import PromoterRoutes from "@src/routes/PromoterRoutes";
import { AUTH_CONSTANT } from "@src/constants/ui-constants";
import SetNewPassword from "@src/pages/SetNewPassword/SetNewPassword";
import Login from "@src/pages/Loginpage/Login";
import ForgotPassword from "@src/pages/ForgotPassword/ForgotPassword";
import ResetLinkSentSuccess from "@src/pages/ForgotPassword/ResetLinkSentSuccess";
import SignUp from "@src/pages/SignUp/SignUp";
import RegistrationSuccessful from "@src/pages/RegistrationSuccessful/RegistrationSuccessful";
import ViewUserDetails from "@src/components/ViewUserDetails/ViewUserDetails";
import Help from "@src/components/common/Help/Help";
import ErrorFallback from "@src/pages/ErrorFallback/ErrorFallback";

export const RootRoutes = [
  {
    path: "",
    element: <AppLayout />,
    errorElement : <ErrorFallback/>,
    children: [
      {
        path: "/",
        element: isUserIsAuthenticated() ? (
          getCurrentUserRole() === AUTH_CONSTANT.ADMIN_ROLE ? (
            <Navigate to="/admin/admin-management" replace />
          ) : getCurrentUserRole() === AUTH_CONSTANT.PROMOTER_ROLE ? (
            <Navigate to="/promoter/promoter-management" replace />
          ) : (
            <Navigate to="/user/service-providers" replace />
          )
        ) : (
          <Navigate to="/about-us" replace />
        ),
      },
      {
        path: "/about-us",
        element: <LandingPage />,
      },
      {
        path: "/help",
        element: <Help />,
      },
      {
        path: "/promoter",
        element: <ProtectedRoutes />,
        children: [...PromoterRoutes],
      },
      {
        path: "/admin",
        element: <ProtectedRoutes />,
        children: [...AdminRoutes],
      },
      {
        path: "/user",
        element: <ProtectedRoutes />,
        children: [...UserRoutes],
      },
      {
        path: "view-details",
        element: <ViewUserDetails />,
      },
    ],
  },

  {
    path: "/reset-password",
    element: <SetNewPassword />,
  },
  {
    path: "/signin",
    element: <Login />,
  },
  {
    path: "forgot-password",
    element: <ForgotPassword />,
  },

  {
    path: "forgot-password/success",
    element: <ResetLinkSentSuccess />,
  },
  {
    path: "registration-successful",
    element: <RegistrationSuccessful />,
  },

  {
    path: "sign-up/:role",
    element: <SignUp />,
  },
];
