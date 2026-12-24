import React from 'react';

export const UnitStatusBadge = ({ status, className = '' }) => {
  switch (status) {
    case 'AVAILABLE':
      return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200 ${className}`}>
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          Available
        </span>
      );
    case 'RESERVED':
      return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200 ${className}`}>
          <span className="w-2 h-2 rounded-full bg-amber-500"></span>
          Reserved
        </span>
      );
    case 'SOLD':
      return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 border border-rose-200 ${className}`}>
          <span className="w-2 h-2 rounded-full bg-rose-500"></span>
          Sold
        </span>
      );
    default:
      return (
        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-800 ${className}`}>
          {status}
        </span>
      );
  }
};

export const InquiryStatusBadge = ({ status, className = '' }) => {
  switch (status) {
    case 'NEW':
      return <span className={`px-2.5 py-1 rounded-md text-xs font-bold bg-blue-100 text-blue-700 border border-blue-200 ${className}`}>New</span>;
    case 'CONTACTED':
      return <span className={`px-2.5 py-1 rounded-md text-xs font-bold bg-purple-100 text-purple-700 border border-purple-200 ${className}`}>Contacted</span>;
    case 'FOLLOW_UP':
      return <span className={`px-2.5 py-1 rounded-md text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200 ${className}`}>Follow Up</span>;
    case 'INTERESTED':
      return <span className={`px-2.5 py-1 rounded-md text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 ${className}`}>Interested</span>;
    case 'NOT_INTERESTED':
      return <span className={`px-2.5 py-1 rounded-md text-xs font-bold bg-gray-100 text-gray-600 border border-gray-200 ${className}`}>Not Interested</span>;
    case 'CLOSED':
      return <span className={`px-2.5 py-1 rounded-md text-xs font-bold bg-slate-200 text-slate-700 border border-slate-300 ${className}`}>Closed</span>;
    default:
      return <span className={`px-2.5 py-1 rounded-md text-xs font-bold bg-gray-100 text-gray-700 ${className}`}>{status}</span>;
  }
};

export const ProjectStatusBadge = ({ status, className = '' }) => {
  switch (status) {
    case 'UNDER_CONSTRUCTION':
      return <span className={`px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200 ${className}`}>Under Construction</span>;
    case 'READY':
      return <span className={`px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 ${className}`}>Ready for Delivery</span>;
    case 'COMPLETED':
      return <span className={`px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200 ${className}`}>Completed</span>;
    case 'PLANNING':
      return <span className={`px-2.5 py-1 rounded-full text-xs font-medium bg-purple-50 text-purple-700 border border-purple-200 ${className}`}>Planning Phase</span>;
    default:
      return <span className={`px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700 ${className}`}>{status}</span>;
  }
};
