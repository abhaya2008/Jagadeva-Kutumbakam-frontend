import AdminManagement from "@src/pages/AdminManagment/AdminManagement";
import ServiceProvider from "@src/pages/ServiceProviders/ServiceProvider";
import EditServiceProvider from "@src/pages/EditServiceProvider/EditServiceProvider";
import EditUserDetails from "@src/pages/EditUserDetails/EditUserDetails";

const AdminRoutes = [
  {
    path: "/admin/admin-management",
    element: <AdminManagement />,
  },

  {
    path: "/admin/service-providers",
    element: <ServiceProvider />,
  },
  {
    path: "/admin/edit-service-provider/:mobileNumber",
    element: <EditServiceProvider />,
  },
  {
    path: "/admin/edit-profile",
    element: <EditUserDetails />,
  },
];

export default AdminRoutes;
