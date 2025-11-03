import {
  Box,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import Button from "@src/components/common/Button/Button";
import {
  AUTH_CONSTANT,
  VIEW_SERVICE_PROVIDER_DETAILS,
} from "@src/constants/ui-constants";
import {
  VIEW_SERVICE_PROVIDER_DETAILS_STYLE,
  VIEW_SERVICE_PROVIDERS_DETAILS_CONSTANT,
} from "@src/utils/ColorConstants";

const ViewServiceProviderDetails = ({
  selectedServiceProvider,
  onClose,
  onEdit,
  activeTab,
}) => {
  if (!selectedServiceProvider) return null;
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const isReviewTab = activeTab === AUTH_CONSTANT.REVIEW;

  const getChangedFields = (oldObj = {}, newObj = {}) => {
    return VIEW_SERVICE_PROVIDER_DETAILS.FIELDS_TO_COMPARE.filter(({ key }) => {
      return newObj[key] !== undefined && newObj[key] !== oldObj[key];
    });
  };

  const renderDetails = (data, title, compareData = {}, isNew = false) => {
    let changedFields =
      isReviewTab && isNew
        ? getChangedFields(compareData, data)
        : isReviewTab
        ? getChangedFields(data, compareData)
        : VIEW_SERVICE_PROVIDER_DETAILS.FIELDS_TO_COMPARE;

    changedFields = changedFields.filter(({ key }) => {
      const value = data?.[key];
      return !(
        key === "remarks" &&
        typeof value === "object" &&
        value !== null
      );
    });

    return (
      <Box
        sx={{
          flex: 1,
          minWidth: { xs: "80%", md: "auto" },
          maxWidth: { xs: "90%", md: "100%" },
          margin: { xs: "0 auto", md: "initial" },
          border: "1px solid #ddd",
          borderRadius: 2,
          padding: 2,
          backgroundColor: VIEW_SERVICE_PROVIDERS_DETAILS_CONSTANT.CULTURED,
          boxShadow: 1,
        }}
      >
        {title && (
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
            {title}
          </Typography>
        )}
        {changedFields.map(({ label, key }) => {
          const currentValue = data?.[key];
          const oldValue = compareData?.[key];

          const isChanged =
            isNew && ![undefined, oldValue].includes(currentValue);

          const displayValue = ![undefined, null].includes(currentValue)
            ? currentValue
            : VIEW_SERVICE_PROVIDER_DETAILS.DEFAULT_VALUE;

          const displayOldValue = ![undefined, null].includes(oldValue)
            ? oldValue
            : VIEW_SERVICE_PROVIDER_DETAILS.DEFAULT_VALUE;

          return (
            <Box key={key} sx={{ mb: 1.5, width: "100%" }}>
              <Typography
                variant="body2"
                sx={{
                  fontWeight: 700,
                  wordBreak: "break-word",
                  overflowWrap: "break-word",
                }}
              >
                {label}:
              </Typography>

              <Typography
                variant="body2"
                sx={{
                  color: isChanged ? "red" : "text.primary",
                  fontWeight: isChanged ? 600 : 400,
                  wordBreak: "break-word",
                  overflowWrap: "break-word",
                }}
              >
                {isChanged ? (
                  <Tooltip title={`Old: ${displayOldValue}`}>
                    <span style={{ wordBreak: "break-word" }}>
                      {displayValue}
                    </span>
                  </Tooltip>
                ) : (
                  displayValue
                )}
              </Typography>
            </Box>
          );
        })}
      </Box>
    );
  };

  return (
    <Dialog
      open
      onClose={onClose}
      fullWidth
      fullScreen={isMobile}
      maxWidth="md"
      sx={{
        "& .MuiDialog-container": {
          alignItems: isMobile ? "flex-end" : "center",
        },
        "& .MuiPaper-root": {
          width: isMobile ? "100vw" : "50vw",
          maxHeight: isMobile ? "80vh" : "auto",
          borderRadius: isMobile ? "16px 16px 0 0 !important" : "8px",
          margin: 0,
        },
      }}
    >
      <Box sx={{ display: "flex", flexDirection: "column", height: "80vh" }}>
        <DialogTitle sx={VIEW_SERVICE_PROVIDER_DETAILS_STYLE}>
          {VIEW_SERVICE_PROVIDER_DETAILS.TITLE}
        </DialogTitle>

        <DialogContent
          dividers
          sx={{
            flex: 1,
            overflowY: "auto",
            ...(isReviewTab && {
              display: "flex",
              flexDirection: {
                xs: "column",
                md: "row",
              },
              gap: 4,
              alignItems: "flex-start",
              backgroundColor:
                VIEW_SERVICE_PROVIDERS_DETAILS_CONSTANT.SNOW_DRIFT,
            }),
          }}
        >
          {isReviewTab ? (
            <>
              {renderDetails(
                selectedServiceProvider?.oldObject,
                VIEW_SERVICE_PROVIDER_DETAILS.OLD_LABEL,
                selectedServiceProvider?.newObject
              )}
              {renderDetails(
                selectedServiceProvider?.newObject,
                VIEW_SERVICE_PROVIDER_DETAILS.NEW_LABEL,
                selectedServiceProvider?.oldObject,
                true
              )}
            </>
          ) : (
            <Box
              sx={{
                maxWidth: "600px",
                margin: "0 auto",
                backgroundColor:
                  VIEW_SERVICE_PROVIDERS_DETAILS_CONSTANT.CULTURED,
                padding: 3,
                borderRadius: 2,
                border: "1px solid #ddd",
                boxShadow: 1,
              }}
            >
              {renderDetails(selectedServiceProvider)}
            </Box>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={onClose} variant="secondary">
            Close
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
};

export default ViewServiceProviderDetails;
