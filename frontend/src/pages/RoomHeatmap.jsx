import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { ArrowLeft, Loader, RefreshCw, DoorOpen, BarChart2, Info } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

// Returns a Tailwind bg colour based on utilisation %
const heatColor = (pct) => {
    if (pct === 0) return 'bg-gray-200 text-gray-600';
    if (pct <= 20) return 'bg-green-200 text-green-800';
    if (pct <= 40) return 'bg-green-400 text-green-950';
    if (pct <= 60) return 'bg-yellow-400 text-yellow-950';
    if (pct <= 80) return 'bg-orange-500 text-white';
    return 'bg-red-600 text-white';
};

// Cell colour for a single occupied/free slot
const cellColor = (occupied) =>
    occupied
        ? 'bg-[#800020] text-white font-bold shadow-sm'
        : 'bg-white text-gray-500 border-2 border-gray-200 font-medium';

const RoomHeatmap = () => {
    const navigate = useNavigate();

    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [view, setView] = useState('heatmap');   // 'heatmap' | 'grid' | 'summary'
    const [tooltip, setTooltip] = useState(null);        // { x, y, content }
    const [selectedRoom, setSelectedRoom] = useState(null);

    const fetchData = async () => {
        try {
            setLoading(true);
            setError('');
            const res = await api.get('/api/heatmap');
            setData(res.data.data);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load heatmap data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    if (loading) return (
        <div className="flex items-center justify-center py-32">
            <Loader className="w-8 h-8 animate-spin text-[#800020]" />
            <span className="ml-3 text-gray-600">Loading room utilisation data...</span>
        </div>
    );

    return (
        <div className="space-y-6 animate-fade-in h-full overflow-y-auto">

            {/* Header */}
            <div className="card sticky top-0 z-10">
                <div className="card-header">
                    <div className="flex items-center justify-between flex-wrap gap-3">
                        <div className="flex items-center space-x-4">
                            <button onClick={() => navigate('/')} className="p-2 text-white/80 hover:text-white transition-colors">
                                <ArrowLeft className="w-5 h-5" />
                            </button>
                            <div>
                                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                                    <DoorOpen className="w-6 h-6" />Room Utilisation Heatmap
                                </h2>
                                <p className="text-white/80">Visual overview of classroom usage across the week</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            {/* View toggle */}
                            <div className="flex bg-white/20 rounded-lg p-1 gap-1">
                                {[
                                    { key: 'heatmap', label: 'Heatmap' },
                                    { key: 'grid', label: 'Grid' },
                                    { key: 'summary', label: 'Summary' },
                                ].map(v => (
                                    <button key={v.key}
                                        onClick={() => setView(v.key)}
                                        className={`px-3 py-1 rounded text-sm font-medium transition-all ${view === v.key ? 'bg-white text-[#800020]' : 'text-white/80 hover:text-white'
                                            }`}>
                                        {v.label}
                                    </button>
                                ))}
                            </div>
                            <button onClick={fetchData} className="btn btn-accent flex items-center gap-2">
                                <RefreshCw className="w-4 h-4" />Refresh
                            </button>
                        </div>
                    </div>
                </div>

                {/* Overall stats */}
                {data && (
                    <div className="p-6 grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="text-center">
                            <div className="text-3xl font-bold text-[#800020]">{data.total_rooms}</div>
                            <div className="text-sm text-gray-600">Total Rooms</div>
                        </div>
                        <div className="text-center">
                            <div className="text-3xl font-bold text-blue-600">{data.total_slots_used}</div>
                            <div className="text-sm text-gray-600">Slots Used</div>
                        </div>
                        <div className="text-center">
                            <div className="text-3xl font-bold text-gray-500">{data.total_slots_available}</div>
                            <div className="text-sm text-gray-600">Total Slots</div>
                        </div>
                        <div className="text-center">
                            <div className={`text-3xl font-bold ${data.overall_utilisation >= 70 ? 'text-red-600' :
                                data.overall_utilisation >= 40 ? 'text-orange-500' : 'text-green-600'
                                }`}>{data.overall_utilisation}%</div>
                            <div className="text-sm text-gray-600">Overall Utilisation</div>
                        </div>
                    </div>
                )}
            </div>

            {error && (
                <div className="card p-6 text-center">
                    <Info className="w-10 h-10 text-yellow-400 mx-auto mb-2" />
                    <p className="text-gray-700">{error}</p>
                    <p className="text-sm text-gray-500 mt-1">Generate and save a timetable first to see room utilisation.</p>
                </div>
            )}

            {data && !error && (
                <>
                    {/* ── HEATMAP VIEW ─────────────────────────────────────────────── */}
                    {view === 'heatmap' && (
                        <div className="card overflow-x-auto">
                            <div className="p-4">
                                {/* Legend */}
                                <div className="flex items-center gap-3 mb-4 flex-wrap">
                                    <span className="text-sm font-medium text-gray-600">Utilisation:</span>
                                    {[
                                        { label: '0%', cls: 'bg-gray-100' },
                                        { label: '1–20%', cls: 'bg-green-100' },
                                        { label: '21–40%', cls: 'bg-green-300' },
                                        { label: '41–60%', cls: 'bg-yellow-300' },
                                        { label: '61–80%', cls: 'bg-orange-400' },
                                        { label: '81–100%', cls: 'bg-red-500' },
                                    ].map(l => (
                                        <div key={l.label} className="flex items-center gap-1">
                                            <div className={`w-4 h-4 rounded ${l.cls} border border-gray-200`} />
                                            <span className="text-xs text-gray-500">{l.label}</span>
                                        </div>
                                    ))}
                                </div>

                                {/* Heatmap table: rows = rooms, cols = days */}
                                <table className="w-full border-collapse text-sm">
                                    <thead>
                                        <tr className="bg-gray-800">
                                            <th className="text-left p-3 text-white font-bold w-40 border border-gray-600">Room</th>
                                            {DAYS.map(d => (
                                                <th key={d} className="p-3 text-center text-white font-bold border border-gray-600">{d}</th>
                                            ))}
                                            <th className="p-3 text-center text-white font-bold border border-gray-600">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {data.summary.map(room => {
                                            // Count used slots per day for this room
                                            const dayUsed = DAYS.map(day => {
                                                const slots = data.slots || [];
                                                return slots.filter(s => data.grid[room.room_id]?.[day]?.[s]?.occupied).length;
                                            });
                                            const totalSlots = data.slots?.length || 5;

                                            return (
                                                <tr key={room.room_id}
                                                    className="hover:bg-gray-50 cursor-pointer"
                                                    onClick={() => setSelectedRoom(selectedRoom?.room_id === room.room_id ? null : room)}>
                                                    <td className="p-2 font-medium text-gray-800">
                                                        <div>{room.room_name}</div>
                                                        <div className="text-xs text-gray-400">{room.building} • cap {room.capacity}</div>
                                                    </td>
                                                    {dayUsed.map((used, i) => {
                                                        const pct = Math.round((used / totalSlots) * 100);
                                                        return (
                                                            <td key={i} className="p-1 text-center">
                                                                <div className={`mx-auto w-12 h-10 rounded flex items-center justify-center text-xs font-bold ${heatColor(pct)}`}>
                                                                    {pct > 0 ? `${pct}%` : '—'}
                                                                </div>
                                                            </td>
                                                        );
                                                    })}
                                                    <td className="p-2 text-center">
                                                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${heatColor(room.utilisation_pct)}`}>
                                                            {room.utilisation_pct}%
                                                        </span>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>

                            {/* Expanded room detail */}
                            {selectedRoom && (
                                <div className="border-t border-gray-200 p-4">
                                    <h3 className="font-semibold text-gray-800 mb-3">
                                        {selectedRoom.room_name} — Slot Detail
                                    </h3>
                                    <div className="overflow-x-auto">
                                        <table className="w-full border-collapse text-xs">
                                            <thead>
                                                <tr className="bg-gray-800">
                                                    <th className="p-2 text-left text-white font-bold border border-gray-600">Time Slot</th>
                                                    {DAYS.map(d => (
                                                        <th key={d} className="p-2 text-center text-white font-bold border border-gray-600">{d}</th>
                                                    ))}
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {(data.slots || []).map(slot => (
                                                    <tr key={slot}>
                                                        <td className="p-2 text-gray-900 font-bold whitespace-nowrap border border-gray-300 bg-gray-100">
                                                            {data.slot_labels?.[slot] || slot}
                                                        </td>
                                                        {DAYS.map(day => {
                                                            const cell = data.grid[selectedRoom.room_id]?.[day]?.[slot];
                                                            return (
                                                                <td key={day} className="p-1 text-center border border-gray-200">
                                                                    <div className={`rounded px-1 py-2 text-center text-xs ${cellColor(cell?.occupied)}`}
                                                                        title={cell?.occupied ? `${cell.course_code} — ${cell.faculty_name}` : 'Free'}>
                                                                        {cell?.occupied ? (
                                                                            <div>
                                                                                <div className="font-bold">{cell.course_code}</div>
                                                                                <div className="text-white/80 text-xs truncate">{cell.faculty_name}</div>
                                                                            </div>
                                                                        ) : (
                                                                            <span className="text-gray-400 font-medium">Free</span>
                                                                        )}
                                                                    </div>
                                                                </td>
                                                            );
                                                        })}
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* ── GRID VIEW ────────────────────────────────────────────────── */}
                    {view === 'grid' && (
                        <div className="space-y-6">
                            {data.rooms.map(room => {
                                const roomSummary = data.summary.find(s => s.room_id === room.id);
                                return (
                                    <div key={room.id} className="card">
                                        <div className="card-header">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <h3 className="font-bold text-white text-lg">{room.name}</h3>
                                                    <p className="text-white/80 text-sm">{room.building} • Capacity {room.capacity} • {room.type}</p>
                                                </div>
                                                <span className={`px-3 py-1 rounded-full text-sm font-bold ${heatColor(roomSummary?.utilisation_pct || 0)}`}>
                                                    {roomSummary?.utilisation_pct || 0}% used
                                                </span>
                                            </div>
                                        </div>
                                        <div className="p-4 overflow-x-auto">
                                            <table className="w-full border-collapse text-sm">
                                                <thead>
                                                    <tr className="bg-gray-800">
                                                        <th className="p-3 text-left text-white font-bold w-36 border border-gray-600">Time Slot</th>
                                                        {DAYS.map(d => (
                                                            <th key={d} className="p-3 text-center text-white font-bold border border-gray-600">
                                                                {d}
                                                            </th>
                                                        ))}
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {(data.slots || []).map((slot, si) => (
                                                        <tr key={slot} className={si % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                                                            <td className="p-3 text-gray-900 font-bold whitespace-nowrap border border-gray-300 text-sm bg-gray-100">
                                                                {data.slot_labels?.[slot] || slot}
                                                            </td>
                                                            {DAYS.map(day => {
                                                                const cell = data.grid[room.id]?.[day]?.[slot];
                                                                return (
                                                                    <td key={day} className="p-1.5 border border-gray-200">
                                                                        <div className={`rounded p-2 text-center min-w-[90px] text-sm ${cellColor(cell?.occupied)}`}>
                                                                            {cell?.occupied ? (
                                                                                <div>
                                                                                    <div className="font-bold text-sm">{cell.course_code}</div>
                                                                                    <div className="text-xs text-white/80 truncate">{cell.faculty_name}</div>
                                                                                </div>
                                                                            ) : (
                                                                                <span className="text-gray-400 font-medium text-xs">Free</span>
                                                                            )}
                                                                        </div>
                                                                    </td>
                                                                );
                                                            })}
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {/* ── SUMMARY VIEW ─────────────────────────────────────────────── */}
                    {view === 'summary' && (
                        <div className="card">
                            <div className="card-header">
                                <h3 className="font-semibold flex items-center gap-2">
                                    <BarChart2 className="w-5 h-5" />Room Utilisation Ranking
                                </h3>
                                <p className="text-white/70 text-sm">Sorted by utilisation — most used first</p>
                            </div>
                            <div className="p-6 space-y-4">
                                {[...data.summary]
                                    .sort((a, b) => b.utilisation_pct - a.utilisation_pct)
                                    .map(room => (
                                        <div key={room.room_id} className="flex items-center gap-4">
                                            <div className="w-36 text-sm font-medium text-gray-800 truncate">{room.room_name}</div>
                                            <div className="text-xs text-gray-400 w-28 truncate">{room.building}</div>
                                            <div className="flex-1">
                                                <div className="w-full bg-gray-100 rounded-full h-4 relative">
                                                    <div
                                                        className={`h-4 rounded-full transition-all ${room.utilisation_pct >= 70 ? 'bg-red-500' :
                                                            room.utilisation_pct >= 40 ? 'bg-orange-400' :
                                                                room.utilisation_pct >= 20 ? 'bg-yellow-400' : 'bg-green-400'
                                                            }`}
                                                        style={{ width: `${room.utilisation_pct}%` }}
                                                    />
                                                </div>
                                            </div>
                                            <div className="text-sm font-bold text-gray-700 w-16 text-right">
                                                {room.used_slots}/{room.total_slots}
                                            </div>
                                            <div className={`text-sm font-bold w-14 text-right ${heatColor(room.utilisation_pct).split(' ')[1]}`}>
                                                {room.utilisation_pct}%
                                            </div>
                                        </div>
                                    ))}
                            </div>
                        </div>
                    )}
                </>
            )}

            {/* Empty state */}
            {data && data.total_rooms === 0 && (
                <div className="card p-12 text-center">
                    <DoorOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-lg font-medium text-gray-700">No rooms found</p>
                    <p className="text-sm text-gray-500 mt-1">Add rooms first, then generate a timetable to see utilisation.</p>
                </div>
            )}
        </div>
    );
};

export default RoomHeatmap;
