const Room = require('../models/RoomSQLite');

// @desc   Get all rooms
// @route  GET /api/rooms
exports.getRooms = async (req, res) => {
  try {
    const rooms = await Room.findAll();
    res.json({ success: true, count: rooms.length, data: rooms });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc   Get single room
// @route  GET /api/rooms/:id
exports.getRoom = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) return res.status(404).json({ success: false, message: 'Room not found' });
    res.json({ success: true, data: room });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc   Create room
// @route  POST /api/rooms
exports.createRoom = async (req, res) => {
  try {
    const room = await Room.create(req.body);
    res.status(201).json({ success: true, data: room });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc   Update room
// @route  PUT /api/rooms/:id
exports.updateRoom = async (req, res) => {
  try {
    const room = await Room.update(req.params.id, req.body);
    if (!room) return res.status(404).json({ success: false, message: 'Room not found' });
    res.json({ success: true, data: room });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc   Delete room
// @route  DELETE /api/rooms/:id
exports.deleteRoom = async (req, res) => {
  try {
    await Room.delete(req.params.id);
    res.json({ success: true, message: 'Room deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc   Get room schedule
// @route  GET /api/rooms/:id/schedule
exports.getRoomSchedule = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) return res.status(404).json({ success: false, message: 'Room not found' });
    // Schedule integration can be added later
    res.json({ success: true, data: [] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
