import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const RoomTemp = () => {
  const navigate = useNavigate();

  return (
    <div className="space-y-6 animate-fade-in h-full overflow-y-auto">
      <div className="card sticky top-0 z-10">
        <div className="card-header">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate('/')}
              className="p-2 text-white/80 hover:text-white transition-colors"
              title="Back to Dashboard"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h2 className="text-2xl font-bold text-white">Room Allocation</h2>
              <p className="text-white/80">Manage classroom and facility scheduling</p>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Room Management</h3>
          <p className="text-gray-300">Room management functionality is temporarily under maintenance.</p>
          <p className="text-gray-300">Please check back later for full room allocation features.</p>
        </div>
      </div>
    </div>
  );
};

export default RoomTemp;
