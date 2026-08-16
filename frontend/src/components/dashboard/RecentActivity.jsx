import React from 'react';
import { Bell, Users, Calendar, MapPin } from 'lucide-react';

const RecentActivity = () => {
  const activities = [
    {
      id: 1,
      type: 'registration',
      message: 'New student registration - John Doe',
      time: '2 min ago',
      icon: Users,
      color: 'bg-blue-500'
    },
    {
      id: 2,
      type: 'attendance',
      message: 'Attendance marked for CS101',
      time: '15 min ago',
      icon: Calendar,
      color: 'bg-green-500'
    },
    {
      id: 3,
      type: 'room',
      message: 'Room A201 allocated for Math201',
      time: '1 hour ago',
      icon: MapPin,
      color: 'bg-yellow-500'
    },
    {
      id: 4,
      type: 'notification',
      message: 'System maintenance scheduled',
      time: '2 hours ago',
      icon: Bell,
      color: 'bg-purple-500'
    }
  ];

  return (
    <div className="card">
      <h2 className="text-xl font-semibold mb-4">Recent Activities</h2>
      <div className="space-y-3">
        {activities.map((activity) => (
          <div key={activity.id} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
            <div className={`w-2 h-2 ${activity.color} rounded-full`}></div>
            <activity.icon className="h-4 w-4 text-gray-400" />
            <span className="text-sm text-gray-700 flex-1">{activity.message}</span>
            <span className="text-xs text-gray-500">{activity.time}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecentActivity;
