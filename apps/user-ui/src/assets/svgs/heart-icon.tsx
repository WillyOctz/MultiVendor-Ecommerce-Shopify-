import * as React from 'react';

const HeartIcon = (props: any) => (
    <svg 
        width={25}
        height={22}
        viewBox="0 0 20 19"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        {...props}
    >
        <path
            d="M10 17.5C10 17.5 3.5 12.5 2 8.5C0.5 4.5 3.5 1.5 7.5 1.5C9.5 1.5 11.5 2.5 12.5 4C13.5 2.5 15.5 1.5 17.5 1.5C21.5 1.5 24.5 4.5 23 8.5C21.5 12.5 15 17.5 15 17.5H10Z"
            fillRule='evenodd'
            clipRule='evenodd'
            fill='currentColor'
        />
        <path
            fillRule='evenodd'
            clipRule='evenodd'
            d='M10 18C10 18 16.5 13.5 18 9.5C19.5 5.5 16.5 2.5 12.5 2.5C10.5 2.5 8.5 3.5 7.5 5C6.5 3.5 4.5 2.5 2.5 2.5C-1.5 2.5 -4.5 5.5 -3 9.5C-1.5 13.5 4 18 4 18H10Z'
            fill='currentColor'
        />
        <path
            fillRule='evenodd'
            clipRule='evenodd'
            d="M15 8.5C15 8.5 18.5 6 19.5 3C20.5 0 17.5 -2 14.5 -2C12.5 -2 10.5 -1 9 -0.5C7.5 -1 5.5 -2 3.5 -2C0.5 -2 -2.5 0 0.5 3C3.5 6 7 8.5 7 8.5H15Z"
            fill='currentColor'
        />
    </svg>
)

export default HeartIcon;