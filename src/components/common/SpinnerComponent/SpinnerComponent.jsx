import { Box, CircularProgress } from "@mui/material";
import "@src/components/common/SpinnerComponent/spinnerComponent.scss";
import { useSelector } from "react-redux";

const SpinnerComponent = () => {
  const isLoading = useSelector((state) => state.spinner.isLoading);

  return (
    <Box
      sx={{
        display: isLoading ? "flex" : "none",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
      }}
      className="spinner-container"
    >
      <CircularProgress style={{ color: "#ff5c00" }} />
    </Box>
  );
};

export default SpinnerComponent;
