import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './src/models/User.js';
import Department from './src/models/Department.js';
import Announcement from './src/models/Announcement.js';

dotenv.config();

/**
 * Seed Institutional Announcements
 */
const seedAnnouncements = async () => {
  try {
    console.log('🔗 Connecting to MongoDB...');
    const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
    await mongoose.connect(mongoUri, { dbName: 'ccms' });
    console.log('✅ Connected to MongoDB');

    const adminUser = await User.findOne({ role: 'admin' });
    const departments = await Department.find({});

    if (!adminUser) {
      console.log('❌ Admin user not found. Please run main seed first.');
      process.exit(1);
    }

    console.log('📢 Creating institutional announcements...');

    const sampleAnnouncements = [
      {
        title: 'End-Term Semester Examination Schedule (2026-2027)',
        content: 'The official End-Term Semester Examinations (ESE) for all departments and undergraduate programs are scheduled to commence starting January 10, 2027. Students can view their personalized exam timetables via the Student Portal.',
        category: 'exam',
        targetAudience: 'students',
        status: 'published',
        isPinned: true,
        publishedAt: new Date(),
        createdBy: adminUser._id,
      },
      {
        title: 'Mandatory Semester Fee Clearance & Due Date Notice',
        content: 'All students are reminded that semester tuition and laboratory fees for the 2026-2027 academic session must be cleared on or before March 31, 2027. Failure to settle dues may result in restrictions on course registration and exam hall ticketing.',
        category: 'fees',
        targetAudience: 'students',
        status: 'published',
        isPinned: true,
        publishedAt: new Date(),
        createdBy: adminUser._id,
      },
      {
        title: 'Faculty Senate Meeting & Curriculum Review',
        content: 'All Heads of Departments (HODs) and senior faculty members are requested to attend the monthly Faculty Senate meeting this Thursday at 3:00 PM in the Main Conference Hall to review the upcoming AI & ML elective curriculum.',
        category: 'academic',
        targetAudience: 'faculty',
        status: 'published',
        isPinned: false,
        publishedAt: new Date(),
        createdBy: adminUser._id,
      },
      {
        title: 'Annual TechFest "Innovate 2027" Registration Open',
        content: 'Registrations for Nexora University’s flagship annual technical festival "Innovate 2027" are now open. Students across all 19 engineering departments are encouraged to submit their robotics, coding, and AI project prototypes.',
        category: 'event',
        targetAudience: 'all',
        status: 'published',
        isPinned: false,
        publishedAt: new Date(),
        createdBy: adminUser._id,
      },
      {
        title: 'Campus Wi-Fi Infrastructure Upgrade Notice',
        content: 'Please note that IT services will perform scheduled maintenance and bandwidth upgrades across all academic blocks this weekend. Temporary network interruptions may occur between Saturday 12:00 AM and 4:00 AM.',
        category: 'general',
        targetAudience: 'all',
        status: 'published',
        isPinned: false,
        publishedAt: new Date(),
        createdBy: adminUser._id,
      },
    ];

    for (const ann of sampleAnnouncements) {
      const existing = await Announcement.findOne({ title: ann.title });
      if (!existing) {
        if (departments.length > 0 && Math.random() > 0.5) {
          ann.department = departments[Math.floor(Math.random() * departments.length)]._id;
        }
        await Announcement.create(ann);
        console.log(`   + Created Announcement: ${ann.title}`);
      }
    }

    console.log('\n🎉 Announcement Seeding Complete!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Announcement seeding failed:', error);
    process.exit(1);
  }
};

seedAnnouncements();
