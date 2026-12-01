import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Department from './src/models/Department.js';
import Course from './src/models/Course.js';
import Subject from './src/models/Subject.js';

dotenv.config();

/**
 * Register Complete 8-Semester Curriculum for B.Tech CSE (Cyber Security)
 * Idempotent registration script (63 total subjects)
 */
const registerCompleteCurriculum = async () => {
  try {
    console.log('🔗 Connecting to MongoDB...');
    const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
    await mongoose.connect(mongoUri, { dbName: 'mini_project' });
    console.log('✅ Connected to MongoDB');

    // 1. Find or create CSE Department
    let cseDept = await Department.findOne({ departmentCode: 'CSE' });
    if (!cseDept) {
      console.log('📁 Creating CSE Department...');
      cseDept = await Department.create({
        departmentCode: 'CSE',
        name: 'CSE – Cyber Security',
        description: 'Department of Computer Science and Engineering (Cyber Security)',
      });
    }
    console.log(`📁 Found/Created Department: ${cseDept.name} (${cseDept._id})`);

    // 2. Find or create BTECH Course
    let btechCourse = await Course.findOne({ courseCode: 'BTECH' });
    if (!btechCourse) {
      console.log('📚 Creating BTECH Course...');
      btechCourse = await Course.create({
        courseCode: 'BTECH',
        name: 'B.Tech in Computer Science and Engineering (Cyber Security)',
        department: cseDept._id,
        duration: { years: 4, semesters: 8 },
      });
    }
    console.log(`📚 Found/Created Course: ${btechCourse.name} (${btechCourse._id})`);

    // 3. Complete 8-Semester Curriculum List (63 entries)
    const curriculum = [
      // SEMESTER 1 (8 subjects)
      { subjectCode: '01MA0106', name: 'Calculus', subjectType: 'Mandatory', semester: 1 },
      { subjectCode: '01EE2101', name: 'Basics of Electrical & Electronics Engineering', subjectType: 'Mandatory', semester: 1 },
      { subjectCode: '01CE2101', name: 'Computer Programming', subjectType: 'Mandatory', semester: 1 },
      { subjectCode: '01EC1102', name: 'Digital Electronics', subjectType: 'Mandatory', semester: 1 },
      { subjectCode: '01CR1103', name: 'Value Education', subjectType: 'Mandatory', semester: 1 },
      { subjectCode: '01CC0101', name: "Cyber Space & it's Security", subjectType: 'Mandatory', semester: 1 },
      { subjectCode: '01GS0103', name: 'Indian Constitution', subjectType: 'Mandatory', semester: 1 },
      { subjectCode: '01CR0105', name: 'Verbal Ability – 1', subjectType: 'Mandatory', semester: 1 },

      // SEMESTER 2 (9 subjects)
      { subjectCode: '01MA1104', name: 'Linear Algebra', subjectType: 'Mandatory', semester: 2 },
      { subjectCode: '01CE0104', name: 'Object Oriented Programming', subjectType: 'Mandatory', semester: 2 },
      { subjectCode: '01CE0105', name: 'Database Management System', subjectType: 'Mandatory', semester: 2 },
      { subjectCode: '01SL1104', name: 'Professional Communications', subjectType: 'Mandatory', semester: 2 },
      { subjectCode: '01CC0102', name: 'Fundamental of Cyber Security', subjectType: 'Mandatory', semester: 2 },
      { subjectCode: '01EN2101', name: 'Basics of Environmental Studies', subjectType: 'Mandatory', semester: 2 },
      { subjectCode: '01CR0104', name: 'Professional Ethics', subjectType: 'Mandatory', semester: 2 },
      { subjectCode: '01CR0106', name: 'Verbal Ability – 2', subjectType: 'Mandatory', semester: 2 },
      { subjectCode: '01CE0106', name: 'Prompt Engineering', subjectType: 'Mandatory', semester: 2 },

      // SEMESTER 3 (7 subjects)
      { subjectCode: '01CE0309', name: 'Probability and Statistics', subjectType: 'Mandatory', semester: 3 },
      { subjectCode: '01CE1301', name: 'Data Structure', subjectType: 'Mandatory', semester: 3 },
      { subjectCode: '01CC0303', name: 'Datatase Security', subjectType: 'Mandatory', semester: 3 },
      { subjectCode: '01CC0302', name: 'Computer Network Fundamentals', subjectType: 'Mandatory', semester: 3 },
      { subjectCode: '01CE0308', name: 'Advance Java Technology', subjectType: 'Mandatory', semester: 3 },
      { subjectCode: '01CC0304', name: 'Python Programming for Security', subjectType: 'Mandatory', semester: 3 },
      { subjectCode: '01CR0303', name: 'Quantitative & Logical Ability - 1', subjectType: 'Mandatory', semester: 3 },

      // SEMESTER 4 (6 subjects)
      { subjectCode: '01CE0409', name: 'Discrete Mathematics', subjectType: 'Mandatory', semester: 4 },
      { subjectCode: '01CC0401', name: 'Operating Systems & Security', subjectType: 'Mandatory', semester: 4 },
      { subjectCode: '01CC0402', name: 'Web Development Technology', subjectType: 'Mandatory', semester: 4 },
      { subjectCode: '01CC0403', name: 'Ethical Hacking', subjectType: 'Mandatory', semester: 4 },
      { subjectCode: '01CC0404', name: 'Mastering Kali Linux', subjectType: 'Mandatory', semester: 4 },
      { subjectCode: '01CR0402', name: 'Quantitative & Logical Ability - 2', subjectType: 'Mandatory', semester: 4 },

      // SEMESTER 5 (11 subjects: 5 Mandatory, 3 PE1, 3 PE2)
      { subjectCode: '01CC0501', name: 'Advanced Web Technology', subjectType: 'Mandatory', semester: 5 },
      { subjectCode: '01CE1503', name: 'Design and Analysis of Algorithm', subjectType: 'Mandatory', semester: 5 },
      { subjectCode: '01CC0502', name: 'Web Application & Security', subjectType: 'Mandatory', semester: 5 },
      { subjectCode: '01CC0503', name: 'Network Security and Cryptography', subjectType: 'Mandatory', semester: 5 },
      { subjectCode: '01CR0503', name: 'Quantitative & Logical Ability - 3', subjectType: 'Mandatory', semester: 5 },

      { subjectCode: '01CC0504', name: 'Fundamentals of IOT & SCADA Security', subjectType: 'Elective', electiveGroup: 'PE1', semester: 5 },
      { subjectCode: '01CC0505', name: 'Cloud Computing & Security', subjectType: 'Elective', electiveGroup: 'PE1', semester: 5 },
      { subjectCode: '01CC0506', name: 'Server Management', subjectType: 'Elective', electiveGroup: 'PE1', semester: 5 },

      { subjectCode: '01CC0507', name: 'Cyber Law and Ethics', subjectType: 'Elective', electiveGroup: 'PE2', semester: 5 },
      { subjectCode: '01CC0508', name: 'Identity and Access Managent', subjectType: 'Elective', electiveGroup: 'PE2', semester: 5 },
      { subjectCode: '01CC0509', name: 'Biometrics', subjectType: 'Elective', electiveGroup: 'PE2', semester: 5 },

      // SEMESTER 6 (11 subjects: 5 Mandatory, 3 PE3, 3 PE4)
      { subjectCode: '01CC0601', name: 'Cyber Crime Investigation & Digital Forensics', subjectType: 'Mandatory', semester: 6 },
      { subjectCode: '01CC0602', name: 'App Development with Flutter', subjectType: 'Mandatory', semester: 6 },
      { subjectCode: '01CC0603', name: 'Governance, Risk, and Compliance', subjectType: 'Mandatory', semester: 6 },
      { subjectCode: '01CE0607', name: 'Software Engineering', subjectType: 'Mandatory', semester: 6 },
      { subjectCode: '01CR0602', name: 'Quantitative Aptitude and Verbal Ability', subjectType: 'Mandatory', semester: 6 },

      { subjectCode: '01CC0604', name: 'Cyber Physical System', subjectType: 'Elective', electiveGroup: 'PE3', semester: 6 },
      { subjectCode: '01CC0605', name: 'Metasploit Framework', subjectType: 'Elective', electiveGroup: 'PE3', semester: 6 },
      { subjectCode: '01CC0606', name: 'Exploit Development and Shell Scripting', subjectType: 'Elective', electiveGroup: 'PE3', semester: 6 },

      { subjectCode: '01CC0607', name: 'Artificial Intelligence & Cyber Security', subjectType: 'Elective', electiveGroup: 'PE4', semester: 6 },
      { subjectCode: '01CC0608', name: 'Darkweb Monitoring', subjectType: 'Elective', electiveGroup: 'PE4', semester: 6 },
      { subjectCode: '01CC0609', name: 'Malware Analaysis and Reverse Engineering', subjectType: 'Elective', electiveGroup: 'PE4', semester: 6 },

      // SEMESTER 7 (10 subjects: 4 Mandatory, 3 PE5, 3 PE6)
      { subjectCode: '01CC0701', name: 'Security Monitoring and SIEM', subjectType: 'Mandatory', semester: 7 },
      { subjectCode: '01CC0702', name: 'Vulnerability Assessment and Penetration Testing', subjectType: 'Mandatory', semester: 7 },
      { subjectCode: '01CC0703', name: '.NET Technology', subjectType: 'Mandatory', semester: 7 },
      { subjectCode: '01CE0716', name: 'Major Project – 1', subjectType: 'Mandatory', semester: 7 },

      { subjectCode: '01CC0704', name: 'DevOps Essentials', subjectType: 'Elective', electiveGroup: 'PE5', semester: 7 },
      { subjectCode: '01CC0705', name: 'BlockChain Technology & Security', subjectType: 'Elective', electiveGroup: 'PE5', semester: 7 },
      { subjectCode: '01CC0706', name: 'System Secure Software Design', subjectType: 'Elective', electiveGroup: 'PE5', semester: 7 },

      { subjectCode: '01CC0707', name: 'Intrusion Detection and Prevention Systems', subjectType: 'Elective', electiveGroup: 'PE6', semester: 7 },
      { subjectCode: '01CC0708', name: 'Introduction to Fintech & Security', subjectType: 'Elective', electiveGroup: 'PE6', semester: 7 },
      { subjectCode: '01CC0709', name: 'Mobile Application & Security', subjectType: 'Elective', electiveGroup: 'PE6', semester: 7 },

      // SEMESTER 8 (1 subject)
      { subjectCode: '01CE0807', name: 'Intenship / Major Project - 2', subjectType: 'Mandatory', semester: 8 },
    ];

    console.log(`📝 Registering/Verifying ${curriculum.length} curriculum subjects...`);

    let createdCount = 0;
    let updatedCount = 0;

    for (const subData of curriculum) {
      const existing = await Subject.findOne({ subjectCode: subData.subjectCode });
      if (existing) {
        existing.name = subData.name;
        existing.department = cseDept._id;
        existing.course = btechCourse._id;
        existing.semester = subData.semester;
        existing.subjectType = subData.subjectType;
        existing.electiveGroup = subData.electiveGroup || undefined;
        existing.isActive = true;
        await existing.save();
        updatedCount++;
      } else {
        await Subject.create({
          subjectCode: subData.subjectCode,
          name: subData.name,
          department: cseDept._id,
          course: btechCourse._id,
          semester: subData.semester,
          subjectType: subData.subjectType,
          electiveGroup: subData.electiveGroup || undefined,
          isActive: true,
        });
        createdCount++;
      }
    }

    console.log(`\n🎉 Curriculum Registration Complete!`);
    console.log(`   - Created: ${createdCount}`);
    console.log(`   - Updated: ${updatedCount}`);
    console.log(`   - Total Processed: ${createdCount + updatedCount}`);

    // Verify semester-wise totals
    for (let sem = 1; sem <= 8; sem++) {
      const count = await Subject.countDocuments({ semester: sem, department: cseDept._id });
      console.log(`   - Semester ${sem}: ${count} subjects`);
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Curriculum registration failed:', error);
    process.exit(1);
  }
};

registerCompleteCurriculum();
