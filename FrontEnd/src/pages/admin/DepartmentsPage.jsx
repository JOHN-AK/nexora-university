import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Plus, Search, CheckCircle, ArrowUpRight, UserCheck } from 'lucide-react';
import api from '../../services/api';
import { Modal } from '../../components/ui/Modal';

/**
 * Departments Directory Management Component
 * Updated with functional Details modal and HOD assignment capability.
 */
const DepartmentsPage = () => {
  const navigate = useNavigate();
  const [departments, setDepartments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [facultyList, setFacultyList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState(null);

  // HOD Assignment State
  const [selectedHodId, setSelectedHodId] = useState('');
  const [assigningHod, setAssigningHod] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [deptRes, courseRes, facultyRes] = await Promise.all([
        api.get('/departments'),
        api.get('/courses'),
        api.get('/faculty'),
      ]);
      setDepartments(deptRes.data.data || []);
      setCourses(courseRes.data.data || []);
      setFacultyList(facultyRes.data.data || []);
    } catch (err) {
      console.error('Failed to fetch academic data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDetails = (dept) => {
    setSelectedDept(dept);
    setSelectedHodId(dept.headOfDepartment?._id || dept.headOfDepartment || '');
    setSuccessMessage('');
  };

  const handleAssignHod = async () => {
    if (!selectedDept) return;
    setAssigningHod(true);
    setSuccessMessage('');

    try {
      await api.patch(`/departments/${selectedDept._id}`, {
        headOfDepartment: selectedHodId || null,
      });
      setSuccessMessage('Head of Department assigned successfully.');
      fetchData();
      // Update selectedDept view locally
      const updatedDept = {
        ...selectedDept,
        headOfDepartment: facultyList.find(f => f._id === selectedHodId) || null,
      };
      setSelectedDept(updatedDept);
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to assign HOD.');
    } finally {
      setAssigningHod(false);
    }
  };

  const filteredDepartments = departments.filter(d =>
    d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.departmentCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const deptCourses = selectedDept
    ? courses.filter(c => (c.department?._id || c.department) === selectedDept._id)
    : [];

  // Faculty eligible for HOD (filtered by department or all active faculty)
  const departmentFaculty = facultyList.filter(f => {
    const fDeptId = f.department?._id || f.department;
    return fDeptId?.toString() === selectedDept?._id?.toString();
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Academic Departments</h1>
          <p className="text-sm text-slate-500 mt-1">Manage institutional academic departments, codes, and leadership.</p>
        </div>
        <button
          onClick={() => navigate('/admin/departments/new')}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-lg shadow-blue-500/20 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Create Department
        </button>
      </div>

      {successMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-700 font-medium flex items-center gap-2">
          <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by department name or code..."
            className="block w-full pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
          />
        </div>
        <div className="text-sm text-slate-500 font-medium">
          Total: <span className="text-slate-900 font-bold">{filteredDepartments.length}</span> departments
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full py-12 text-center text-slate-500">Loading departments...</div>
        ) : filteredDepartments.length === 0 ? (
          <div className="col-span-full py-12 text-center text-slate-500">No departments found.</div>
        ) : (
          filteredDepartments.map((dept) => (
            <div key={dept._id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition-shadow">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="px-3 py-1 rounded-lg bg-blue-50 text-blue-700 font-mono text-xs font-bold border border-blue-100">
                    {dept.departmentCode}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                    <CheckCircle className="w-3 h-3" /> Active
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">{dept.name}</h3>
                <p className="text-sm text-slate-600 line-clamp-3 mb-4">
                  {dept.description || 'No description provided for this academic department.'}
                </p>
              </div>
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span className="truncate max-w-[180px]">HOD: {dept.headOfDepartment?.fullName || 'Not Assigned'}</span>
                <button
                  onClick={() => handleOpenDetails(dept)}
                  className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-700 font-semibold cursor-pointer shrink-0"
                >
                  <span>Details</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Department Details & HOD Assignment Modal */}
      <Modal isOpen={Boolean(selectedDept)} onClose={() => setSelectedDept(null)} title={`Department: ${selectedDept?.name} (${selectedDept?.departmentCode})`}>
        <div className="space-y-6">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-700 space-y-2">
            <p><strong>Department Code:</strong> <span className="font-mono font-bold text-blue-700">{selectedDept?.departmentCode}</span></p>
            <p><strong>Department Name:</strong> {selectedDept?.name}</p>
            <p><strong>Description:</strong> {selectedDept?.description || 'No description provided.'}</p>
          </div>

          {/* Assign HOD Section */}
          <div className="p-4 rounded-xl bg-blue-50/50 border border-blue-100 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-blue-900 flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-blue-600" /> Assign Head of Department (HOD)
            </h4>
            <div className="flex items-center gap-2">
              <select
                value={selectedHodId}
                onChange={(e) => setSelectedHodId(e.target.value)}
                className="block w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              >
                <option value="">-- Select Faculty Member --</option>
                {/* Show department faculty first, or all faculty if none in dept */}
                {(departmentFaculty.length > 0 ? departmentFaculty : facultyList).map(fac => (
                  <option key={fac._id} value={fac._id}>
                    {fac.fullName} ({fac.employeeId} - {fac.designation})
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={assigningHod}
                onClick={handleAssignHod}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl transition-all shadow-md shrink-0 cursor-pointer disabled:opacity-50"
              >
                {assigningHod ? 'Saving...' : 'Assign HOD'}
              </button>
            </div>
            {successMessage && (
              <p className="text-xs text-emerald-700 font-semibold">{successMessage}</p>
            )}
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-600 mb-3">Associated Degree Programs & Courses ({deptCourses.length})</h4>
            {deptCourses.length === 0 ? (
              <p className="text-xs text-slate-500 italic p-3 bg-slate-50 rounded-xl">No specific courses registered under this department yet.</p>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {deptCourses.map(course => (
                  <div key={course._id} className="p-3 rounded-xl border border-slate-100 bg-white flex items-center justify-between shadow-xs">
                    <div>
                      <p className="text-xs font-bold text-slate-900">{course.name}</p>
                      <p className="text-[11px] font-mono text-slate-500">{course.courseCode} — {course.duration?.years || 4} Years ({course.duration?.semesters || 8} Semesters)</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button
              type="button"
              onClick={() => setSelectedDept(null)}
              className="px-6 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl transition-all shadow-md cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default DepartmentsPage;
