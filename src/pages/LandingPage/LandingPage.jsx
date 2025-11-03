import landingPagebgImg from "@src/assets/jpg/landingpagebg.jpg";
import "@src/pages/LandingPage/LandingPage.scss";
import { LANDING_PAGE_INTRO_CONSTANTS,NAVBAR_CONSTANT } from "@src/constants/ui-constants";
import Footer from "@src/components/Footer/Footer";

const LandingPage = () => {
  return (
    <div className="page-container">
      <div className="intro-container">
        <img src={landingPagebgImg} alt="Landing Page" />
        <div className="img-description-container">
          <div className="mobile-header">
             <p>{NAVBAR_CONSTANT.HEADING_WITHOUT_LOGIN}</p>
          </div>
          <p className="heading"> {LANDING_PAGE_INTRO_CONSTANTS.HEADING} </p>
          <p className="subheading"> {LANDING_PAGE_INTRO_CONSTANTS.SUBHEADING}</p>
          <p className="text"> {LANDING_PAGE_INTRO_CONSTANTS.DESCRIPTION}</p>
        </div>
      </div>
      <div className="Footer-container">
        <Footer />
        </div>
      </div>
  );
};

export default LandingPage;