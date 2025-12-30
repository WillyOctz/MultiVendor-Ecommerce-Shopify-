import React from 'react';

interface CartIconProps {
  size?: number;
  color?: string;
  className?: string;
  itemCount?: number;
  showBadge?: boolean;
}

const CartIcon: React.FC<CartIconProps> = ({ 
  size = 20, 
  color = 'currentColor', 
  className = '',
  itemCount = 0,
  showBadge = true
}) => {
  return (
    <div className={`relative inline-block ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="8" cy="21" r="1" />
        <circle cx="19" cy="21" r="1" />
        <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
      </svg>
      
      {/* Item Count Badge */}
      {showBadge && itemCount > 0 && (
        <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
          {itemCount > 99 ? '99+' : itemCount}
        </span>
      )}
    </div>
  );
};

export default CartIcon;