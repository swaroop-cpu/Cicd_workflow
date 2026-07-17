import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Course from './models/Course.js';
import Module from './models/Module.js';
import Lesson from './models/Lesson.js';
import Enrollment from './models/Enrollment.js';
import Progress from './models/Progress.js';
import Certificate from './models/Certificate.js';
import Review from './models/Review.js';
import Notification from './models/Notification.js';

dotenv.config();

const sampleVideos = [
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
];

const seedData = async () => {
  try {
    console.log('Connecting to database...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/skillforge');
    console.log('Connected to database. Cleansing existing tables...');

    // Clear DB
    await User.deleteMany();
    await Course.deleteMany();
    await Module.deleteMany();
    await Lesson.deleteMany();
    await Enrollment.deleteMany();
    await Progress.deleteMany();
    await Certificate.deleteMany();
    await Review.deleteMany();
    await Notification.deleteMany();

    console.log('Tables cleansed. Seeding users...');

    // Create Admin
    const admin = await User.create({
      name: 'Swaroop Kumar',
      email: 'admin@skillforge.com',
      password: 'admin123',
      phone: '+919876543210',
      role: 'admin',
      profileImage: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&q=80',
      isVerified: true,
    });

    // Create Student
    const student = await User.create({
      name: 'John Student',
      email: 'student@skillforge.com',
      password: 'student123',
      phone: '+919998887776',
      role: 'student',
      profileImage: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&q=80',
      isVerified: true,
    });

    console.log('Users seeded. Creating courses...');

    // 1. MERN Course
    const mernCourse = await Course.create({
      title: 'MERN Stack Development',
      description: 'Master fullstack development building modern websites using React, Node.js, Express, and MongoDB.',
      thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=600&q=80',
      duration: 36,
      instructor: admin._id,
      instructorName: admin.name,
      price: 499,
      category: 'MERN Stack',
      difficulty: 'Beginner',
      rating: 4.8,
      reviewsCount: 1,
      isPublished: true,
    });

    // Modules for MERN
    const mernMod1 = await Module.create({
      title: 'Section 1: Introduction to MERN',
      courseId: mernCourse._id,
      order: 1,
    });

    const mernMod2 = await Module.create({
      title: 'Section 2: Frontend with React',
      courseId: mernCourse._id,
      order: 2,
    });

    // Lessons for MERN
    const mernLes1 = await Lesson.create({
      title: '1. Welcome to the Course',
      videoUrl: sampleVideos[0],
      pdfUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      order: 1,
      moduleId: mernMod1._id,
      courseId: mernCourse._id,
    });

    const mernLes2 = await Lesson.create({
      title: '2. MERN Stack Architecture Overview',
      videoUrl: sampleVideos[1],
      order: 2,
      moduleId: mernMod1._id,
      courseId: mernCourse._id,
    });

    const mernLes3 = await Lesson.create({
      title: '3. React Components & Props',
      videoUrl: sampleVideos[2],
      order: 3,
      moduleId: mernMod2._id,
      courseId: mernCourse._id,
    });

    const mernLes4 = await Lesson.create({
      title: '4. React State & Event Listeners',
      videoUrl: sampleVideos[3],
      order: 4,
      moduleId: mernMod2._id,
      courseId: mernCourse._id,
    });

    // 2. Python Course
    const pythonCourse = await Course.create({
      title: 'Python Programming Masterclass',
      description: 'Go from absolute beginner to writing complex automation scripts and data analyses in Python.',
      thumbnail: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=600&q=80',
      duration: 30,
      instructor: admin._id,
      instructorName: admin.name,
      price: 399,
      category: 'Python',
      difficulty: 'Intermediate',
      rating: 5.0,
      reviewsCount: 0,
      isPublished: true,
    });

    const pyMod1 = await Module.create({
      title: 'Section 1: Basic Syntaxes',
      courseId: pythonCourse._id,
      order: 1,
    });

    await Lesson.create({
      title: '1. Installing Python & VSCode',
      videoUrl: sampleVideos[0],
      order: 1,
      moduleId: pyMod1._id,
      courseId: pythonCourse._id,
    });

    await Lesson.create({
      title: '2. Declaring Variables & Types',
      videoUrl: sampleVideos[1],
      order: 2,
      moduleId: pyMod1._id,
      courseId: pythonCourse._id,
    });

    // 3. DevOps Course
    const devopsCourse = await Course.create({
      title: 'DevOps & Kubernetes Masterclass',
      description: 'Master CI/CD pipelines, Docker virtualization, and Kubernetes orchestration in the cloud.',
      thumbnail: 'https://images.unsplash.com/photo-1618401471353-b98aedd07871?w=600&q=80',
      duration: 24,
      instructor: admin._id,
      instructorName: admin.name,
      price: 599,
      category: 'DevOps',
      difficulty: 'Advanced',
      rating: 4.5,
      reviewsCount: 0,
      isPublished: true,
    });

    const devopsMod1 = await Module.create({
      title: 'Section 1: Docker Basics',
      courseId: devopsCourse._id,
      order: 1,
    });

    await Lesson.create({
      title: '1. What is Docker Containerization?',
      videoUrl: sampleVideos[2],
      order: 1,
      moduleId: devopsMod1._id,
      courseId: devopsCourse._id,
    });

    // Seed a review on MERN Stack course
    await Review.create({
      userId: student._id,
      userName: student.name,
      userImage: student.profileImage,
      courseId: mernCourse._id,
      rating: 5,
      comment: 'Absolutely amazing! The video sequential lock structure really helped me stay focused and learn step-by-step.',
    });

    // Enroll student in MERN stack course
    await Enrollment.create({
      userId: student._id,
      courseId: mernCourse._id,
    });

    // Initialize progress for student
    await Progress.create({
      userId: student._id,
      courseId: mernCourse._id,
      completedLessons: [mernLes1._id], // Complete first lesson so 2nd is unlocked by default!
      lastWatched: mernLes1._id,
      progressPercentage: 25, // 1 out of 4 lessons
    });

    // Welcome notification
    await Notification.create({
      userId: student._id,
      title: 'Welcome to SkillForge Academy!',
      message: 'Explore courses, track your learning journey, and earn certificates.',
    });

    console.log('=========================================');
    console.log('Database seeded successfully!');
    console.log('-----------------------------------------');
    console.log('Login credentials for testing:');
    console.log('1. Admin: admin@skillforge.com / admin123');
    console.log('2. Student: student@skillforge.com / student123');
    console.log('=========================================');

    mongoose.connection.close();
  } catch (err) {
    console.error('Seeding Error:', err.message);
    process.exit(1);
  }
};

seedData();
