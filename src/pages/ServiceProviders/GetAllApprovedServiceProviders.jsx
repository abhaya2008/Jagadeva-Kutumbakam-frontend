import "@src/pages/ServiceProviders/GetAllApprovedServiceProviders.scss";
import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  getAllServiceProvider,
  getAllUsers,
  addFeedback,
} from "@src/services/UserServices";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Divider,
  Tooltip,
} from "@mui/material";
import RatingModal from "@src/components/common/RatingModal/RatingModal";
import {
  RATING_MODAL_CONSTANTS,
  GET_ALL_APPROVED_SERVICE_PROVIDER_CONSTANT,
} from "@src/constants/ui-constants";
import { getTruncatedText } from "@src/utils/CommonUtils";
import { toast } from "react-toastify";
import { GET_ALL_APPROVED_SERVICE_PROVIDERS_CONSTANT } from "@src/utils/ColorConstants";

const GetAllApprovedServiceProviders = () => {
  const [serviceProviders, setServiceProviders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pageNumber, setPageNumber] = useState(0);
  const [ratingModalOpen, setRatingModalOpen] = useState(false);
  const [selectedServiceProvider, setSelectedServiceProvider] = useState(null);
  const PAGE_SIZE = 10;
  const [totalPages, setTotalPages] = useState(1);

  const location = useLocation();
  const isFetching = useRef(false);

  const user = JSON.parse(localStorage.getItem("baseUserDetails"));

  const searchParams = new URLSearchParams(location.search);
  const searchQuery =
    searchParams.get(GET_ALL_APPROVED_SERVICE_PROVIDER_CONSTANT.SEARCH_QUERY) ||
    "";

  const handleSubmit = async (data, serviceProviderMobileNumber) => {
    const feedbackData = {
      ratings: data?.rating,
      comment: data?.comment,
    };
    const currentUserMobileNumber = user.mobileNumber;

    try {
      await addFeedback(
        currentUserMobileNumber,
        serviceProviderMobileNumber,
        feedbackData
      );
      toast.success(RATING_MODAL_CONSTANTS.SUCCESS_TOAST);
    } catch (error) {
      console.error("Error submitting feedback:", error);
      toast.error(
        error.response?.data?.response || "An unexpected error occurred"
      );
    }
  };
  const fetchAllApprovedServiceProviders = async (newPage) => {
    if (loading || isFetching.current || newPage >= totalPages) return;
    isFetching.current = true;
    setLoading(true);
    try {
      const response = await getAllServiceProvider(
        newPage,
        PAGE_SIZE,
        user.mobileNumber
      );
      response?.response?.content &&
        setServiceProviders((prev) => [...prev, ...response.response.content]);
      setTotalPages(response?.response?.page?.totalPages);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      isFetching.current = false;
    }
  };

  useEffect(() => {
    setServiceProviders([]);
    setPageNumber(0);
    window.scrollTo(0, 0);
  }, [searchQuery]);

  useEffect(() => {
    if (searchQuery.trim() !== "") {
      fetchUsers(pageNumber);
    } else {
      fetchAllApprovedServiceProviders(pageNumber);
    }
  }, [pageNumber, searchQuery]);

  useEffect(() => {
    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } =
        document.documentElement;
      const scrollPercentage = (scrollTop + clientHeight) / scrollHeight;

      if (scrollPercentage >= 0.8 && !loading) {
        setPageNumber((prevPage) =>
          prevPage + 1 < totalPages ? prevPage + 1 : prevPage
        );
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [loading, totalPages, searchQuery]);

  const fetchUsers = async (newPage) => {
    isFetching.current = true;
    try {
      const data = await getAllUsers(
        newPage,
        GET_ALL_APPROVED_SERVICE_PROVIDER_CONSTANT.PAGE_SIZE,
        user.activationStatus,
        GET_ALL_APPROVED_SERVICE_PROVIDER_CONSTANT.SERVICE_PROVIDER,
        user.username,
        searchQuery
      );
      setServiceProviders((prev) =>
        newPage == 0
          ? data?.response?.content
          : [...prev, ...data.response.content]
      );
      setTotalPages(data?.response?.page?.totalPages);
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setLoading(false);
      isFetching.current = false;
    }
  };
  return (
    <div className="main-service-providers-container">
      {serviceProviders.length === 0 && (
        <div className="no-result-container">
          <h2>
            {
              GET_ALL_APPROVED_SERVICE_PROVIDER_CONSTANT.NO_SERVICE_PROVIDER_FOUND
            }
          </h2>
        </div>
      )}
      <Box
        className="providers-grid"
        display="flex"
        flexWrap="wrap"
        gap="16px"
        justifyContent="center"
      >
        {serviceProviders?.map((serviceProvider, index) => (
          <Card
            key={`${serviceProvider.id}-${index}`}
            sx={{ width: 320, p: 2 }}
          >
            <CardContent>
              <Tooltip
                title={serviceProvider.serviceName}
                arrow
                PopperProps={{
                  modifiers: [
                    {
                      name: "offset",
                      options: {
                        offset: [-100, -15],
                      },
                    },
                  ],
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: {
                      xs: "center",
                      sm: "flex-start",
                    },
                    alignItems: "center",
                    mt: {
                      xs: -2,
                      sm: 0,
                    },
                    mb: {
                      xs: 2,
                      sm: 0,
                    },
                  }}
                >
                  <Typography variant="h6" fontWeight="bold" noWrap>
                    {getTruncatedText(serviceProvider?.serviceName, 15)}
                  </Typography>
                </Box>
              </Tooltip>
              <Typography variant="body2" fontWeight="bold" display="inline">
                Address :{" "}
              </Typography>
              <Tooltip title={serviceProvider.address} arrow>
                <Typography
                  variant="body2"
                  color="textSecondary"
                  display="inline"
                  noWrap
                >
                  {getTruncatedText(serviceProvider?.address, 15)}
                </Typography>
              </Tooltip>
              <br />
              <Typography variant="body2" fontWeight="bold" display="inline">
                {GET_ALL_APPROVED_SERVICE_PROVIDER_CONSTANT.LABEL.EMAIL} :{" "}
              </Typography>
              <Tooltip title={serviceProvider.email} arrow>
                <Typography
                  variant="body2"
                  color="textSecondary"
                  display="inline"
                  noWrap
                >
                  {getTruncatedText(serviceProvider?.email, 15) || "-"}
                </Typography>
              </Tooltip>
              <br />
              <Typography variant="body2" fontWeight="bold" display="inline">
                {GET_ALL_APPROVED_SERVICE_PROVIDER_CONSTANT.LABEL.PHONE} :{" "}
              </Typography>
              <Tooltip title={serviceProvider.mobileNumber} arrow>
                <Typography
                  variant="body2"
                  color="textSecondary"
                  display="inline"
                  noWrap
                >
                  {getTruncatedText(serviceProvider?.mobileNumber, 15) || "-"}
                </Typography>
              </Tooltip>

              <br />
              <Typography variant="body2" fontWeight="bold" display="inline">
                {GET_ALL_APPROVED_SERVICE_PROVIDER_CONSTANT.LABEL.SERVICE_TYPE}{" "}
                :{" "}
              </Typography>
              <Tooltip title={serviceProvider.typeOfService} arrow>
                <Typography
                  variant="body2"
                  color="textSecondary"
                  display="inline"
                  noWrap
                >
                  {getTruncatedText(serviceProvider?.typeOfService, 15)}
                </Typography>
              </Tooltip>
              <br />
              <Typography variant="body2" fontWeight="bold" display="inline">
                {
                  GET_ALL_APPROVED_SERVICE_PROVIDER_CONSTANT.LABEL
                    .BENIFITS_OF_USER
                }{" "}
                :{" "}
              </Typography>
              <Typography
                variant="body2"
                color="textSecondary"
                display="inline"
              >
                {serviceProvider.discountRate}
              </Typography>

              <br />
              <Divider sx={{ my: 1 }} />
              <Button
                sx={{
                  background:
                    GET_ALL_APPROVED_SERVICE_PROVIDERS_CONSTANT.ORANGE,
                  textTransform: "none",
                }}
                variant="contained"
                color="primary"
                fullWidth
                onClick={() => {
                  setSelectedServiceProvider(serviceProvider.id);
                  setRatingModalOpen(true);
                }}
              >
                {
                  GET_ALL_APPROVED_SERVICE_PROVIDER_CONSTANT.BUTTON
                    .RATE_PROVIDER
                }
              </Button>
              <br />
            </CardContent>
          </Card>
        ))}
      </Box>

      {selectedServiceProvider && (
        <RatingModal
          open={ratingModalOpen}
          onClose={() => setRatingModalOpen(false)}
          onSubmit={(data) => handleSubmit(data, selectedServiceProvider)}
        />
      )}
    </div>
  );
};

export default GetAllApprovedServiceProviders;
