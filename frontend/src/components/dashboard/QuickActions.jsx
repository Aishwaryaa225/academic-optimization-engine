import React from 'react';
import { CheckSquare, BookOpen, MapPin, Bell } from 'lucide-react';

const QuickActions = () => {
  const actions = [
    {
      id: 1,
      title: 'Mark Attendance',
      description: 'Record student attendance',
      icon: CheckSquare,
      color: 'bg-blue-50 text-blue-700 hover:bg-blue-100',
      path: '/attendance'
    },
    {
      id: 2,
      title: 'Add Course',
      description: 'Create new course',
      icon: BookOpen,
      color: 'bg-green-50 text-green-700 hover:bg-green-100',
      path: '/courses'
    },
    {
      id: 3,
      title: 'Allocate Room',
      description: 'Assign classroom',
      icon: MapPin,
      color: 'bg-purple-50 text-purple-700 hover:bg-purple-100',
      path: '/rooms'
    },
    {
      id: 4,
      title: 'Send Notification',
      description: 'Broadcast message',
      icon: Bell,
      color: 'bg-yellow-50 text-yellow-700 hover:bg-yellow-100',
      path: '/notifications'
    }
  ];

  return (
    <div className="card">
      <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
      <div className="grid grid-cols-2 gap-4">
        {actions.map((action) => (
          <button
            key={action.id}
            className={`p-4 rounded-lg transition-colors ${action.color}`}
            onClick={() => window.location.href = action.path}
          >
            <action.icon className="h-6 w-6 mb-2 mx-auto" />
            <h3 className="font-medium text-sm">{action.title}</h3>
            <p className="text-xs opacity-75 mt-1">{action.description}</p>
          </button>
        ))}
      </div>
    </div>
  );
};

export default QuickActions;
