import Progress from '../models/Progress.js';
import Lesson from '../models/Lesson.js';
import Course from '../models/Course.js';
import Certificate from '../models/Certificate.js';
import Notification from '../models/Notification.js';

// Helper to generate a unique certificate ID
const generateCertificateId = () => {
  return 'CERT-' + Math.floor(100000 + Math.random() * 900000) + '-' + Date.now().toString().slice(-4);
};

// @desc    Get progress details for a course
// @route   GET /api/progress/:courseId
// @access  Private
export const getProgress = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user._id;

    let progress = await Progress.findOne({ userId, courseId });
    if (!progress) {
      // Auto-create progress if enrolled but progress doesn't exist
      progress = await Progress.create({
        userId,
        courseId,
        completedLessons: [],
        progressPercentage: 0,
      });
    }

    // Get sorted lessons for this course to help frontend resolve locks
    const lessons = await Lesson.find({ courseId }).sort({ order: 1 });

    res.status(200).json({
      success: true,
      progress: {
        completedLessons: progress.completedLessons,
        lastWatched: progress.lastWatched,
        progressPercentage: progress.progressPercentage,
      },
      lessons: lessons.map((les, index) => {
        // First lesson is always unlocked. Subsequent lessons are unlocked if previous is completed.
        let isLocked = false;
        if (index > 0) {
          const previousLessonId = lessons[index - 1]._id.toString();
          isLocked = !progress.completedLessons.includes(previousLessonId);
        }
        return {
          _id: les._id,
          title: les.title,
          videoUrl: les.videoUrl,
          pdfUrl: les.pdfUrl,
          order: les.order,
          moduleId: les.moduleId,
          isCompleted: progress.completedLessons.includes(les._id.toString()),
          isLocked,
        };
      }),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Mark lesson as completed & update progress / certificate
// @route   POST /api/progress/:courseId/complete-lesson
// @access  Private
export const completeLesson = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { lessonId } = req.body;
    const userId = req.user._id;

    if (!lessonId) {
      return res.status(400).json({ success: false, message: 'Please provide lessonId' });
    }

    // Find progress
    let progress = await Progress.findOne({ userId, courseId });
    if (!progress) {
      progress = await Progress.create({
        userId,
        courseId,
        completedLessons: [],
        progressPercentage: 0,
      });
    }

    // Add to completed lessons if not already present
    if (!progress.completedLessons.includes(lessonId)) {
      progress.completedLessons.push(lessonId);
    }

    progress.lastWatched = lessonId;

    // Recalculate percentage
    const totalLessonsCount = await Lesson.countDocuments({ courseId });
    if (totalLessonsCount > 0) {
      progress.progressPercentage = Math.round(
        (progress.completedLessons.length / totalLessonsCount) * 100
      );
    } else {
      progress.progressPercentage = 100;
    }

    await progress.save();

    // Check for certificate generation if 100% complete
    let certificate = null;
    if (progress.progressPercentage >= 100) {
      const existingCert = await Certificate.findOne({ userId, courseId });
      if (!existingCert) {
        const certId = generateCertificateId();
        certificate = await Certificate.create({
          userId,
          courseId,
          certificateId: certId,
          issueDate: new Date(),
        });

        // Get Course Info
        const course = await Course.findById(courseId);

        // Send a notification
        await Notification.create({
          userId,
          title: 'Certificate Earned!',
          message: `Congratulations! You completed '${course?.title || 'Course'}' and earned your Certificate.`,
        });
      } else {
        certificate = existingCert;
      }
    }

    // Get sorted lessons list with updated lock states
    const lessons = await Lesson.find({ courseId }).sort({ order: 1 });
    const formattedLessons = lessons.map((les, index) => {
      let isLocked = false;
      if (index > 0) {
        const previousLessonId = lessons[index - 1]._id.toString();
        isLocked = !progress.completedLessons.includes(previousLessonId);
      }
      return {
        _id: les._id,
        title: les.title,
        videoUrl: les.videoUrl,
        pdfUrl: les.pdfUrl,
        order: les.order,
        moduleId: les.moduleId,
        isCompleted: progress.completedLessons.includes(les._id.toString()),
        isLocked,
      };
    });

    res.status(200).json({
      success: true,
      message: 'Lesson completed successfully',
      progress: {
        completedLessons: progress.completedLessons,
        lastWatched: progress.lastWatched,
        progressPercentage: progress.progressPercentage,
      },
      lessons: formattedLessons,
      certificate,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
