
import { useState, useEffect } from "react";
import {
  Modal,
  Box,
  Typography,
  TextField,
  Button,
  Rating,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { RATING_MODAL_CONSTANTS } from "@src/constants/ui-constants";
import "@src/components/common/RatingModal/RatingModal.scss";
import PropTypes from "prop-types";

const RatingModal = ({ open, onClose, onSubmit }) => {
  const [rating, setRating] = useState(null);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");

  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down("sm"));

  useEffect(() => {
    if (open) {
      setRating(null);
      setComment("");
      setError("");
    }
  }, [open]);

  const handleCommentChange = (e) => {
    const value = e.target.value;
    if (value.length > 512) return;
    setComment(value);
    if (value.length >= 512) {
      setError(RATING_MODAL_CONSTANTS.COMMENT_LENGTH_ERROR);
    } else {
      setError("");
    }
  };

  const handleBlur = () => {
    if (!comment.trim()) {
      setError(RATING_MODAL_CONSTANTS.COMMENT_REQUIRED_ERROR);
    }
  };

  const handleSubmit = () => {
    if (!comment.trim()) {
      setError(RATING_MODAL_CONSTANTS.COMMENT_REQUIRED_ERROR);
      return;
    }
    if (comment.length > 512) {
      setError(RATING_MODAL_CONSTANTS.COMMENT_LENGTH_ERROR);
      return;
    }
    onSubmit({ rating, comment });
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose}>
      <Box
        sx={{
          position: "absolute",
          ...(isSmallScreen
            ? {
                bottom: 0,
                left: "50%",
                transform: "translateX(-50%)",
                width: "90vw",
                borderRadius: "16px 16px 0 0",
              }
            : {
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                width: 400,
                borderRadius: 2,
              }),
          bgcolor: "background.paper",
          boxShadow: 24,
          p: 3,
          outline: "none",
          border: isSmallScreen ? "none" : "1px solid rgba(0, 0, 0, 0.2)",
        }}
      >
        <Typography
          variant="h6"
          sx={{ mb: 2, fontSize: isSmallScreen ? "1rem" : "1.25rem" }}
        >
          {RATING_MODAL_CONSTANTS.TITLE}
        </Typography>
        <Rating
          name="rating"
          value={rating}
          onChange={(event, newValue) => setRating(newValue)}
          precision={0.5}
          size="large"
          sx={{ mb: 2 }}
        />
        <TextField
          label={
            <span>
              <span className="asterik">*</span>{" "}
              {RATING_MODAL_CONSTANTS.COMMENT_LABEL}
            </span>
          }
          fullWidth
          multiline
          rows={isSmallScreen ? 4 : 3}
          value={comment}
          onChange={handleCommentChange}
          onBlur={handleBlur}
          error={!!error}
          helperText={
            <div className="error-and-count-container">
              <div>{error || <span className="error">_</span>}</div>
              <div className="count">{comment.length}/512</div>
            </div>
          }
        />

        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            mt: 3,
            flexWrap: "wrap",
            gap: 1,
          }}
        >
          <Button
            variant="outlined"
            onClick={onClose}
            sx={{
              border: "1px solid #ff5c00",
              color: "#ff5c00",
              flex: isSmallScreen ? "1 1 100%" : "0 1 auto",
            }}
          >
            {RATING_MODAL_CONSTANTS.CLOSE_BUTTON}
          </Button>
          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={!rating || !comment.trim()}
            sx={{
              background: "#ff5c00",
              flex: isSmallScreen ? "1 1 100%" : "0 1 auto",
            }}
          >
            {RATING_MODAL_CONSTANTS.SUBMIT_BUTTON}
          </Button>
        </Box>
      </Box>
    </Modal>
  );
};

RatingModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
};

export default RatingModal;
