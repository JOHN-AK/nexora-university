import React, { useState, useEffect } from 'react';
import { Calendar, PlusCircle, Trash2, Edit3, Building, Users, Clock, AlertCircle, CheckCircle2 } from 'lucide-react';
import api from '../../services/api';

/**
 * Admin Timetable & Classroom Management Component
 * Allows administrators to schedule classes, manage classrooms, and prevent scheduling conflicts.
 */
const AdminTimetable = () => {
  const [timetable, setTimetable] = useState([]);
  const [classrooms, setClassrooms] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [facultyList, setFacultyList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [activeTab, setActiveTab] = useState('schedule'); // 'schedule' or 'rooms'
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showRoomModal, setShowRoomModal] = useState(false);

  const [formData, setFormData] = useState({
    departmentId: '',
    courseId: '',
    facultyId: '',
    classroomId: '',
    dayOfWeek: 'Monday',
    startTime: '09:00',
    endTime: '10:30',
    academicSession: '2026-2027',
    semester: 1,
  });

  const [roomData, setRoomData] = useState({
    roomNumber: '',
    building: '',
    capacity: 60,
    roomType: 'lecture_hall',
  });

  useEffect(() => {
    fetchDependencies();
    fetchTimetable();
  }, []);

  const fetchDependencies = async () => {
    try {
      const [deptRes, courseRes, facRes, roomRes] = await Promise.all([
        api.get('/departments'),
        api.get('/courses'),
        api.get('/admin/faculty'),
        api.get('/timetable/classrooms'),
      ]);
      setDepartments(deptRes.data.data || []);
      setCourses(courseRes.data.data || []);
      setFacultyList(facRes.data.faculty || []);
      setClassrooms(roomRes.data.data || []);
    } catch (err) {
      console.error('Failed to load dependencies:', err);
    }
  };

  const fetchTimetable = async () => {
    setLoading(true);
    try {
      const res = await api.get('/timetable');
      setTimetable(res.data.data || []);
    } catch (err) {
      console.error('Failed to fetch timetable:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSchedule = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.post('/timetable', formData);
      setShowScheduleModal(false);
      setSuccess('Class successfully scheduled without conflicts.');
      fetchTimetable();
      setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to schedule class due to a scheduling conflict.');
    }
  };

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/timetable/classrooms', roomData);
      setShowRoomModal(false);
      setRoomData({ roomNumber: '', building: '', capacity: 60, roomType: 'lecture_hall' });
      fetchDependencies();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create classroom.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this timetable entry?')) return;
    try {
      await api.delete(`/timetable/${id}`);
      fetchTimetable();
    } catch (err) {
      alert('Failed to delete entry');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Master Class Timetable & Rooms</h1>
          <p className="text-sm text-slate-500 mt-1">Schedule campus lectures, allocate classrooms, and enforce automated conflict detection.</p>
        </div>
        <div className="flex gap-3">
          {activeTab === 'schedule' ? (
            <button
              onClick={() => setShowScheduleModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-750 transition-colors shadow-sm"
            >
              <PlusCircle className="w-4 h-4" /> Schedule New Class
            </button>
          ) : (
            <button
              onClick={() => setShowRoomModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-750 transition-colors shadow-sm"
            >
              <PlusCircle className="w-4 h-4" /> Add Classroom
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700 font-medium flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-700 font-medium flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-6">
        <button
          onClick={() => setActiveTab('schedule')}
          className={`pb-3 text-sm font-semibold border-b-2 transition-colors ${
            activeTab === 'schedule' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          Master Schedule ({timetable.length})
        </button>
        <button
          onClick={() => setActiveTab('rooms')}
          className={`pb-3 text-sm font-semibold border-b-2 transition-colors ${
            activeTab === 'rooms' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          Classroom Allocations ({classrooms.length})
        </button>
      </div>

      {activeTab === 'schedule' ? (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  <th className="py-4 px-6">Day & Time</th>
                  <th className="py-4 px-6">Course</th>
                  <th className="py-4 px-6">Assigned Faculty</th>
                  <th className="py-4 px-6">Classroom</th>
                  <th className="py-4 px-6">Department</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {loading ? (
                  <tr>
                    <td colSpan="6" className="py-12 text-center text-slate-500">Loading timetable schedules...</td>
                  </tr>
                ) : timetable.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-12 text-center text-slate-500">No classes scheduled yet.</td>
                  </tr>
                ) : (
                  timetable.map((item) => (
                    <tr key={item._id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-4 px-6">
                        <div className="font-bold text-slate-900">{item.dayOfWeek}</div>
                        <div className="text-xs font-medium text-blue-600 mt-0.5">{item.startTime} - {item.endTime}</div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="font-semibold text-slate-900">{item.course?.name}</div>
                        <div className="text-xs font-mono text-slate-500">{item.course?.courseCode}</div>
                      </td>
                      <td className="py-4 px-6 text-slate-700 font-medium">
                        {item.faculty?.fullName || 'Assigned Faculty'}
                      </td>
                      <td className="py-4 px-6">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-bold text-slate-800">
                          <Building className="w-3 h-3 text-slate-500" />
                          {item.classroom?.roomNumber} ({item.classroom?.building})
                        </span>
                      </td>
                      <td className="py-4 px-6 text-slate-600">
                        {item.department?.name}
                      </td>
                      <td className="py-4 px-6 text-right">
                        <button
                          onClick={() => handleDelete(item._id)}
                          className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                          title="Delete Entry"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  <th className="py-4 px-6">Room Number</th>
                  <th className="py-4 px-6">Building</th>
                  <th className="py-4 px-6">Type</th>
                  <th className="py-4 px-6">Seating Capacity</th>
                  <th className="py-4 px-6">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {classrooms.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-12 text-center text-slate-500">No classrooms configured.</td>
                  </tr>
                ) : (
                  classrooms.map((room) => (
                    <tr key={room._id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-4 px-6 font-bold text-slate-900">{room.roomNumber}</td>
                      <td className="py-4 px-6 text-slate-700">{room.building}</td>
                      <td className="py-4 px-6 text-slate-600 capitalize">{room.roomType.replace('_', ' ')}</td>
                      <td className="py-4 px-6 font-semibold text-blue-700">{room.capacity} seats</td>
                      <td className="py-4 px-6">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          Active
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Schedule Modal */}
      {showScheduleModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <h2 className="text-lg font-bold text-slate-900">Schedule Class & Conflict Check</h2>
            </div>
            <form onSubmit={handleCreateSchedule} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Department</label>
                  <select
                    required
                    value={formData.departmentId}
                    onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
                    className="block w-full px-4 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                  >
                    <option value="">Select Department</option>
                    {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Course</label>
                  <select
                    required
                    value={formData.courseId}
                    onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
                    className="block w-full px-4 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                  >
                    <option value="">Select Course</option>
                    {courses.map(c => <option key={c._id} value={c._id}>{c.courseCode} - {c.name}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Faculty Member</label>
                  <select
                    required
                    value={formData.facultyId}
                    onChange={(e) => setFormData({ ...formData, facultyId: e.target.value })}
                    className="block w-full px-4 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                  >
                    <option value="">Select Faculty</option>
                    {facultyList.map(f => <option key={f._id} value={f._id}>{f.fullName}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Classroom</label>
                  <select
                    required
                    value={formData.classroomId}
                    onChange={(e) => setFormData({ ...formData, classroomId: e.target.value })}
                    className="block w-full px-4 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                  >
                    <option value="">Select Classroom</option>
                    {classrooms.map(r => <option key={r._id} value={r._id}>{r.roomNumber} ({r.building})</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Day of Week</label>
                <select
                  value={formData.dayOfWeek}
                  onChange={(e) => setFormData({ ...formData, dayOfWeek: e.target.value })}
                  className="block w-full px-4 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                >
                  {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Start Time (HH:MM)</label>
                  <input
                    type="time"
                    required
                    value={formData.startTime}
                    onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                    className="block w-full px-4 py-2 text-sm border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">End Time (HH:MM)</label>
                  <input
                    type="time"
                    required
                    value={formData.endTime}
                    onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                    className="block w-full px-4 py-2 text-sm border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowScheduleModal(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-750 transition-colors shadow-sm"
                >
                  Schedule & Validate Conflicts
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Classroom Modal */}
      {showRoomModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <h2 className="text-lg font-bold text-slate-900">Add New Classroom</h2>
            </div>
            <form onSubmit={handleCreateRoom} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Room Number / Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. LH-101"
                  value={roomData.roomNumber}
                  onChange={(e) => setRoomData({ ...roomData, roomNumber: e.target.value })}
                  className="block w-full px-4 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Building</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Science Block"
                  value={roomData.building}
                  onChange={(e) => setRoomData({ ...roomData, building: e.target.value })}
                  className="block w-full px-4 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Capacity</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={roomData.capacity}
                    onChange={(e) => setRoomData({ ...roomData, capacity: Number(e.target.value) })}
                    className="block w-full px-4 py-2 text-sm border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Room Type</label>
                  <select
                    value={roomData.roomType}
                    onChange={(e) => setRoomData({ ...roomData, roomType: e.target.value })}
                    className="block w-full px-4 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                  >
                    <option value="lecture_hall">Lecture Hall</option>
                    <option value="laboratory">Laboratory</option>
                    <option value="seminar_room">Seminar Room</option>
                    <option value="auditorium">Auditorium</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowRoomModal(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-750 transition-colors shadow-sm"
                >
                  Save Classroom
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminTimetable;