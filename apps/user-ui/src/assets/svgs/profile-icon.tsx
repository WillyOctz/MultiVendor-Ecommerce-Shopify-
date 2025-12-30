import * as React from "react";

const ProfileIcon = (props: any) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width={20}
        height={23}
        viewBox="0 0 17 21"
        fill="none"
        {...props}
    >
        <circle
            cx={8.57894}
            cy={5.77803}
            r={4.77803}
            stroke="currentColor"
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
        />
        <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M1.5 19.5C1.5 16.4624 4.46243 14 7.5 14H9.5C12.5376 14 15.5 16.4624 15.5 19.5V20C15.5 20.2761 15.2761 20.5 15 20.5H2C1.72386 20.5 1.5 20.2761 1.5 20V19.5ZM3 19.5C3 17.0147 5.01472 15 7.5 15H9.5C11.9853 15 14 17.0147 14 19.5V19C14 17.6193 12.8807 16.5 11.5 16.5H4C2.61929 16.5 1.5 17.6193 1.5 19V19.5H3Z"
            stroke="currentColor"
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
)

export default ProfileIcon;