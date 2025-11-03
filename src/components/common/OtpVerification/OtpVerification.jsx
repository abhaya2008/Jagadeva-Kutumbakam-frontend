import React, { useState, useEffect, useRef } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Grid,
  Typography,
  Box,
  IconButton,
  Fade,
} from "@mui/material";
import VerifiedIcon from "@mui/icons-material/Verified";
import { toast } from "react-toastify";
import OtpVerification from "@src/assets/svgs/OtpVerification.svg";
import {
  sendOtpToEmail,
  verifyOtpWithServer,
} from "@src/services/CommonServices";

const StyleVariables = {
  secondaryColor: "#ffffff",
  softTangerine: "#FFA172",
  textColor: "#121212",
  radioDescriptionColor: "#6c757d",
  inputBackground: "#f5f5f5",
  inputBorder: "#cccccc",
  inputFocusBorder: "#ff9800",
  brightOrangeV1: "#fc7d07",
  primaryColorHover: "#f1bba0",
  sucessGreen: "#4caf50",
};

const OtpVerificationPopup = ({
  email: initialEmail = "",
  emailVerified,
  onVerified,
  disableVerify = false,
}) => {
  const [email, setEmail] = useState(initialEmail || "");
  const [openDialog, setOpenDialog] = useState(false);
  const [otp, setOtp] = useState(["", "", "", ""]);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isButtonDisabled, setIsButtonDisabled] = useState(false);
  const [timer, setTimer] = useState(30);
  const [canResend, setCanResend] = useState(false);
  const otpRefs = useRef([]);
  const storedUser = JSON.parse(localStorage.getItem("baseUserDetails"));
  const storedEmail = storedUser?.email || "";
  useEffect(() => {
    let interval;
    if (openDialog && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    } else if (timer === 0) {
      setCanResend(true);
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [openDialog, timer]);

  const handleOpenDialog = async () => {
    try {
      const response = await sendOtpToEmail(email);
      if (
        response?.httpStatus === "OK" &&
        response?.response === "Email is already verified"
      ) {
        toast.info("Email is already verified.");
        onVerified(true);
        setIsButtonDisabled(true);
        handleCloseDialog();
        return;
      }
      toast.success("OTP sent to your email.");
      setOpenDialog(true);
      setTimer(30);
      setCanResend(false);
    } catch (error) {
      toast.error("Failed to send OTP.");
    }
  };
  useEffect(() => {
    setEmail(initialEmail || storedEmail || "");
  }, [initialEmail, storedEmail]);

  useEffect(() => {
    setIsButtonDisabled(email === storedEmail || !/^\S+@\S+\.\S+$/.test(email));
  }, [email, storedEmail]);
  const handleCloseDialog = () => {
    setOpenDialog(false);
    setOtp(["", "", "", ""]);
  };

  const handleOtpChange = (index, value) => {
    if (value.length > 1) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    if (value && index < otp.length - 1) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleVerifyOtp = async () => {
    const finalOtp = otp.join("");
    if (finalOtp.length !== 4) {
      toast.error("Please enter a 4-digit OTP.");
      return;
    }

    setIsVerifying(true);
    try {
      const response = await verifyOtpWithServer(email, finalOtp);
      if (response.statusCode === 200) {
        toast.success("Email verified successfully!");
        onVerified(true);
        setIsButtonDisabled(true);
        handleCloseDialog();
      } else {
        toast.error(response.response || "Invalid OTP.");
      }
    } catch (error) {
      toast.error("OTP verification failed.");
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <Box>
      {isButtonDisabled || disableVerify ? (
        <VerifiedIcon
          sx={{
            color: StyleVariables.sucessGreen,
            fontSize: "30px",
          }}
        />
      ) : (
        <Button
          variant="contained"
          onClick={handleOpenDialog}
          disabled={email === "" || disableVerify}
          sx={{
            background: "none",
            border: `1px solid ${StyleVariables.brightOrangeV1}`,
            color: `${StyleVariables.brightOrangeV1}`,
            borderRadius: "8px",
            boxShadow: "none",
            textTransform: "none",
            fontSize: "14px",
            padding: "6px 14px",
            minWidth: "unset",
            "&:hover": {
              background: `${StyleVariables.brightOrangeV1}`,
              color: "white",
              border: `1px solid ${StyleVariables.brightOrangeV1}`,
            },
          }}
        >
          Verify Email
        </Button>
      )}

      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        TransitionComponent={Fade}
        PaperProps={{
          sx: {
            overflow: "visible",
            paddingTop: "40px",
            width: { xs: "92%", sm: "500px" },
            borderRadius: {
              xs: "16px 16px 0 0",
              sm: "16px",
            },
            margin: { xs: "35% 0 0px 0", sm: "auto" },
            display: "flex",
            flexDirection: "column",
          },
        }}
        sx={{
          alignItems: { xs: "flex-end", sm: "center" },
          justifyContent: "flex-end",
        }}
      >
        <Box sx={{ textAlign: "center", position: "relative" }}>
          <IconButton
            disableRipple
            sx={{
              position: "absolute",
              top: "-60px",
              left: "50%",
              transform: "translateX(-50%)",
              backgroundColor: StyleVariables.secondaryColor,
              border: `1px solid ${StyleVariables.brightOrangeV1}`,
              width: { xs: "80px", sm: "120px" },
              height: { xs: "80px", sm: "120px" },
              borderRadius: "50%",
              padding: "12px",
            }}
          >
            <img src={OtpVerification} alt="Email" style={{ width: "100%" }} />
          </IconButton>
        </Box>

        <DialogTitle
          sx={{
            textAlign: "center",
            fontWeight: 700,
            fontSize: { xs: "20px", sm: "28px" },
            marginTop: { sm: "40px" },
            mt: 2,
            color: StyleVariables.textColor,
          }}
        >
          Verify Your Email!
        </DialogTitle>

        <DialogContent sx={{ textAlign: "center" }}>
          <Typography
            sx={{ mb: 1, color: StyleVariables.radioDescriptionColor }}
          >
            We’ll send a one-time password to this email.
          </Typography>
          <Typography
            sx={{
              fontWeight: "bold",
              mb: 3,
              color: StyleVariables.textColor,
            }}
          >
            ({email})
          </Typography>

          <Box display="flex" justifyContent="center" gap={2} flexWrap="nowrap">
            {otp.map((digit, index) => (
              <TextField
                key={index}
                value={digit}
                onChange={(e) => handleOtpChange(index, e.target.value)}
                inputRef={(el) => (otpRefs.current[index] = el)}
                inputProps={{ maxLength: 1 }}
                sx={{
                  "& input": {
                    fontSize: "24px",
                    textAlign: "center",
                    width: "60px",
                    height: { xs: "8px", sm: "40px" },
                    borderRadius: "8px",
                    backgroundColor: StyleVariables.inputBackground,
                    border: `1px solid ${StyleVariables.inputBorder}`,
                  },
                  "& input:focus": {
                    borderColor: StyleVariables.inputFocusBorder,
                    outline: "none",
                  },
                }}
              />
            ))}
          </Box>
        </DialogContent>
        <DialogActions sx={{ flexDirection: "column", p: 3 }}>
          <Button
            fullWidth
            variant="contained"
            onClick={handleVerifyOtp}
            disabled={isVerifying}
            sx={{
              width: "261px",
              height: "40px",
              backgroundColor: `${StyleVariables.brightOrangeV1} !important`,
              textTransform: "none",
              borderRadius: "8px",
              fontSize: "16px",
              mb: 2,
              "&:hover": {
                backgroundColor: `${StyleVariables.primaryColorHover} !important`,
              },
            }}
          >
            Verify
          </Button>
          <Button
            onClick={handleOpenDialog}
            disabled={!canResend}
            sx={{
              textTransform: "none",
              color: `${StyleVariables.brightOrangeV1} !important`,
              fontWeight: 500,
              fontSize: "14px",
              "&:hover": {
                color: `${StyleVariables.primaryColorHover} !important`,
              },
            }}
          >
            {canResend ? "Resend OTP" : `Resend in ${timer}s`}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
export default OtpVerificationPopup;
