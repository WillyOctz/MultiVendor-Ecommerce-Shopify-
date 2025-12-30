import React from "react";
import SuccessPayment from '../../../assets/images/success.gif'

const page = () => {
  return (
    <div className="mt-10 text-lg font-semibold m-auto w-full max-w-sm h-35 flex flex-col justify-center items-center">
      <img src={SuccessPayment.src} className=""/>
      Registration Is Successful!
    </div>
  );
};

export default page;
