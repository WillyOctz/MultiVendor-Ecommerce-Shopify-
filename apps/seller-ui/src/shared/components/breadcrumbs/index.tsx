import React from 'react';
import { ChevronRight, Home } from 'lucide-react';
import Link from 'next/link';

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadCrumbsProps {
  title: string;
  items?: BreadcrumbItem[];
  homeHref?: string;
}

const BreadCrumbs: React.FC<BreadCrumbsProps> = ({ 
  title,
  items = [],
  homeHref = "/",
}) => {
  const allItems = [...items, { label: title }];

  return (
    <nav className="flex items-center space-x-2 text-sm text-gray-600 mb-6">
      {/* Home Link */}
      <Link 
        href={homeHref}
        className="flex items-center hover:text-blue-600 transition-colors"
      >
        <Home className="w-4 h-4" />
      </Link>

      {/* Breadcrumb Items */}
      {allItems.map((item, index) => (
        <div key={index} className="flex items-center space-x-2">
          <ChevronRight className="w-4 h-4 text-gray-400" />
          {item.href ? (
            <Link 
              href={item.href}
              className="hover:text-blue-600 transition-colors"
            >
              {item.label}
            </Link>
          ) : (
            <span className="text-gray-900 font-medium">{item.label}</span>
          )}
        </div>
      ))}
    </nav>
  );
};

export default BreadCrumbs;