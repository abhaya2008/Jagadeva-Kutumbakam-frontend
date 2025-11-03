import "@src/components/Feedback/FeedBackPopUp.scss";
import CloseIcon from "@mui/icons-material/Close";
import { FEED_BACK_CONSTANT } from "@src/constants/ui-constants";
import Rating from "@mui/material/Rating";
import PropTypes from "prop-types";

const FeedBackPopUp = ({ feedbacks = [], avgRating, onClose }) => {
  return (
    <div className="popup-overlay">
      <div className="popup">
        <button
          className={
            feedbacks.length > 0 ? "close-btn" : "close-btn-with-no-data"
          }
          onClick={onClose}
        >
          <CloseIcon sx={{ fontSize: 15 }} />
        </button>
        <h2>{FEED_BACK_CONSTANT.FEED_BACK}</h2>
        <div className="average-rating">
          <h4>{FEED_BACK_CONSTANT.OVER_ALL_RATING}</h4>
          <Rating value={avgRating} precision={0.5} readOnly />
          <span className="rating-value">({avgRating?.toFixed(1)})</span>
        </div>

        <div className="feedback-list">
          {feedbacks.length > 0 ? (
            feedbacks.map((feedback, index) => (
              <div key={index} className="feedback-card">
                <h3>{feedback.reviewer}</h3>
                <p>{feedback.comment}</p>
                <Rating value={feedback.ratings} precision={0.5} readOnly />
              </div>
            ))
          ) : (
            <p>No feedback available.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default FeedBackPopUp;

FeedBackPopUp.propTypes = {
  feedbacks: PropTypes.arrayOf(
    PropTypes.shape({
      reviewer: PropTypes.string.isRequired,
      comment: PropTypes.string.isRequired,
      ratings: PropTypes.number.isRequired,
    })
  ),
  avgRating: PropTypes.number.isRequired,
  onClose: PropTypes.func.isRequired,
};
