// server/seed.js
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import 'dotenv/config';

import User from './models/User.js';
import Course from './models/Course.js';
import Enrollment from './models/Enrollment.js';
import Discussion from './models/Discussion.js';
import Reply from './models/Reply.js';
import Note from './models/Note.js';

const seedDatabase = async () => {
  console.log('Connecting to MongoDB...');
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('MongoDB connected.');

  try {
    console.log('Clearing existing data...');
    await User.deleteMany({});
    await Course.deleteMany({});
    await Enrollment.deleteMany({});
    await Discussion.deleteMany({});
    await Reply.deleteMany({});
    await Note.deleteMany({});
    console.log('Data cleared.');

    console.log('Seeding new data...');

    // Create Users
    const instructorPassword = await bcrypt.hash('password123', 10);
    const studentPassword = await bcrypt.hash('password123', 10);

    const instructor = await User.create({
      fullName: 'Dr. Evelyn Reed',
      username: 'evelynreed',
      email: 'instructor@example.com',
      password: instructorPassword,
      role: 'instructor',
      bio: 'Professor of Computer Science with a passion for AI.',
    });

    const student = await User.create({
      fullName: 'Alex Johnson',
      username: 'alexj',
      email: 'student@example.com',
      password: studentPassword,
      role: 'student',
      bio: 'Eager to learn about web development and machine learning.',
    });

    // Create Courses
    const course1 = await Course.create({
      title: 'Introduction to Machine Learning',
      description: 'Learn the fundamentals of ML, including supervised and unsupervised learning, and build your first models.',
      instructorId: instructor._id,
      category: 'Data Science',
    });

    const course2 = await Course.create({
      title: 'Advanced Full-Stack Web Development',
      description: 'Master the MERN stack and build complex, scalable web applications from scratch with React and Node.js.',
      instructorId: instructor._id,
      category: 'Web Development',
    });

    // Create Enrollments
    await Enrollment.create({
      studentId: student._id,
      courseId: course1._id,
      progress: 35,
    });
    
    await Enrollment.create({
      studentId: student._id,
      courseId: course2._id,
      progress: 10,
    });

    // Create Notes
    await Note.create({
        courseId: course1._id,
        uploadedBy: instructor._id,
        title: 'Week 1: Regression Models',
        fileName: 'week1_notes.pdf',
        fileUrl: '#',
        fileSize: '2.3 MB',
    });

    // Create Discussions and Replies
    const discussion1 = await Discussion.create({
      courseId: course1._id,
      authorId: student._id,
      title: 'Question about linear regression assumptions',
      content: 'In the lecture notes, it mentions that linear regression has several key assumptions. Can someone elaborate on the "homoscedasticity" part? I\'m finding it a bit confusing.',
    });

    await Reply.create({
      discussionId: discussion1._id,
      authorId: instructor._id,
      content: 'Great question, Alex! Homoscedasticity simply means that the variance of the errors is constant across all levels of the independent variables. If you plot the residuals, you should see a random, cloud-like pattern, not a funnel shape.',
    });

    console.log('Database seeded successfully! ✅');
    console.log('\n--- Login Credentials ---');
    console.log('Instructor Email: instructor@example.com');
    console.log('Student Email: student@example.com');
    console.log('Password (for both): password123');
    console.log('-------------------------');

  } catch (error) {
    console.error('Failed to seed database:', error);
  } finally {
    await mongoose.connection.close();
    console.log('MongoDB connection closed.');
  }
};

seedDatabase();