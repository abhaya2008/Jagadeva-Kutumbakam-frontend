import "@src/components/Footer/Footer.scss";
import LogoImg from "@src/assets/svgs/LogoImg.svg";
import { FOOTER_CONSTANTS, ROUTE_CONSTANTS } from "@src/constants/ui-constants";
import { useNavigate } from "react-router-dom";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
const Footer = () => {
  const navigate = useNavigate();

  const handleHelpClick = () => {
    navigate(ROUTE_CONSTANTS.HELP);
  };
  return (
    <footer className="footer-container">
      <div className="footer-sub-container">
        <div className="footer-logo">
          <img src={LogoImg} alt="" />
        </div>
        <div className="footer-info">
          <p className="help-option" onClick={handleHelpClick}>
            <HelpOutlineIcon /> {FOOTER_CONSTANTS.HELP}
          </p>
          <p className="contact-number">{FOOTER_CONSTANTS.FOOTER_MOBILE_NO}</p>
          <p>{FOOTER_CONSTANTS.FOOTER_EMAIL}</p>
        </div>
        <div className="footerAddress">
          <p>{FOOTER_CONSTANTS.FOOTER_ADDRESS}</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
