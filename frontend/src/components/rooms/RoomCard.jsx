import React from 'react';
import { MapPin, Edit, Trash2, Users, Clock, Monitor } from 'lucide-react';

const RoomCard = ({ 
  room, 
  onEdit, 
  onDelete, 
  onBook,
  showActions = true 
}) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'Available':
        return 'bg-green-100 text-green-800';
      case 'Occupied':
        return 'bg-red-100 text-red-800';
      case 'Maintenance':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getOccupancyColor = (current, capacity) => {
    const percentage = (current / capacity) * 100;
    if (percentage === 0) return 'text-green-600';
    if (percentage < 80) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="card hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-purple-100 rounded-lg">
            <MapPin className="h-6 w-6 text-purple-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              {room.name}
            </h3>
            <p className="text-sm text-gray-500">{room.building}</p>
          </div>
        </div>
        <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(room.status)}`}>
          {room.status}
        </span>
      </div>
      
      <div className="mt-4 space-y-2">
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">Floor:</span>
            <span className="font-medium">{room.floor}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Capacity:</span>
            <span className="font-medium">{room.capacity} people</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Current:</span>
            <span className={`font-medium ${getOccupancyColor(room.currentOccupancy || 0, room.capacity)}`}>
              {room.currentOccupancy || 0}/{room.capacity}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Type:</span>
            <span className="font-medium">{room.type || 'Classroom'}</span>
          </div>
        </div>
        
        {room.equipment && (
          <div className="text-sm">
            <span className="text-gray-500">Equipment:</span>
            <div className="flex flex-wrap gap-1 mt-1">
              {Array.isArray(room.equipment) ? 
                room.equipment.map((item, index) => (
                  <span key={index} className="px-2 py-1 bg-gray-100 text-xs rounded">
                    {item}
                  </span>
                )) : 
                <span className="font-medium text-xs">{room.equipment}</span>
              }
            </div>
          </div>
        )}
        
        {room.schedule && room.schedule.length > 0 && (
          <div className="text-sm">
            <span className="text-gray-500">Today's Schedule:</span>
            <div className="mt-1 space-y-1">
              {room.schedule.map((item, index) => (
                <div key={index} className="flex items-center text-xs">
                  <Clock className="h-3 w-3 mr-1 text-gray-400" />
                  <span className="font-medium">{item}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {showActions && (
        <div className="mt-4 flex space-x-2">
          <button
            onClick={() => onEdit(room)}
            className="flex-1 btn btn-secondary text-sm"
          >
            <Edit className="h-4 w-4" />
          </button>
          {onBook && (
            <button
              onClick={() => onBook(room)}
              className="flex-1 bg-blue-100 text-blue-700 px-3 py-2 rounded-md hover:bg-blue-200 text-sm"
            >
              <Users className="h-4 w-4" />
            </button>
          )}
          <button
            onClick={() => onDelete(room.id)}
            className="flex-1 bg-red-100 text-red-700 px-3 py-2 rounded-md hover:bg-red-200 text-sm"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
};

export default RoomCard;
