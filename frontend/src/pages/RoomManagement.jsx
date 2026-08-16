import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Search, MapPin, Users, Clock, DoorOpen, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const RoomManagement = () => {
  const navigate = useNavigate();
  const { user, canAllocateRooms } = useAuth();

  // State for rooms data
  const [rooms, setRooms] = useState([
    {
      id: 1,
      name: 'Room A201',
      building: 'Building A',
      capacity: 50,
      floor: 2,
      equipment: ['Projector', 'Whiteboard', 'Computer'],
      status: 'Available',
      currentOccupancy: 0,
      schedule: []
    },
    {
      id: 2,
      name: 'Lab B101',
      building: 'Building B',
      capacity: 30,
      floor: 1,
      equipment: ['Computers', 'Projector', 'Smart Board'],
      status: 'Occupied',
      currentOccupancy: 25,
      schedule: ['CS101 - 9:00-10:30', 'CS201 - 11:00-12:30']
    },
    {
      id: 3,
      name: 'Room C102',
      building: 'Engineering Building',
      floor: 1,
      capacity: 40,
      equipment: ['Projector', 'Computer Lab', 'Audio System'],
      status: 'Available',
      currentOccupancy: 0,
      schedule: ['MATH201 - 14:00-15:30']
    },
    {
      id: 4,
      name: 'Auditorium D201',
      building: 'Main Building',
      floor: 0,
      capacity: 200,
      equipment: ['Large Screen', 'Sound System', 'Stage', 'Projector'],
      status: 'Available',
      currentOccupancy: 0,
      schedule: []
    },
    {
      id: 5,
      name: 'Conference Room E301',
      building: 'Admin Building',
      floor: 3,
      capacity: 20,
      equipment: ['Video Conference', 'Smart Board', 'Conference Phone'],
      status: 'Maintenance',
      currentOccupancy: 0,
      schedule: []
    }
  ]);

  // State for UI controls
  const [showModal, setShowModal] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    building: '',
    capacity: '',
    type: '',
    equipment: []
  });

  // Search and filter state with completely different variable names
  const [filterText, setFilterText] = useState('');
  const [buildingFilter, setBuildingFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAllocationModal, setShowAllocationModal] = useState(false);
  const [selectedEquipment, setSelectedEquipment] = useState([]);
  const [customBuilding, setCustomBuilding] = useState('');

  // Update formData when editingRoom changes
  useEffect(() => {
    if (editingRoom) {
      setFormData({
        name: editingRoom.name || '',
        building: editingRoom.building || '',
        capacity: editingRoom.capacity?.toString() || '',
        type: editingRoom.type || '',
        equipment: editingRoom.equipment || []
      });
      setSelectedEquipment(editingRoom.equipment || []);
    }
  }, [editingRoom]);

  // Static data
  const buildings = ['Building A', 'Building B', 'Engineering Building', 'Main Building', 'Admin Building'];
  const roomTypes = ['classroom', 'lab', 'auditorium', 'conference'];
  const equipmentOptions = ['Projector', 'Whiteboard', 'Computer', 'Smart Board', 'Audio System', 'Large Screen', 'Sound System', 'Stage', 'Video Conference', 'Conference Phone'];

  // Filter rooms based on search and filters
  const filteredRooms = rooms.filter(room => {
    const matchesSearch = room.name.toLowerCase().includes(filterText.toLowerCase()) ||
      room.building.toLowerCase().includes(filterText.toLowerCase());
    const matchesBuilding = buildingFilter === 'all' ||
      (buildingFilter === 'custom' && customBuilding && room.building.toLowerCase().includes(customBuilding.toLowerCase())) ||
      room.building === buildingFilter;
    const matchesStatus = statusFilter === 'all' || room.status === statusFilter;
    return matchesSearch && matchesBuilding && matchesStatus;
  });

  // Helper functions
  const getOccupancyPercentage = (current, max) => {
    return max > 0 ? Math.round((current / max) * 100) : 0;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'available': return 'text-green-600 bg-green-100';
      case 'occupied': return 'text-red-600 bg-red-100';
      case 'maintenance': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const roomStats = {
    total: rooms.length,
    available: rooms.filter(r => r.status === 'Available').length,
    occupied: rooms.filter(r => r.status === 'Occupied').length,
    maintenance: rooms.filter(r => r.status === 'Maintenance').length,
    totalCapacity: rooms.reduce((acc, r) => acc + r.capacity, 0),
    avgOccupancy: Math.round(rooms.reduce((acc, r) => acc + getOccupancyPercentage(r.currentOccupancy, r.capacity), 0) / rooms.length)
  };

  return (
    <div className="space-y-6 animate-fade-in h-full overflow-y-auto">
      {/* Header */}
      <div className="card sticky top-0 z-10">
        <div className="card-header">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/')}
                className="p-2 text-white/80 hover:text-white transition-colors"
                title="Back to Dashboard"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h2 className="text-2xl font-bold text-white flex items-center">
                  <DoorOpen className="w-6 h-6 mr-2" />
                  Room Allocation
                </h2>
                <p className="text-white/80">Manage classroom and facility scheduling</p>
              </div>
            </div>
            {canAllocateRooms() ? (
              <button
                onClick={() => setShowAddModal(true)}
                className="btn btn-accent flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Add Room</span>
              </button>
            ) : (
              <div className="text-gray-400 text-sm">
                Room management not available
              </div>
            )}
          </div>
        </div>

        {/* Stats Overview */}
        <div className="p-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-3xl font-bold text-[#800020]">{roomStats.total}</div>
            <div className="text-sm text-gray-600">Total Rooms</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600">{roomStats.available}</div>
            <div className="text-sm text-gray-600">Available</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-red-600">{roomStats.occupied}</div>
            <div className="text-sm text-gray-600">Occupied</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-yellow-600">{roomStats.maintenance}</div>
            <div className="text-sm text-gray-600">Maintenance</div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="p-6 border-t border-gray-200">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search rooms..."
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                className="form-input pl-10 w-64"
              />
            </div>

            <select
              value={buildingFilter}
              onChange={(e) => setBuildingFilter(e.target.value)}
              className="form-input w-48"
            >
              <option value="all">All Buildings</option>
              <option value="custom">Custom Building</option>
            </select>

            {buildingFilter === 'custom' && (
              <input
                type="text"
                placeholder="Enter building name"
                value={customBuilding}
                onChange={(e) => setCustomBuilding(e.target.value)}
                className="form-input w-48 mt-2"
              />
            )}

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="form-input w-48"
            >
              <option value="all">All Status</option>
              <option value="available">Available</option>
              <option value="occupied">Occupied</option>
              <option value="maintenance">Maintenance</option>
            </select>
          </div>

          <div className="text-sm text-gray-500">
            {filteredRooms.length} rooms found
          </div>
        </div>
      </div>

      {/* Rooms Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredRooms.map((room) => (
          <div key={room.id} className="card hover:shadow-xl transition-all duration-300">
            <div className="card-header">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-white">{room.name}</h3>
                  <p className="text-sm text-white/80">{room.building}</p>
                </div>
                <button
                  onClick={() => {
                    if (window.confirm('Are you sure you want to delete this room?')) {
                      setRooms(prev => prev.filter(r => r.id !== room.id));
                    }
                  }}
                  className="p-2 text-white/80 hover:text-red-300 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-4">
              {/* Room Info */}
              <div className="space-y-2">
                <div className="flex items-center text-sm">
                  <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                  <div>
                    <div className="font-medium text-gray-900">Capacity: {room.capacity}</div>
                    <div className="text-gray-500">Type: {room.type || 'Classroom'}</div>
                  </div>
                </div>
                <div className="flex items-center text-sm">
                  <Users className="w-4 h-4 mr-2 text-gray-400" />
                  <div>
                    <div className="font-medium text-gray-900">Occupancy: {room.currentOccupancy}/{room.capacity}</div>
                    <div className="text-gray-500">Status: {room.status}</div>
                  </div>
                </div>
              </div>

              {/* Equipment */}
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Equipment:</p>
                <div className="flex flex-wrap gap-2">
                  {room.equipment.map((item, index) => (
                    <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              {/* Status */}
              <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                <span className="text-sm font-medium text-gray-700">Status:</span>
                <span className={`badge ${getStatusColor(room.status)}`}>
                  {room.status}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RoomManagement;
