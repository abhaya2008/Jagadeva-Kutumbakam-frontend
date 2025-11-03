import '@src/components/common/uploadprofilepic/UploadProfilePic.scss';
import CloseIcon from '@src/assets/svgs/CloseIcon.svg?react';
import UploadFileIcon from '@src/assets/svgs/UploadFileIcon.svg?react';
import Button from '@src/components/common/Button/Button.jsx';
import { useState, useEffect, useRef } from 'react';
import Tooltip from '@mui/material/Tooltip';
import { truncateText } from "@src/utils/CommonUtils.jsx";

const UploadProfilePic = ({ handleClose }) => {
    const [fileName, setFileName] = useState('');
    const [fileError, setFileError] = useState('');
    const [fileProgress, setFileProgress] = useState(0);
    const [fileSize, setFileSize] = useState(0);
    const [uploading, setUploading] = useState(false);

    const uploadProfilePicRef = useRef(null);

    useEffect(() => {
        function handleClickOutside(event) {
            if (uploadProfilePicRef.current && !uploadProfilePicRef.current.contains(event.target)) {
                handleClose();
            }
        }

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [handleClose]);

    const handleFileChange = (event) => {
        const file = event.target.files[0];
        validateAndUploadFile(file);
    };

    const validateAndUploadFile = (file) => {
        if (file) {
            const validTypes = ['image/jpeg', 'image/png'];
            const maxSize = 1 * 1024 * 1024;

            if (!validTypes.includes(file.type)) {
                setFileError('Please upload a .jpeg or .png file type.');
                setFileName('');
                setFileProgress(0);
                return;
            }

            if (file.size > maxSize) {
                setFileError('File size should be less than 1MB.');
                setFileName('');
                setFileProgress(0);
                return;
            }

            setFileName(file.name);
            setFileSize(file.size);
            setFileError('');
            setFileProgress(0);
            setUploading(true);
            simulateUpload(file);
        }
    };

    const simulateUpload = (file) => {
        let uploaded = 0;
        const reader = new FileReader();
        reader.onloadend = () => {
            localStorage.setItem('userProfilePic', reader.result);
        };
        reader.readAsDataURL(file);

        const interval = setInterval(() => {
            uploaded += file.size * 0.1;
            if (uploaded < file.size) {
                setFileProgress(Math.round((uploaded / file.size) * 100));
            } else {
                setFileProgress(100);
                setUploading(false);
                clearInterval(interval);
            }
        }, 200);
    };

    const cancelUpload = () => {
        setFileName('');
        setFileError('');
        setFileProgress(0);
        setUploading(false);
        setFileSize(0);
        document.getElementById('file-upload').value = '';
    };

    const handleDragOver = (event) => {
        event.preventDefault();
        event.stopPropagation();
    };

    const handleDrop = (event) => {
        event.preventDefault();
        event.stopPropagation();
        const file = event.dataTransfer.files[0];
        validateAndUploadFile(file);
    };

    const handleDoneclick = () => {
        const userProfilePic = localStorage.getItem('userProfilePic');
        handleClose(userProfilePic);
    };

    return (
        <div className="upload-profile-pic-wrapper">
            <div className="upload-pic-box" ref={uploadProfilePicRef}>
                <div className="top-section">
                    <div className="col-1">
                        <div className="upload-icon-box">
                            <UploadFileIcon />
                        </div>
                    </div>

                    <div className="col-2">
                        <h3 className="col-2-head">Upload your profile pic</h3>
                        <p className="col-2-para">Select and upload your professional pic</p>
                    </div>

                    <div className="col-3" onClick={handleClose}>
                        <CloseIcon />
                    </div>
                </div>

                <div
                    className="mid-section"
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                >
                    <div className="drag-drop-area">
                        <div className="mid-r1">
                            <UploadFileIcon className="upload-icon" />
                        </div>

                        <div className="mid-r2">
                            <h3 className="mid-head">Choose a file or drag & drop it here</h3>
                            <p className="mid-para">.jpeg formats, up to 1MB</p>
                        </div>

                        <div className="mid-r3">
                            <label htmlFor="file-upload" className="file-upload-label">
                                Browse File
                                <input
                                    type="file"
                                    id="file-upload"
                                    className="file-upload-input"
                                    onChange={handleFileChange}
                                />
                            </label>
                        </div>
                    </div>
                </div>

                {(uploading || fileProgress === 100 || fileError) && (
                    <div className="bottom-section">
                        <div className="bottom-nested-one">
                            <div className="bottom-c2">
                                <Tooltip title={fileName}>
                                    <p className="file-name">
                                        {truncateText(fileName, 15)}
                                    </p>
                                </Tooltip>
                                {fileError && <p className="error-message">{fileError}</p>}

                                <div className="c2-second">
                                    <p className="upload-percent">
                                        {uploading
                                            ? `${(fileProgress * fileSize / 100 / 1024).toFixed(0)} KB of ${(fileSize / 1024).toFixed(0)} KB`
                                            : fileProgress === 100
                                                ? `Size ${(fileSize / 1024).toFixed(0)} KB`
                                                : `${(fileSize / 1024).toFixed(0)} KB`}
                                    </p>
                                </div>
                            </div>

                            <div className="bottom-c3">
                                <CloseIcon onClick={cancelUpload} />
                            </div>
                        </div>
                    </div>
                )}

                <div className='button-section'>
                    <Button onClick={handleDoneclick} disabled={uploading || fileProgress < 100} >Done</Button>
                </div>
            </div>
        </div>
    );
};

export default UploadProfilePic;