import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Calendar, Search, Clock, MapPin, Users, ChevronLeft, ChevronRight, ArrowLeft, Loader, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

const Schedule = () => {
  const navigate = useNavigate();

  const [timetable, setTimetable] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDay, setSelectedDay] = useState('all');
  const [currentWeek, setCurrentWeek] = useState(new Date());

  const fetchTimetable = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.get('/api/timetable');
      setTimetable(res.data.data || []);
    } catch (err) {
      setError('Failed to load schedule. Make sure the timetable has been generated.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTimetable(); }, []);

  const getWeekRange = () => {
    const start = new Date(currentWeek);
    const day = start.getDay();
    start.setDate(start.getDate() - day + (day === 0 ? -6 : 1));
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    return `${start.toLocaleDateString()} – ${end.toLocaleDateString()}`;
  };

  const filtered = timetable.filter(entry => {
    const matchSearch =
      entry.course_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.course_code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.faculty_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.room_name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchDay = selectedDay === 'all' || entry.day === selectedDay;
    return matchSearch && matchDay;
  });

  const byDay = DAYS.reduce((acc, day) => {
    acc[day] = filtered
      .filter(e => e.day === day)
      .sort((a, b) => (a.start_time || '').localeCompare(b.start_time || ''));
    return acc;
  }, {});

  const activeCount = timetable.filter(e => !e.is_cancelled).length;
  const cancelledCount = timetable.filter(e => e.is_cancelled).length;
  const uniqueRooms = new Set(timetable.map(e => e.room_name).filter(Boolean)).size;

  const COLORS = [
    'bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-orange-500',
    'bg-pink-500', 'bg-teal-500', 'bg-indigo-500', 'bg-red-500',
  ];
  const colorMap = {};
  let colorIdx = 0;
  timetable.forEach(e => {
    if (!colorMap[e.course_id]) colorMap[e.course_id] = COLORS[colorIdx++ % COLORS.length];
  });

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
                  <Calendar className="w-6 h-6" />Class Schedule
                </h2>
                <p className="text-white/80">Weekly timetable and room assignments</p>
              </div>
            </div>
            <button onClick={fetchTimetable} className="btn btn-accent flex items-center gap-2">
              <RefreshCw className="w-4 h-4" />Refresh
            </button>
          </div>
        </div>

        {/* Week navigation */}
        <div className="p-4 flex items-center justify-between border-t border-white/10">
          <button onClick={() => { const d = new Date(currentWeek); d.setDate(d.getDate() - 7); setCurrentWeek(d); }}
            className="btn btn-secondary flex items-center gap-1 text-sm py-1.5">
            <ChevronLeft className="w-4 h-4" />Prev Week
          </button>
          <span className="text-sm font-medium text-gray-700">{getWeekRange()}</span>
          <button onClick={() => { const d = new Date(currentWeek); d.setDate(d.getDate() + 7); setCurrentWeek(d); }}
            className="btn btn-secondary flex items-center gap-1 text-sm py-1.5">
            Next Week<ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Stats */}
        {!loading && timetable.length > 0 && (
          <div className="p-6 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-[#800020]">{activeCount}</div>
              <div className="text-sm text-gray-600">Active Classes</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-red-500">{cancelledCount}</div>
              <div className="text-sm text-gray-600">Cancelled</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">
                {new Set(timetable.map(e => e.course_id)).size}
              </div>
              <div className="text-sm text-gray-600">Courses</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">{uniqueRooms}</div>
              <div className="text-sm text-gray-600">Rooms Used</div>
            </div>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4 px-1">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input type="text" placeholder="Search course, faculty, room..."
            value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
            className="form-input pl-9 w-64" />
        </div>
        <select value={selectedDay} onChange={e => setSelectedDay(e.target.value)} className="form-input w-40">
          <option value="all">All Days</option>
          {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        <span className="text-sm text-gray-500">{filtered.length} classes</span>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-20">
          <Loader className="w-8 h-8 animate-spin text-[#800020]" />
          <span className="ml-3 text-gray-600">Loading schedule...</span>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="card p-10 text-center">
          <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-600 font-medium">{error}</p>
          <p className="text-sm text-gray-400 mt-1">Ask an admin or faculty to generate and save a timetable first.</p>
        </div>
      )}

      {/* Empty */}
      {!loading && !error && timetable.length === 0 && (
        <div className="card p-10 text-center">
          <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-600 font-medium">No timetable published yet</p>
          <p className="text-sm text-gray-400 mt-1">The schedule will appear here once an admin generates and saves it.</p>
        </div>
      )}

      {/* Schedule Grid */}
      {!loading && !error && timetable.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          {DAYS.map(day => {
            const dayEntries = byDay[day];
            const dayCancelled = dayEntries.filter(e => e.is_cancelled).length;
            return (
              <div key={day} className="rounded-2xl overflow-hidden shadow-md border border-gray-200">
                <div className="bg-gradient-to-b from-[#800020] to-[#A52A2A] px-3 py-3 text-center">
                  <div className="text-base font-extrabold tracking-wide uppercase text-white">{day}</div>
                  <div className="text-xs mt-0.5 font-medium text-white/80">
                    {dayEntries.length - dayCancelled} active
                    {dayCancelled > 0 && `, ${dayCancelled} cancelled`}
                  </div>
                </div>
                <div className="p-3 space-y-3 bg-white min-h-[120px]">
                  {dayEntries.length === 0 ? (
                    <div className="flex items-center justify-center h-20 text-gray-400 text-xs text-center">
                      No classes<br />scheduled
                    </div>
                  ) : (
                    dayEntries.map((entry, i) => {
                      const cancelled = !!entry.is_cancelled;
                      return (
                        <div key={entry.id || i}
                          className={`p-3 rounded-lg border transition-all ${cancelled
                            ? 'border-red-200 bg-red-50 opacity-75'
                            : 'border-gray-200 bg-white hover:shadow-md hover:border-[#800020]/30'
                            }`}>
                          <div className="flex items-center gap-2 mb-2">
                            <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${cancelled ? 'bg-red-400' : (colorMap[entry.course_id] || 'bg-gray-400')}`} />
                            <span className={`font-bold text-sm ${cancelled ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                              {entry.course_code}
                            </span>
                            {cancelled && (
                              <span className="text-xs text-red-600 bg-red-100 px-1.5 py-0.5 rounded-full font-semibold ml-auto">
                                Cancelled
                              </span>
                            )}
                          </div>
                          <div className={`text-xs mb-2 line-clamp-1 ${cancelled ? 'text-gray-400' : 'text-gray-600'}`}>
                            {entry.course_name}
                          </div>
                          <div className="space-y-1">
                            <div className="flex items-center text-xs text-gray-500">
                              <Clock className="w-3 h-3 mr-1 flex-shrink-0 text-[#800020]" />
                              {entry.slot_label || `${entry.start_time}–${entry.end_time}`}
                            </div>
                            {(entry.room_name || entry.building) && (
                              <div className="flex items-center text-xs text-gray-500">
                                <MapPin className="w-3 h-3 mr-1 flex-shrink-0 text-[#800020]" />
                                {entry.room_name}{entry.building ? `, ${entry.building}` : ''}
                              </div>
                            )}
                            {entry.faculty_name && (
                              <div className="flex items-center text-xs text-gray-500">
                                <Users className="w-3 h-3 mr-1 flex-shrink-0 text-[#800020]" />
                                {entry.faculty_name}
                              </div>
                            )}
                            {cancelled && entry.cancelled_reason && (
                              <div className="text-xs text-red-500 italic mt-1">
                                "{entry.cancelled_reason}"
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Schedule;
