
import "@src/components/NavBar/JoinsAsAdminOrUser.scss";
import { setOpenPopup } from '@src/app/Slices/joinsAsAdminOrUserSlice';
import AdminAndUserIcon from "@src/assets/svgs/AdminAndUserIcon.svg?react";
import PropTypes from 'prop-types';
import CloseIcon from "@mui/icons-material/Close";
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { JOINS_AS_CONSTANTS,SIGNUP_CONSTANTS  } from '@src/constants/ui-constants';
import { useEffect, useRef } from "react";


const JoinsAsAdminOrUser = ({setOpenJoinsAsAdminOrUserPopUp}) => {
  
  const openPopup = useSelector((state) => state.joinsAsAdminOrUser.openPopup);
  const popupRef = useRef(null);
  const dispatch = useDispatch();
  const navigate=useNavigate();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (popupRef.current && !popupRef.current.contains(event.target)) {
        setOpenJoinsAsAdminOrUserPopUp(false);
        dispatch(setOpenPopup(!openPopup));
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [setOpenJoinsAsAdminOrUserPopUp]);

  const openSignUp = (signUpAs) => {
    navigate(`/sign-up/${signUpAs.toLowerCase()}`)
    setOpenJoinsAsAdminOrUserPopUp(false);
  };
  const handleClosePopupClick=()=>{
    setOpenJoinsAsAdminOrUserPopUp(false); 
    dispatch(setOpenPopup(false));
  }
  
  return (
    <div className="card-container" ref={popupRef}>
      <div className="cancel-button">
        <CloseIcon
          className="rounded-icon"
          onClick={handleClosePopupClick}
        />
      </div>
      <div className="heading">
        <span className="horizontal-line"></span>
        {JOINS_AS_CONSTANTS.HEADING}
        <span className="horizontal-line"></span>
      </div>

      <div className="card-main-container">
        <div className="card-container-logo"   onClick={() => {
            openSignUp(SIGNUP_CONSTANTS.ADMIN);
          }}>
          <div className="header">
            <AdminAndUserIcon />
            <p>{JOINS_AS_CONSTANTS.ADMIN_HEADER}</p>
          </div>
        </div>

        <div
          className="card-container-logo"
          onClick={() => {
            openSignUp(SIGNUP_CONSTANTS.USER);
          }}
        >
          <div className="header">
            <AdminAndUserIcon />
            <p>{JOINS_AS_CONSTANTS.USER_HEADER}</p>
          </div>
        </div>
      </div>
      <div className="already-have-an-account">
        <p>{JOINS_AS_CONSTANTS.ALREADY_HAVE_ACCOUNT_TEXT}</p>
        <Link to="/signin" className="login" onClick={handleClosePopupClick}>
          {JOINS_AS_CONSTANTS.LOGIN_TEXT}
        </Link>
      </div>
    </div>
  );
}

JoinsAsAdminOrUser.propTypes={
  setOpenJoinsAsAdminOrUserPopUp:PropTypes.func
}

export default JoinsAsAdminOrUser