
import "./Button.css";

const Button = ({
  text,
  icon,
  iconPosition = "left",
  width,
  height,
  backgroundColor,
  color,
  border,
  borderRadius,
  onClick,
}) => {
  return (
    <button
      className="custom-button"
      onClick={onClick}
      style={{
        width,
        height,
        backgroundColor,
        color,
        border,
        borderRadius,
      }}
    >
      {icon && iconPosition === "left" && (
        <span className="button-icon">
          <img src={icon} alt="" />
        </span>
      )}

      {text && <span>{text}</span>}

      {icon && iconPosition === "right" && (
        <span className="button-icon">
          <img src={icon} alt="" />
        </span>
      )}
    </button>
  );
};

export default Button;
