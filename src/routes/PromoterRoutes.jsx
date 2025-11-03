
import PromoterManagemnt from "@src/pages/PromoterManagemnt/PromoterManagemnt";
import ServiceProvider from "@src/pages/ServiceProviders/ServiceProvider";

const PromoterRoutes=[
    {
        path:"promoter-management",
        element:<PromoterManagemnt/>
        
    },
    {
        path:"service-providers",
        element:<ServiceProvider/>

    }
]

export default PromoterRoutes