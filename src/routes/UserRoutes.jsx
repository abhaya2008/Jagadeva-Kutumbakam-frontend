import GetAllApprovedServiceProviders from "@src/pages/ServiceProviders/GetAllApprovedServiceProviders";
import AddFamilyMember from "@src/pages/AddFamily/AddFamilyMember";import EditUserDetails from "@src/pages/EditUserDetails/EditUserDetails";

const UserRoutes = [
  {
    path: "/user/service-providers",
    element: <GetAllApprovedServiceProviders/>
  },
  {
    path: "/user/add-family-member",
    element: <AddFamilyMember/>
  },
  {
    path: "/user/edit-profile",
    element: <EditUserDetails/>
  },
];

export default UserRoutes;
