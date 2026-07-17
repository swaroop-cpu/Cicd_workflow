import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import {
  Container,
  Grid,
  Typography,
  Card,
  CardContent,
  CardMedia,
  Button,
  LinearProgress,
  Box,
  Avatar,
  Divider,
  useTheme,
} from '@mui/material';
import {
  School,
  AccessTime,
  EmojiEvents,
  TrendingUp,
  PlayArrow,
  WorkspacePremium,
} from '@mui/icons-material';
import { fetchEnrolledCourses, fetchWishlist } from '../redux/slices/courseSlice';
import axios from 'axios';

export const StudentDashboard = () => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user } = useSelector((state) => state.auth);
  const { enrolledCourses } = useSelector((state) => state.courses);

  const [certificates, setCertificates] = React.useState([]);

  useEffect(() => {
    dispatch(fetchEnrolledCourses());
    dispatch(fetchWishlist());

    const getCerts = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:5000/api/users/certificates', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.data.success) {
          setCertificates(res.data.certificates);
        }
      } catch (err) {
        console.error(err);
      }
    };
    getCerts();
  }, [dispatch]);

  // Find "Continue Learning" course: first course with progress > 0 and < 100, or the first enrolled course
  const continueCourse =
    enrolledCourses.find((c) => c.progressPercentage > 0 && c.progressPercentage < 100) ||
    enrolledCourses[0];

  // Calculate learning hours based on progress percentage and total course duration
  const totalHoursLearned = enrolledCourses.reduce((acc, c) => {
    return acc + parseFloat(((c.progressPercentage / 100) * c.duration).toFixed(1));
  }, 0);

  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      {/* Header Greeting */}
      <Box sx={{ mb: 5, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
        <Box>
          <Typography variant="h3" fontWeight="800">
            Welcome back, {user?.name || 'Student'}!
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Keep learning, keep growing. Your daily learning streak is active!
          </Typography>
        </Box>
        <Button
          component={Link}
          to="/courses"
          variant="contained"
          sx={{
            background: 'linear-gradient(135deg, #2563EB 0%, #7C3AED 100%)',
            color: 'white',
          }}
        >
          Explore More Courses
        </Button>
      </Box>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 5 }}>
        {[
          { label: 'Enrolled Courses', count: enrolledCourses.length, icon: <School color="primary" /> },
          { label: 'Hours Learned', count: totalHoursLearned, icon: <AccessTime color="secondary" /> },
          { label: 'Certificates', count: certificates.length, icon: <EmojiEvents color="warning" /> },
          { label: 'Current Streak', count: '7 Days', icon: <TrendingUp color="success" /> },
        ].map((stat, i) => (
          <Grid item xs={12} sm={6} md={3} key={i}>
            <Card sx={{ background: theme.palette.background.glass }}>
              <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2.5 }}>
                <Box sx={{ p: 1.5, borderRadius: '50%', bg: 'rgba(0,0,0,0.03)', display: 'flex' }}>
                  {stat.icon}
                </Box>
                <Box>
                  <Typography variant="h4" fontWeight="bold">
                    {stat.count}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {stat.label}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={4}>
        {/* Left Area: Enrolled Courses & Certificates */}
        <Grid item xs={12} md={8} sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {/* Continue Learning card */}
          {continueCourse && (
            <Card sx={{ background: 'linear-gradient(135deg, rgba(37,99,235,0.05) 0%, rgba(124,58,237,0.05) 100%)', border: '1px solid', borderColor: theme.palette.primary.light }}>
              <CardContent sx={{ p: { xs: 3, md: 4 } }}>
                <Typography variant="subtitle2" color="primary" fontWeight="bold" sx={{ textTransform: 'uppercase', mb: 2 }}>
                  Continue Learning
                </Typography>
                <Grid container spacing={3} alignItems="center">
                  <Grid item xs={12} sm={4}>
                    <CardMedia
                      component="img"
                      image={continueCourse.thumbnail || 'https://via.placeholder.com/200x120.png'}
                      alt={continueCourse.title}
                      sx={{ borderRadius: 3 }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={8} sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                    <Typography variant="h5" fontWeight="bold">
                      {continueCourse.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Instructor: {continueCourse.instructorName}
                    </Typography>
                    <Box sx={{ mt: 1 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                        <Typography variant="caption" color="text.secondary">
                          Course Progress
                        </Typography>
                        <Typography variant="caption" fontWeight="bold">
                          {continueCourse.progressPercentage}%
                        </Typography>
                      </Box>
                      <LinearProgress variant="determinate" value={continueCourse.progressPercentage} sx={{ height: 8, borderRadius: 4 }} />
                    </Box>
                    <Button
                      component={Link}
                      to={`/learning/${continueCourse._id}`}
                      variant="contained"
                      startIcon={<PlayArrow />}
                      sx={{ alignSelf: 'flex-start', mt: 1 }}
                    >
                      Resume Learning
                    </Button>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          )}

          {/* Enrolled Courses List */}
          <Box>
            <Typography variant="h5" fontWeight="bold" sx={{ mb: 3 }}>
              My Courses
            </Typography>
            {enrolledCourses.length === 0 ? (
              <Card sx={{ p: 4, textAlign: 'center', background: theme.palette.background.glass }}>
                <Typography color="text.secondary" gutterBottom>
                  You haven't enrolled in any courses yet.
                </Typography>
                <Button component={Link} to="/courses" variant="outlined" sx={{ mt: 2 }}>
                  Browse Course Catalog
                </Button>
              </Card>
            ) : (
              <Grid container spacing={3}>
                {enrolledCourses.map((course) => (
                  <Grid item xs={12} sm={6} key={course._id}>
                    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                      <CardMedia
                        component="img"
                        height="140"
                        image={course.thumbnail || 'https://via.placeholder.com/300x160.png'}
                        alt={course.title}
                      />
                      <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                        <Typography variant="h6" fontWeight="bold">
                          {course.title}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Instructor: {course.instructorName}
                        </Typography>

                        <Box sx={{ mt: 'auto', pt: 2 }}>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                            <Typography variant="caption" color="text.secondary">
                              Progress
                            </Typography>
                            <Typography variant="caption" fontWeight="bold">
                              {course.progressPercentage}%
                            </Typography>
                          </Box>
                          <LinearProgress variant="determinate" value={course.progressPercentage} sx={{ height: 6, borderRadius: 3 }} />
                          <Button
                            component={Link}
                            to={`/learning/${course._id}`}
                            variant="outlined"
                            fullWidth
                            size="small"
                            sx={{ mt: 2 }}
                          >
                            {course.progressPercentage === 100 ? 'Review Course' : 'Continue Study'}
                          </Button>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}
          </Box>
        </Grid>

        {/* Right Area: Certificates & Activities */}
        <Grid item xs={12} md={4} sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {/* Certificate Block */}
          <Box>
            <Typography variant="h5" fontWeight="bold" sx={{ mb: 3 }}>
              My Certificates
            </Typography>
            {certificates.length === 0 ? (
              <Card sx={{ p: 3, textAlign: 'center', background: theme.palette.background.glass }}>
                <WorkspacePremium fontSize="large" sx={{ color: 'text.secondary', opacity: 0.5, mb: 1 }} />
                <Typography variant="body2" color="text.secondary">
                  Complete 100% of any course curriculum to unlock your certificate here!
                </Typography>
              </Card>
            ) : (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {certificates.map((cert) => (
                  <Card key={cert._id} sx={{ background: theme.palette.background.glass, borderLeft: '4px solid #22C55E' }}>
                    <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      <Typography variant="subtitle2" fontWeight="bold">
                        {cert.courseId?.title || 'Course Certificate'}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" display="block">
                        Issued on: {new Date(cert.issueDate).toLocaleDateString()}
                      </Typography>
                      <Button
                        component={Link}
                        to={`/certificate/${cert.certificateId}`}
                        variant="text"
                        size="small"
                        sx={{ alignSelf: 'flex-start', p: 0, minWidth: 'auto', mt: 1 }}
                      >
                        View Certificate
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </Box>
            )}
          </Box>

          {/* Activity Feed */}
          <Box>
            <Typography variant="h5" fontWeight="bold" sx={{ mb: 3 }}>
              Recent Activity
            </Typography>
            <Card sx={{ p: 3, background: theme.palette.background.glass }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {[
                  { text: 'Completed MERN Stack Setup', time: '2 hours ago' },
                  { text: 'Joined SkillForge Academy', time: '1 day ago' },
                  { text: 'Updated profile details', time: '1 day ago' },
                ].map((act, idx) => (
                  <Box key={idx} sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                    <Typography variant="body2" fontWeight="bold">
                      {act.text}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {act.time}
                    </Typography>
                    {idx < 2 && <Divider sx={{ mt: 1 }} />}
                  </Box>
                ))}
              </Box>
            </Card>
          </Box>
        </Grid>
      </Grid>
    </Container>
  );
};

export default StudentDashboard;
