import mongoose from 'mongoose';

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please add a course title'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Please add a description'],
    },
    thumbnail: {
      type: String,
      default: '',
    },
    duration: {
      type: Number,
      default: 0, // in hours
    },
    instructor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    instructorName: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: [true, 'Please add a course price'],
      default: 0,
    },
    category: {
      type: String,
      required: [true, 'Please select a category'],
      enum: ['MERN Stack', 'Python', 'DevOps', 'JavaScript', 'React', 'Node.js', 'Other'],
    },
    difficulty: {
      type: String,
      required: [true, 'Please select a difficulty level'],
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner',
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewsCount: {
      type: Number,
      default: 0,
    },
    isPublished: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const Course = mongoose.model('Course', courseSchema);
export default Course;
