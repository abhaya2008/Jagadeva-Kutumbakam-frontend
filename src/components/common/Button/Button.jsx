import PropTypes from "prop-types";
import classNames from "classnames";
import "@src/components/common/Button/Button.scss";

const Button = ({
  variant = "primary",
  size = "",
  fillColor,
  disabled = false,
  children = null,
  onClick,
  iconPosition = "left",
  iconSvg,
  className = "",
  width,
  height,
  borderRadius,
  type="button"
  
}) => {
  const getVariant = () => {
    switch (variant) {
      case "primary":
        return "btn--primary";
      case "secondary":
        return "btn--secondary";
      case "danger":
        return "btn--danger";
      case "success":
        return "btn--success";
      case "warning":
        return "btn--warning";
      case "info":
        return "btn--info";
      case "light":
        return "btn--light";
      case "dark":
        return "btn--dark";
      default:
        return "btn--primary";
    }
  };
  const renderButtonIcon = () => {
    return (
      <>
        {
          iconSvg || null
        }
      </>
    );
  };

  return (
    <button
      className={classNames(
        "btn",
        `${getVariant()}`,
        `btn-size--${size}`,
        `w-[${width}]`,
        `h-[${height}]`,
        `${className}`
      )}
      style={{ backgroundColor: fillColor, width: width,height:height,borderRadius:borderRadius}}
      disabled={disabled}
      onClick={onClick}
      type={type}
    >
      {iconPosition === "left" && renderButtonIcon()}
      {children}
      {iconPosition === "right" && renderButtonIcon()}
    </button>
  );
};

Button.propTypes = {
  onClick: PropTypes.func,
  children: PropTypes.string,
  variant: PropTypes.string && PropTypes.oneOf(["primary", "secondary", "danger", "success", "warning", "info", "light", "dark"]),
  size: PropTypes.string && PropTypes.oneOf(["sm", "md", "lg", "xl"]),
  fillColor: PropTypes.string,
  className: PropTypes.string,
  iconSvg: PropTypes.node,
  iconPosition: PropTypes.string,
  disabled: PropTypes.bool,
  width: PropTypes.string,
  height:PropTypes.string,
  type:PropTypes.string,
  borderRadius:PropTypes.string
};

export default Button;
