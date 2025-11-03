import React from 'react'
import Button from "@src/components/common/Button/Button";
import '@src/pages/ErrorFallback/ErrorFallback.scss'
import { useNavigate } from 'react-router-dom';
import {ERROR_FALLBACK_CONSTANT} from "@src/constants/ui-constants"
import ERRORFALLBACK_IMAGE from "@src/assets/jpg/errorfallback_image.jpg"

const ErrorFallback = () => {
    const navigate = useNavigate();

    const handleGoBack = ()=>{
      navigate(-1)
    }
  return (
    <div className='fallback-container'>
        <img src={ERRORFALLBACK_IMAGE} alt="" />
        <h2 className='first-heading'>{ERROR_FALLBACK_CONSTANT.FIRST_HEADING}</h2>
        <h5 className='second-heading'>{ERROR_FALLBACK_CONSTANT.SECOND_HEADING}</h5>
        <Button variant="primary" onClick={handleGoBack}>{ERROR_FALLBACK_CONSTANT.BUTTONS.GO_BACK}</Button>
    </div>
  )
}
export default ErrorFallback
