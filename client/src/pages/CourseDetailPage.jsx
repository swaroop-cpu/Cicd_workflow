import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Container,
  Grid,
  Typography,
  Button,
  Card,
  CardContent,
  Box,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Divider,
  Rating,
  TextField,
  Avatar,
  CircularProgress,
  useTheme,
} from '@mui/material';
import {
  ExpandMore,
  PlayCircleOutlined,
  Lock,
  MenuBook,
  QueryBuilder,
  WorkspacePremium,
  School,
} from '@mui/icons-material';
import ReactPlayer from 'react-player';
import Swal from 'sweetalert2';
import { fetchCourseDetails, enrollCourse, addCourseReview, fetchEnrolledCourses, clearActiveCourse } from '../redux/slices/courseSlice';

export const CourseDetailPage = () => {
  const theme = useTheme();
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user } = useSelector((state) => state.auth);
  const { activeCourse, activeModules, activeReviews, enrolledCourses, isLoading } = useSelector((state) => state.courses);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  useEffect(() => {
    dispatch(fetchCourseDetails(id));
    if (user) {
      dispatch(fetchEnrolledCourses());
    }
    return () => {
      dispatch(clearActiveCourse());
    };
  }, [id, user, dispatch]);

  const isEnrolled = enrolledCourses.some((course) => course._id === id);

  const handleEnrollClick = async () => {
    if (!user) {
      Swal.fire({
        icon: 'info',
        title: 'Authentication Required',
        text: 'Please log in or register to enroll in courses.',
        showCancelButton: true,
        confirmButtonText: 'Login Now',
        cancelButtonText: 'Cancel',
      }).then((result) => {
        if (result.isConfirmed) {
          navigate('/login');
        }
      });
      return;
    }

    try {
      const resultAction = await dispatch(enrollCourse(id));
      if (enrollCourse.fulfilled.match(resultAction)) {
        Swal.fire({
          icon: 'success',
          title: 'Enrollment Successful!',
          text: 'Course added to your learning dashboard.',
          showConfirmButton: true,
          confirmButtonText: 'Start Learning',
        }).then(() => {
          navigate(`/learning/${id}`);
        });
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Enrollment Failed',
          text: resultAction.payload || 'Failed to enroll',
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewComment.trim()) {
      return;
    }

    setIsSubmittingReview(true);
    try {
      const resultAction = await dispatch(
        addCourseReview({ courseId: id, rating: reviewRating, comment: reviewComment })
      );

      if (addCourseReview.fulfilled.match(resultAction)) {
        Swal.fire({
          icon: 'success',
          title: 'Review Added!',
          text: 'Thank you for your feedback.',
          timer: 1500,
          showConfirmButton: false,
        });
        setReviewComment('');
        // Reload details to show new review & update rating averages
        dispatch(fetchCourseDetails(id));
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Failed to Add Review',
          text: resultAction.payload || 'Double review or not allowed.',
        });
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmittingReview(false);
    }
  };

  if (isLoading || !activeCourse) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  // Preview video URL (default first lesson if available, or static fallbacks)
  const previewUrl = activeModules?.[0]?.lessons?.[0]?.videoUrl || 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';

  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      <Grid container spacing={5}>
        {/* Course Core Details Left Side */}
        <Grid item xs={12} md={8} sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <Box>
            <Typography variant="h3" fontWeight="800" sx={{ mb: 2 }}>
              {activeCourse.title}
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ fontSize: '1.1rem', mb: 3 }}>
              {activeCourse.description}
            </Typography>

            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3, color: 'text.secondary' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <Rating value={activeCourse.rating || 0} readOnly precision={0.1} />
                <Typography variant="body2" fontWeight="bold" sx={{ color: 'text.primary', ml: 0.5 }}>
                  {activeCourse.rating || 0}
                </Typography>
                <Typography variant="caption">({activeCourse.reviewsCount || 0} ratings)</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <QueryBuilder fontSize="small" />
                <Typography variant="body2">{activeCourse.duration} Hours Course</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <School fontSize="small" />
                <Typography variant="body2">{activeCourse.difficulty}</Typography>
              </Box>
            </Box>

            <Typography variant="body2" sx={{ mt: 2 }} color="text.secondary">
              Created by <span style={{ fontWeight: 'bold', color: theme.palette.primary.main }}>{activeCourse.instructorName}</span>
            </Typography>
          </Box>

          <Divider />

          {/* Curriculum */}
          <Box>
            <Typography variant="h5" fontWeight="bold" sx={{ mb: 3 }}>
              Course Curriculum
            </Typography>

            {activeModules.length === 0 ? (
              <Typography color="text.secondary">Curriculum is being prepared. Check back shortly.</Typography>
            ) : (
              activeModules.map((mod, index) => (
                <Accordion key={mod._id} defaultExpanded={index === 0} sx={{ mb: 1, border: '1px solid rgba(0,0,0,0.05)', boxShadow: 'none' }}>
                  <AccordionSummary expandMoreIcon={<ExpandMore />}>
                    <Box sx={{ display: 'flex', flexGrow: 1, justifyContent: 'space-between', alignItems: 'center', pr: 2 }}>
                      <Typography fontWeight="bold">{mod.title}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {mod.lessons?.length || 0} lessons
                      </Typography>
                    </Box>
                  </AccordionSummary>
                  <AccordionDetails sx={{ p: 0 }}>
                    {mod.lessons?.map((les, lIndex) => (
                      <Box
                        key={les._id}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          px: 3,
                          py: 2,
                          borderTop: '1px solid rgba(0,0,0,0.05)',
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <PlayCircleOutlined fontSize="small" color="primary" />
                          <Typography variant="body2">{les.title}</Typography>
                        </Box>
                        {/* Preview vs Locked logic: first lesson is free preview. Others locked unless enrolled. */}
                        {isEnrolled || (index === 0 && lIndex === 0) ? (
                          <Typography variant="caption" color="success.main" fontWeight="bold">
                            Preview/Watch
                          </Typography>
                        ) : (
                          <Lock fontSize="small" sx={{ color: 'text.secondary' }} />
                        )}
                      </Box>
                    ))}
                  </AccordionDetails>
                </Accordion>
              ))
            )}
          </Box>

          <Divider />

          {/* Reviews & Leave review feedback */}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <Typography variant="h5" fontWeight="bold">
              Student Reviews
            </Typography>

            {isEnrolled && (
              <Card component="form" onSubmit={handleReviewSubmit} sx={{ p: 3, bg: 'rgba(0,0,0,0.01)', border: '1px dashed rgba(0,0,0,0.1)' }}>
                <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                  Write a Course Review
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                  <Typography variant="body2">Rating:</Typography>
                  <Rating
                    value={reviewRating}
                    onChange={(event, newValue) => {
                      setReviewRating(newValue);
                    }}
                  />
                </Box>
                <TextField
                  placeholder="Share your thoughts about this course..."
                  multiline
                  rows={3}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  fullWidth
                  required
                  sx={{ mb: 2 }}
                />
                <Button type="submit" variant="contained" disabled={isSubmittingReview}>
                  {isSubmittingReview ? 'Submitting...' : 'Post Review'}
                </Button>
              </Card>
            )}

            {/* List Reviews */}
            {activeReviews.length === 0 ? (
              <Typography color="text.secondary">No reviews posted yet. Be the first to share your learning experience!</Typography>
            ) : (
              activeReviews.map((rev) => (
                <Box key={rev._id} sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
                  <Avatar src={rev.userImage}>{rev.userName.charAt(0).toUpperCase()}</Avatar>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                    <Typography variant="subtitle2" fontWeight="bold">
                      {rev.userName}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Rating value={rev.rating} readOnly size="small" />
                      <Typography variant="caption" color="text.secondary">
                        {new Date(rev.createdAt).toLocaleDateString()}
                      </Typography>
                    </Box>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                      {rev.comment}
                    </Typography>
                  </Box>
                </Box>
              ))
            )}
          </Box>
        </Grid>

        {/* Enroll Purchase Widget Right Side */}
        <Grid item xs={12} md={4}>
          <Card sx={{ position: 'sticky', top: 100, overflow: 'hidden', background: theme.palette.background.glass }}>
            {/* Player Preview */}
            <Box sx={{ width: '100%', height: 200, position: 'relative' }}>
              <ReactPlayer url={previewUrl} width="100%" height="100%" controls light />
            </Box>

            <CardContent sx={{ p: 4, display: 'flex', flexDirection: 'column', gap: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <Typography variant="h4" fontWeight="bold">
                  {activeCourse.price === 0 ? 'Free' : `₹${activeCourse.price}`}
                </Typography>
                {activeCourse.price > 0 && (
                  <Typography variant="body2" color="text.secondary" sx={{ textDecoration: 'line-through' }}>
                    ₹{activeCourse.price * 2}
                  </Typography>
                )}
              </Box>

              {isEnrolled ? (
                <Button
                  component={Link}
                  to={`/learning/${activeCourse._id}`}
                  variant="contained"
                  fullWidth
                  size="large"
                  sx={{ py: 1.5, background: 'linear-gradient(135deg, #22C55E 0%, #06B6D4 100%)', color: 'white' }}
                >
                  Continue Learning
                </Button>
              ) : (
                <Button onClick={handleEnrollClick} variant="contained" fullWidth size="large" sx={{ py: 1.5 }}>
                  Enroll Now
                </Button>
              )}

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, pt: 2, borderTop: '1px solid rgba(0,0,0,0.05)' }}>
                <Typography variant="subtitle2" fontWeight="bold">
                  This course includes:
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, color: 'text.secondary' }}>
                  <MenuBook fontSize="small" />
                  <Typography variant="body2">Syllabus Curriculum Modules</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, color: 'text.secondary' }}>
                  <WorkspacePremium fontSize="small" />
                  <Typography variant="body2">Verifiable Certification of Completion</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default CourseDetailPage;
