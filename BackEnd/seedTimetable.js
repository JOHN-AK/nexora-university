import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Department from './src/models/Department.js';
import Course from './src/models/Course.js';
import Faculty from './src/models/Faculty.js';
import Classroom from './src/models/Classroom.js';
import Timetable from './src/models/Timetable.js';

dotenv.config();

/**
 * Seed Timetable Class Schedules for All 19 Departments
 */
const seedTimetable = async () => {
  try {
    console.log('🔗 Connecting to MongoDB...');
    const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
    await mongoose.connect(mongoUri, { dbName: 'ccms' });
    console.log('✅ Connected to MongoDB');

    const departments = await Department.find({});
    const courses = await Course.find({});
    const facultyList = await Faculty.find({});

    if (departments.length === 0 || courses.length === 0 || facultyList.length === 0) {
      console.log('❌ Departments, courses, or faculty not found. Please run main seed scripts first.');
      process.exit(1);
    }

    // Ensure default classrooms exist
    let classrooms = await Classroom.find({});
    if (classrooms.length === 0) {
      console.log('🏫 Creating default campus classrooms...');
      classrooms = await Classroom.create([
        { roomNumber: 'LH-101', building: 'Main Block', capacity: 120, roomType: 'lecture_hall' },
        { roomNumber: 'LH-102', building: 'Main Block', capacity: 120, roomType: 'lecture_hall' },
        { roomNumber: 'LAB-201', building: 'Technology Block', capacity: 60, roomType: 'laboratory' },
        { roomNumber: 'LAB-202', building: 'Technology Block', capacity: 60, roomType: 'laboratory' },
        { roomNumber: 'SR-301', building: 'Engineering Block', capacity: 45, roomType: 'seminar_room' },
      ]);
    }

    console.log(`📁 Found ${departments.length} departments, ${facultyList.length} faculty, and ${classrooms.length} classrooms. Generating timetables...`);

    let createdCount = 0;
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const timeSlots = [
      { start: '09:00', end: '10:00' },
      { start: '10:15', end: '11:15' },
      { start: '11:30', end: '12:30' },
      { start: '13:30', end: '14:30' },
      { start: '14:45', end: '15:45' },
    ];

    for (const dept of departments) {
      const course = courses.find(c => c.department.toString() === dept._id.toString());
      const faculty = facultyList.find(f => f.department.toString() === dept._id.toString()) || facultyList[0];
      const classroom = classrooms[Math.floor(Math.random() * classrooms.length)];

      if (!course || !faculty) continue;

      // Create 5 schedule slots (1 per weekday for semester 5)
      for (let i = 0; i < days.length; i++) {
        const dayOfWeek = days[i];
        const slot = timeSlots[i];

        const existing = await Timetable.findOne({
          department: dept._id,
          course: course._id,
          dayOfWeek,
          startTime: slot.start,
          semester: 5,
        });

        if (!existing) {
          await Timetable.create({
            department: dept._id,
            course: course._id,
            faculty: faculty._id,
            classroom: classroom._id,
            dayOfWeek,
            startTime: slot.start,
            endTime: slot.end,
            academicSession: '2026-2027',
            semester: 5,
            isActive: true,
          });
          createdCount++;
        }
      }
      console.log(`   + Created timetable schedule for department: ${dept.name}`);
    }

    console.log(`\n🎉 Timetable Seeding Complete! Created ${createdCount} class schedule slots across all departments.`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Timetable seeding failed:', error);
    process.exit(1);
  }
};

seedTimetable();
