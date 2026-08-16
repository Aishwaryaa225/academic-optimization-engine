import React from 'react';
import { Bell, Check, Filter } from 'lucide-react';

const NotificationPanel = ({ 
  notifications, 
  onMarkAsRead, 
  onDelete, 
  onMarkAllAsRead,
  unreadCount,
  filter,
  onFilterChange,
  searchTerm,
  onSearchChange 
}) => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <h1 className="text-3xl font-bold text-gray-900">Notifications</h1>
          {unreadCount > 0 && (
            <span className="bg-red-500 text-white text-sm px-2 py-1 rounded-full">
              {unreadCount} unread
            </span>
          )}
        </div>
        <div className="flex space-x-3">
          <button
            onClick={onMarkAllAsRead}
            className="btn btn-secondary flex items-center space-x-2"
          >
            <Check className="h-4 w-4" />
            <span>Mark All Read</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <input
            type="text"
            placeholder="Search notifications..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="input-field pl-10 w-full"
          />
          <Bell className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
        </div>
        
        <div className="flex items-center space-x-2">
          <Filter className="h-5 w-5 text-gray-400" />
          <select
            value={filter}
            onChange={(e) => onFilterChange(e.target.value)}
            className="input-field"
          >
            <option value="all">All Notifications</option>
            <option value="unread">Unread</option>
            <option value="read">Read</option>
            <option value="warning">Warnings</option>
            <option value="alert">Alerts</option>
            <option value="info">Info</option>
            <option value="success">Success</option>
          </select>
        </div>
      </div>
    </div>
  );
};

export default NotificationPanel;
