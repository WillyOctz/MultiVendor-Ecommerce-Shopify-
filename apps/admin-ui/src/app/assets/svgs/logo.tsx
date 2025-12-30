import React from 'react';

interface LogoProps {
  className?: string;
  isAdmin?: boolean;
}

const Logo: React.FC<LogoProps> = ({ className = '', isAdmin = false }) => {
  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      <div className="relative">
        {/* Main logo */}
        <div className={`w-10 h-10 rounded-lg ${
          isAdmin 
            ? 'bg-gradient-to-br from-purple-600 to-blue-600' 
            : 'bg-gradient-to-br from-blue-500 to-teal-400'
        } flex items-center justify-center text-white font-bold text-lg`}>
          {isAdmin ? 'A' : 'S'}
        </div>
        
        {/* Admin indicator */}
        {isAdmin && (
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white"></div>
        )}
      </div>
      
      {/* Text */}
      <span className={`font-bold text-xl ${
        isAdmin ? 'text-purple-700' : 'text-blue-700'
      }`}>
        {isAdmin ? 'Admin' : 'Shop'}
      </span>
    </div>
  );
};

export default Logo;