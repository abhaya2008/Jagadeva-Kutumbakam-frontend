import { useState } from "react";
import "@src/components/common/Help/Help.scss";
import Button from "@src/components/common/Button/Button.jsx";
import {
  HELP_CONSTANTS,
  ERROR_MESSAGE,
  FILES,
} from "@src/constants/ui-constants";
import { useNavigate } from "react-router-dom";
import InstructionModal from "@src/components/common/InstructionModel/InstructionModel";
import {
  downloadS3File,
  getFileByFileName,
} from "@src/services/CommonServices";
import { toast } from "react-toastify";

const Help = () => {
  const navigate = useNavigate();
  const [showNestedOptions, setShowNestedOptions] = useState(false);
  const [activeItem, setActiveItem] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [instructionType, setInstructionType] = useState("");

  const handleFileDownload = async (fileName) => {
    try {
      const fileBlob = await getFileByFileName(fileName);
      downloadS3File(fileBlob?.response?.filePath);
    } catch (error) {
      toast.error(ERROR_MESSAGE.SOMETHING_WENT_WRONG);
      console.error("File download failed:", error);
    }
  };

  return (
    <div className="help-container">
      <div className="help-section">
        <h2 className="help-title">{HELP_CONSTANTS.TITLE}</h2>
        <ul className="help-list">
          {HELP_CONSTANTS.LIST_ITEMS.map((item, index) => (
            <li
              key={index}
              className={activeItem === item ? "active" : ""}
              onClick={() => {
                setActiveItem(item);

                if (item.includes("Procedure for registration as User")) {
                  setInstructionType("user");
                  setModalOpen(true);
                } else if (
                  item.includes("Procedure for registration as Admin")
                ) {
                  setInstructionType("admin");
                  setModalOpen(true);
                } else if (item.includes("Format to upload files")) {
                  setShowNestedOptions(!showNestedOptions);
                }
              }}
            >
              {item}
            </li>
          ))}
          {showNestedOptions && (
            <ul className="nested-help-list">
              <li onClick={() => handleFileDownload(FILES.SEVA_CERTIFICATE)}>
                {HELP_CONSTANTS.FORMATE_FOR_SEVA_TYPE}
              </li>
              <li
                onClick={() => handleFileDownload(FILES.FINACIAL_CERTIFICATE)}
              >
                {HELP_CONSTANTS.FORMATE_FOR_FINANCIAL_GRADE}
              </li>
            </ul>
          )}
        </ul>
        <div className="action">
          <Button
            width={HELP_CONSTANTS.BUTTON_WIDTH}
            onClick={() => navigate("/about-us")}
          >
            {HELP_CONSTANTS.BUTTON_TEXT}
          </Button>
        </div>
      </div>
      <div className="instruction-model">
        <InstructionModal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          instructionType={instructionType}
        />
      </div>
    </div>
  );
};

export default Help;
