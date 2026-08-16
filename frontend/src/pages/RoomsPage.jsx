import { useState, useEffect } from 'react';
import api from '../services/api';
import { Plus, Edit, Trash2, Search, MapPin, Users, DoorOpen, ArrowLeft, Loader } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const emptyForm = {
    name: '',
    building: '',
    capacity: '',
    type: 'classroom',
    equipment: ''
};

const roomTypes = ['classroom', 'lab', 'auditorium', 'conference'];

const RoomsPage = () => {
    const navigate = useNavigate();
    const { canAllocateRooms } = useAuth();

    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');
    const [filterText, setFilterText] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [selectedRoom, setSelectedRoom] = useState(null);
    const [formData, setFormData] = useState(emptyForm);
    const [editFormData, setEditFormData] = useState(emptyForm);

    const fetchRooms = async () => {
        try {
            setLoading(true);
            setError('');
            const res = await api.get('/api/rooms');
            setRooms(res.data.data || []);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load rooms');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchRooms(); }, []);

    const showSuccess = (msg) => {
        setSuccessMsg(msg);
        setTimeout(() => setSuccessMsg(''), 3000);
    };

    const parseEquipment = (eq) => {
        if (!eq) return [];
        if (Array.isArray(eq)) return eq;
        try { return JSON.parse(eq); } catch { return []; }
    };

    const handleAddRoom = async () => {
        if (!formData.name || !formData.building) {
            setError('Room name and building are required.');
            return;
        }
        try {
            setSaving(true);
            setError('');
            const equipment = formData.equipment
                ? formData.equipment.split(',').map(e => e.trim()).filter(Boolean)
                : [];
            await api.post('/api/rooms', {
                name: formData.name,
                building: formData.building,
                capacity: formData.capacity ? parseInt(formData.capacity) : 0,
                type: formData.type || 'classroom',
                equipment
            });
            setShowAddModal(false);
            setFormData(emptyForm);
            showSuccess('Room added successfully!');
            await fetchRooms();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to add room');
        } finally {
            setSaving(false);
        }
    };

    const openEditModal = (room) => {
        setSelectedRoom(room);
        const eq = parseEquipment(room.equipment);
        setEditFormData({
            name: room.name || '',
            building: room.building || '',
            capacity: room.capacity || '',
            type: room.type || 'classroom',
            equipment: eq.join(', ')
        });
        setShowEditModal(true);
    };

    const handleEditRoom = async () => {
        if (!editFormData.name || !editFormData.building) {
            setError('Room name and building are required.');
            return;
        }
        try {
            setSaving(true);
            setError('');
            const equipment = editFormData.equipment
                ? editFormData.equipment.split(',').map(e => e.trim()).filter(Boolean)
                : [];
            await api.put(`/api/rooms/${selectedRoom.id}`, {
                name: editFormData.name,
                building: editFormData.building,
                capacity: editFormData.capacity ? parseInt(editFormData.capacity) : 0,
                type: editFormData.type,
                equipment: JSON.stringify(equipment)
            });
            setShowEditModal(false);
            setSelectedRoom(null);
            showSuccess('Room updated successfully!');
            await fetchRooms();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update room');
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteRoom = async (id) => {
        if (!window.confirm('Are you sure you want to delete this room?')) return;
        try {
            setError('');
            await api.delete(`/api/rooms/${id}`);
            showSuccess('Room deleted.');
            await fetchRooms();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to delete room');
        }
    };

    const filteredRooms = rooms.filter(room =>
        room.name?.toLowerCase().includes(filterText.toLowerCase()) ||
        room.building?.toLowerCase().includes(filterText.toLowerCase())
    );

    const roomStats = {
        total: rooms.length,
        totalCapacity: rooms.reduce((acc, r) => acc + (r.capacity || 0), 0),
        types: [...new Set(rooms.map(r => r.type).filter(Boolean))].length
    };

    const ModalForm = ({ data, setData, onSubmit, onCancel, title, subtitle, isSaving, formError, isEdit }) => (
        <div className="modal-overlay">
            <div className="modal-content max-h-[90vh] overflow-y-auto">
                <div className="card-header">
                    <h3 className="text-xl font-semibold text-white">{title}</h3>
                    <p className="text-white/80 mt-1">{subtitle}</p>
                </div>
                <div className="p-6 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="form-label">Room Name <span className="text-red-500">*</span></label>
                            <input type="text" className="form-input" placeholder="Room A201"
                                value={data.name} onChange={e => setData({ ...data, name: e.target.value })} />
                        </div>
                        <div>
                            <label className="form-label">Building <span className="text-red-500">*</span></label>
                            <input type="text" className="form-input" placeholder="Building A"
                                value={data.building} onChange={e => setData({ ...data, building: e.target.value })} />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="form-label">Capacity</label>
                            <input type="number" className="form-input" placeholder="50"
                                value={data.capacity} onChange={e => setData({ ...data, capacity: e.target.value })} />
                        </div>
                        <div>
                            <label className="form-label">Room Type</label>
                            <select className="form-input" value={data.type}
                                onChange={e => setData({ ...data, type: e.target.value })}>
                                {roomTypes.map(t => (
                                    <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div>
                        <label className="form-label">Equipment <span className="text-gray-400 font-normal">(comma-separated)</span></label>
                        <input type="text" className="form-input" placeholder="Projector, Whiteboard, Computer"
                            value={data.equipment} onChange={e => setData({ ...data, equipment: e.target.value })} />
                    </div>
                    {formError && <p className="text-red-500 text-sm">{formError}</p>}
                    <div className="flex space-x-3 pt-2">
                        <button onClick={onCancel} className="btn btn-secondary flex-1">Cancel</button>
                        <button onClick={onSubmit} disabled={isSaving}
                            className="btn btn-primary flex-1 flex items-center justify-center gap-2">
                            {isSaving ? <Loader className="w-4 h-4 animate-spin" /> : isEdit ? <Edit className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                            {isSaving ? 'Saving...' : isEdit ? 'Update Room' : 'Add Room'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );

    return (
        <div className="space-y-6 animate-fade-in h-full overflow-y-auto">
            {successMsg && (
                <div className="fixed top-4 right-4 z-50 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg">{successMsg}</div>
            )}
            {error && !showAddModal && !showEditModal && (
                <div className="fixed top-4 right-4 z-50 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2">
                    {error}<button onClick={() => setError('')} className="ml-2 font-bold">×</button>
                </div>
            )}

            <div className="card sticky top-0 z-10">
                <div className="card-header">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                            <button onClick={() => navigate('/')} className="p-2 text-white/80 hover:text-white transition-colors">
                                <ArrowLeft className="w-5 h-5" />
                            </button>
                            <div>
                                <h2 className="text-2xl font-bold text-white flex items-center">
                                    <DoorOpen className="w-6 h-6 mr-2" />Room Allocation
                                </h2>
                                <p className="text-white/80">Manage classroom and facility scheduling</p>
                            </div>
                        </div>
                        {canAllocateRooms() && (
                            <button onClick={() => { setFormData(emptyForm); setShowAddModal(true); }}
                                className="btn btn-accent flex items-center space-x-2">
                                <Plus className="w-4 h-4" /><span>Add Room</span>
                            </button>
                        )}
                    </div>
                </div>
                <div className="p-6 grid grid-cols-2 md:grid-cols-3 gap-4">
                    <div className="text-center">
                        <div className="text-3xl font-bold text-[#800020]">{roomStats.total}</div>
                        <div className="text-sm text-gray-600">Total Rooms</div>
                    </div>
                    <div className="text-center">
                        <div className="text-3xl font-bold text-green-600">{roomStats.totalCapacity}</div>
                        <div className="text-sm text-gray-600">Total Capacity</div>
                    </div>
                    <div className="text-center">
                        <div className="text-3xl font-bold text-blue-600">{roomStats.types}</div>
                        <div className="text-sm text-gray-600">Room Types</div>
                    </div>
                </div>
            </div>

            <div className="px-6">
                <div className="flex items-center justify-between gap-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input type="text" placeholder="Search rooms..." value={filterText}
                            onChange={e => setFilterText(e.target.value)} className="form-input pl-10 w-64" />
                    </div>
                    <div className="text-sm text-gray-500">{filteredRooms.length} rooms found</div>
                </div>
            </div>

            {loading && (
                <div className="flex items-center justify-center py-20">
                    <Loader className="w-8 h-8 animate-spin text-[#800020]" />
                    <span className="ml-3 text-gray-600">Loading rooms...</span>
                </div>
            )}

            {!loading && filteredRooms.length === 0 && (
                <div className="text-center py-20 text-gray-500">
                    <DoorOpen className="w-12 h-12 mx-auto mb-4 opacity-30" />
                    <p className="text-lg font-medium">No rooms found</p>
                    {canAllocateRooms() && <p className="text-sm mt-1">Click "Add Room" to add the first one.</p>}
                </div>
            )}

            {!loading && filteredRooms.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredRooms.map(room => {
                        const equipment = parseEquipment(room.equipment);
                        return (
                            <div key={room.id} className="card hover:shadow-xl transition-all duration-300">
                                <div className="card-header">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h3 className="text-lg font-semibold text-white">{room.name}</h3>
                                            <p className="text-sm text-white/80">{room.building}</p>
                                        </div>
                                        {canAllocateRooms() && (
                                            <div className="flex space-x-2">
                                                <button onClick={() => openEditModal(room)} className="p-2 text-white/80 hover:text-white transition-colors">
                                                    <Edit className="w-4 h-4" />
                                                </button>
                                                <button onClick={() => handleDeleteRoom(room.id)} className="p-2 text-white/80 hover:text-red-300 transition-colors">
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div className="p-6 space-y-4">
                                    <div className="space-y-2">
                                        <div className="flex items-center text-sm">
                                            <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                                            <span className="text-gray-600">{room.building}</span>
                                        </div>
                                        <div className="flex items-center text-sm">
                                            <Users className="w-4 h-4 mr-2 text-gray-400" />
                                            <span className="text-gray-600">Capacity: {room.capacity || '—'}</span>
                                        </div>
                                    </div>
                                    {equipment.length > 0 && (
                                        <div>
                                            <p className="text-sm font-medium text-gray-700 mb-2">Equipment:</p>
                                            <div className="flex flex-wrap gap-2">
                                                {equipment.map((item, i) => (
                                                    <span key={i} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">{item}</span>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                    <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                                        <span className="text-sm text-gray-500 capitalize">{room.type || 'classroom'}</span>
                                        <span className="badge badge-success">available</span>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {showAddModal && (
                <ModalForm data={formData} setData={setFormData}
                    onSubmit={handleAddRoom} onCancel={() => { setShowAddModal(false); setError(''); }}
                    title="Add New Room" subtitle="Enter room details"
                    isSaving={saving} formError={error} isEdit={false} />
            )}
            {showEditModal && selectedRoom && (
                <ModalForm data={editFormData} setData={setEditFormData}
                    onSubmit={handleEditRoom} onCancel={() => { setShowEditModal(false); setSelectedRoom(null); setError(''); }}
                    title="Edit Room" subtitle="Update room information"
                    isSaving={saving} formError={error} isEdit={true} />
            )}
        </div>
    );
};

export default RoomsPage;
