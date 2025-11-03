import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { RootRoutes } from "@src/routes/RootRoutes";
import Store from "@src/app/Store";
import { Provider } from "react-redux";
import { createTheme, ThemeProvider } from "@mui/material";
import SpinnerComponent from "@src/components/common/SpinnerComponent/SpinnerComponent";

function App() {
  const routes = createBrowserRouter([...RootRoutes]);
  const theme = createTheme({
    typography: {
      fontFamily: "Poppins, Roboto, Arial, sans-serif",
    },
  });
  return (
    <>
      <ThemeProvider theme={theme}>
        <Provider store={Store}>
          <SpinnerComponent />  
            <RouterProvider router={routes} />
        </Provider>
      </ThemeProvider>
    </>
  );
}

export default App;
