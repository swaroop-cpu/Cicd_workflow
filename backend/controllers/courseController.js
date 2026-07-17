import Course from '../models/Course.js';
import Module from '../models/Module.js';
import Lesson from '../models/Lesson.js';
import Enrollment from '../models/Enrollment.js';
import Progress from '../models/Progress.js';
import Review from '../models/Review.js';

// @desc    Get all courses with filtering, search, pagination
// @route   GET /api/courses
// @access  Public
export const getCourses = async (req, res) => {
  try {
    const { search, category, difficulty, price, page = 1, limit = 12 } = req.query;

    const query = {};

    // Search filter
    if (search) {
      query.title = { $regex: search, $options: 'i' };
    }

    // Category filter
    if (category && category !== 'All') {
      query.category = category;
    }

    // Difficulty filter
    if (difficulty && difficulty !== 'All') {
      query.difficulty = difficulty;
    }

    // Price filter (Free vs Paid)
    if (price) {
      if (price === 'Free') {
        query.price = 0;
      } else if (price === 'Paid') {
        query.price = { $gt: 0 };
      }
    }

    // Admins can see unpublished courses, students only see published ones
    // We can handle this based on role or simple default isPublished = true
    if (!req.query.showAll || req.query.showAll === 'false') {
      query.isPublished = true;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Course.countDocuments(query);
    
    const courses = await Course.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      count: courses.length,
      totalPages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      totalCourses: total,
      courses,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get course by ID with curriculum populated
// @route   GET /api/courses/:id
// @access  Public
export const getCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    // Fetch modules and lessons
    const modules = await Module.find({ courseId: course._id }).sort({ order: 1 });
    const lessons = await Lesson.find({ courseId: course._id }).sort({ order: 1 });
    
    // Group lessons inside their modules
    const modulesWithLessons = modules.map(mod => {
      return {
        ...mod.toObject(),
        lessons: lessons.filter(les => les.moduleId.toString() === mod._id.toString()),
      };
    });

    // Fetch reviews
    const reviews = await Review.find({ courseId: course._id }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      course,
      modules: modulesWithLessons,
      reviews,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create course
// @route   POST /api/courses
// @access  Private/Admin
export const createCourse = async (req, res) => {
  try {
    const { title, description, thumbnail, duration, price, category, difficulty } = req.body;

    const course = await Course.create({
      title,
      description,
      thumbnail: thumbnail || 'https://via.placeholder.com/300x180.png?text=SkillForge+Course',
      duration: duration || 0,
      instructor: req.user._id,
      instructorName: req.user.name,
      price: price || 0,
      category,
      difficulty: difficulty || 'Beginner',
      isPublished: false, // Draft by default
    });

    res.status(201).json({ success: true, course });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update course
// @route   PUT /api/courses/:id
// @access  Private/Admin
export const updateCourse = async (req, res) => {
  try {
    let course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    // Check ownership if needed (or let any admin modify)
    course = await Course.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({ success: true, course });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete course
// @route   DELETE /api/courses/:id
// @access  Private/Admin
export const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    // Clean up related Modules, Lessons, Enrollments, Progress, Reviews, etc.
    await Lesson.deleteMany({ courseId: course._id });
    await Module.deleteMany({ courseId: course._id });
    await Enrollment.deleteMany({ courseId: course._id });
    await Progress.deleteMany({ courseId: course._id });
    await Review.deleteMany({ courseId: course._id });
    await Course.findByIdAndDelete(req.params.id);

    res.status(200).json({ success: true, message: 'Course deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Enroll in course
// @route   POST /api/courses/:id/enroll
// @access  Private
export const enrollInCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    // Check if already enrolled
    const alreadyEnrolled = await Enrollment.findOne({
      userId: req.user._id,
      courseId: course._id,
    });

    if (alreadyEnrolled) {
      return res.status(400).json({ success: false, message: 'Already enrolled in this course' });
    }

    // Create enrollment
    await Enrollment.create({
      userId: req.user._id,
      courseId: course._id,
    });

    // Initialize progress record
    await Progress.create({
      userId: req.user._id,
      courseId: course._id,
      completedLessons: [],
      progressPercentage: 0,
    });

    res.status(200).json({ success: true, message: 'Enrolled successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Add rating and review
// @route   POST /api/courses/:id/review
// @access  Private
export const addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const courseId = req.params.id;

    if (!rating || !comment) {
      return res.status(400).json({ success: false, message: 'Please add a rating and comment' });
    }

    // Check if enrolled
    const isEnrolled = await Enrollment.findOne({ userId: req.user._id, courseId });
    if (!isEnrolled && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'You must be enrolled in the course to write a review' });
    }

    // Check if already reviewed
    const alreadyReviewed = await Review.findOne({ userId: req.user._id, courseId });
    if (alreadyReviewed) {
      return res.status(400).json({ success: false, message: 'You have already reviewed this course' });
    }

    const review = await Review.create({
      userId: req.user._id,
      userName: req.user.name,
      userImage: req.user.profileImage,
      courseId,
      rating: Number(rating),
      comment,
    });

    // Update course average rating
    const reviews = await Review.find({ courseId });
    const avgRating = reviews.reduce((acc, item) => item.rating + acc, 0) / reviews.length;

    await Course.findByIdAndUpdate(courseId, {
      rating: parseFloat(avgRating.toFixed(1)),
      reviewsCount: reviews.length,
    });

    res.status(201).json({ success: true, review });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// --- Module Management ---

export const createModule = async (req, res) => {
  try {
    const { title, order } = req.body;
    const courseId = req.params.courseId;

    const mod = await Module.create({
      title,
      courseId,
      order: order || 0,
    });

    res.status(201).json({ success: true, module: mod });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateModule = async (req, res) => {
  try {
    const mod = await Module.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!mod) return res.status(404).json({ success: false, message: 'Module not found' });
    res.status(200).json({ success: true, module: mod });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteModule = async (req, res) => {
  try {
    const mod = await Module.findById(req.params.id);
    if (!mod) return res.status(404).json({ success: false, message: 'Module not found' });

    // Delete lessons under this module
    await Lesson.deleteMany({ moduleId: mod._id });
    await Module.findByIdAndDelete(req.params.id);

    res.status(200).json({ success: true, message: 'Module and its lessons deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// --- Lesson Management ---

export const createLesson = async (req, res) => {
  try {
    const { title, videoUrl, pdfUrl, order, moduleId } = req.body;
    const courseId = req.params.courseId;

    const lesson = await Lesson.create({
      title,
      videoUrl,
      pdfUrl: pdfUrl || '',
      order: order || 0,
      moduleId,
      courseId,
    });

    res.status(201).json({ success: true, lesson });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateLesson = async (req, res) => {
  try {
    const lesson = await Lesson.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!lesson) return res.status(404).json({ success: false, message: 'Lesson not found' });
    res.status(200).json({ success: true, lesson });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteLesson = async (req, res) => {
  try {
    const lesson = await Lesson.findById(req.params.id);
    if (!lesson) return res.status(404).json({ success: false, message: 'Lesson not found' });

    await Lesson.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Lesson deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
