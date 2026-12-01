import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Student from './src/models/Student.js';
import User from './src/models/User.js';
import Invitation from './src/models/Invitation.js';
import { generateSecureToken, hashToken } from './src/utils/token.js';

dotenv.config();

const generateTokenForSTU1002 = async () => {
  await mongoose.connect(process.env.MONGODB_URI, { dbName: 'ccms' });

  const student = await Student.findOne({ studentId: 'STU1002' });
  if (!student) {
    console.error('❌ Student STU1002 not found');
    process.exit(1);
  }

  const user = await User.findById(student.userId);
  if (!user) {
    console.error('❌ Associated user not found');
    process.exit(1);
  }

  console.log(`👤 Found Student: ${student.fullName} (${student.studentId})`);
  console.log(`🔑 Found User: ${user.email} [Status: ${user.accountStatus}]`);

  // Invalidate previous unused activation tokens
  await Invitation.updateMany(
    { userId: user._id, type: 'activation', used: false },
    { $set: { used: true, usedAt: new Date() } }
  );

  const rawToken = generateSecureToken();
  const tokenHash = hashToken(rawToken);

  await Invitation.create({
    userId: user._id,
    type: 'activation',
    tokenHash,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days expiry
    requestedFrom: {
      ipAddress: '127.0.0.1',
      userAgent: 'Admin-CLI',
    },
  });

  console.log('✅ Activation token generated successfully.');
  console.log(`🔗 Development Activation Link: http://localhost:3000/activate?token=${rawToken}`);
  console.log('⏳ Token Expiration: 7 Days');
  console.log('🔒 Account remains pending_activation until completed.');

  process.exit(0);
};

generateTokenForSTU1002();
