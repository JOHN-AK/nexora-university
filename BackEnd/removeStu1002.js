import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Student from './src/models/Student.js';
import User from './src/models/User.js';
import Invitation from './src/models/Invitation.js';
import StudentActivationLog from './src/models/StudentActivationLog.js';
import fs from 'fs';
import path from 'path';

dotenv.config();

const exportAndRemoveSTU1002 = async () => {
  await mongoose.connect(process.env.MONGODB_URI, { dbName: 'ccms' });

  const studentId = '6af21ef104d128df640ff845';
  const userId = '6af21ef104d128df640ff846';

  const student = await Student.findById(studentId).lean();
  const user = await User.findById(userId).lean();
  const invitations = await Invitation.find({ userId: new mongoose.Types.ObjectId(userId) }).lean();
  const logs = await StudentActivationLog.find({ student: new mongoose.Types.ObjectId(studentId) }).lean();

  if (!student) {
    console.error('❌ Student STU1002 not found in database.');
    process.exit(1);
  }

  const backupDir = path.join(process.cwd(), 'backup_stu1002');
  if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir, { recursive: true });
  }

  // Sanitize sensitive credentials before backup
  const sanitizedInvitations = invitations.map(inv => ({
    ...inv,
    tokenHash: '[REDACTED_HASH]',
  }));

  const backupData = {
    exportedAt: new Date().toISOString(),
    student,
    user: {
      ...user,
      password: '[REDACTED_PASSWORD]',
    },
    invitations: sanitizedInvitations,
    logs,
  };

  const backupFilePath = path.join(backupDir, 'stu1002_backup.json');
  fs.writeFileSync(backupFilePath, JSON.stringify(backupData, null, 2), 'utf-8');
  console.log(`📦 Targeted backup created successfully at: ${backupFilePath}`);

  // Perform targeted deletion
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    await Student.findByIdAndDelete(studentId, { session });
    await User.findByIdAndDelete(userId, { session });
    await Invitation.deleteMany({ userId: new mongoose.Types.ObjectId(userId) }, { session });
    await StudentActivationLog.deleteMany({ student: new mongoose.Types.ObjectId(studentId) }, { session });

    await session.commitTransaction();
    session.endSession();

    console.log('✅ Successfully removed STU1002 student, user, invitations, and logs from ccms database.');
    console.log('🔒 Existing token, account status, and quota preserved until now, then permanently cleaned up per instructions.');
    process.exit(0);
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }
    session.endSession();
    console.error('❌ Deletion failed:', error);
    process.exit(1);
  }
};

exportAndRemoveSTU1002();
