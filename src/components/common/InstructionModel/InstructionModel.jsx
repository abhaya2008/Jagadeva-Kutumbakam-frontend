import "@src/components/common/InstructionModel/InstructionModel.scss";
import {
  INSTRUCTION_CONSTANT,
  AUTH_CONSTANT,
} from "@src/constants/ui-constants";
import PropTypes from "prop-types";

const InstructionModal = ({ isOpen, onClose, instructionType }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="instruction-modal-content">
        <h2>
          {instructionType === INSTRUCTION_CONSTANT.USER
            ? INSTRUCTION_CONSTANT.USER_INSTRUCTION_HEADING
            : INSTRUCTION_CONSTANT.ADMIN_INSTRUCTION_HEADING}
        </h2>

        <ul className="instruction-list">
          {(instructionType === INSTRUCTION_CONSTANT.USER
            ? INSTRUCTION_CONSTANT.userInstructions
            : INSTRUCTION_CONSTANT.adminInstructions
          ).map((instruction, index) => (
            <li key={index}>
              {INSTRUCTION_CONSTANT.CHECK_ICON} {instruction}
            </li>
          ))}
        </ul>

        <button className="close-btn" onClick={onClose}>
          {INSTRUCTION_CONSTANT.CLOSE}
        </button>
      </div>
    </div>
  );
};

InstructionModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  instructionType: PropTypes.oneOf([
    AUTH_CONSTANT.USER_ROLE,
    AUTH_CONSTANT.ADMIN_ROLE,
  ]).isRequired,
};
export default InstructionModal;
