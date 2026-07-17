import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Container,
  Grid,
  Typography,
  Card,
  CardContent,
  Button,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Avatar,
  IconButton,
  Chip,
  CircularProgress,
  useTheme,
} from '@mui/material';
import {
  People,
  School,
  PlayCircleFilled,
  AttachMoney,
  Edit,
  Delete,
  AddCircle,
  Visibility,
} from '@mui/icons-material';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import Swal from 'sweetalert2';
import axios from 'axios';

export const AdminDashboard = () => {
  const theme = useTheme();

  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [latestRegistrations, setLatestRegistrations] = useState([]);
  const [latestEnrollments, setLatestEnrollments] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [courses, setCourses] = useState([]);

  const fetchAdminStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };

      // Get dashboard metrics
      const statsRes = await axios.get('http://localhost:5000/api/admin/stats', config);
      if (statsRes.data.success) {
        setStats(statsRes.data.stats);
        setLatestRegistrations(statsRes.data.latestRegistrations);
        setLatestEnrollments(statsRes.data.latestEnrollments);
        setChartData(statsRes.data.chartData);
      }

      // Get all courses (including drafts)
      const coursesRes = await axios.get('http://localhost:5000/api/courses?showAll=true');
      if (coursesRes.data.success) {
        setCourses(coursesRes.data.courses);
      }
    } catch (err) {
      console.error(err);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Failed to retrieve admin dashboard stats.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminStats();
  }, []);

  const handleDeleteCourse = async (courseId) => {
    Swal.fire({
      title: 'Are you sure?',
      text: "This will delete the course curriculum, modules, lessons, and student progress! This cannot be undone.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#EF4444',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete it!',
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const token = localStorage.getItem('token');
          await axios.delete(`http://localhost:5000/api/courses/${courseId}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          Swal.fire('Deleted!', 'Course has been deleted.', 'success');
          fetchAdminStats();
        } catch (err) {
          Swal.fire('Error', err.response?.data?.message || 'Failed to delete course', 'error');
        }
      }
    });
  };

  const handleTogglePublish = async (course) => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.put(
        `http://localhost:5000/api/courses/${course._id}`,
        { isPublished: !course.isPublished },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.success) {
        Swal.fire({
          icon: 'success',
          title: res.data.course.isPublished ? 'Course Published' : 'Course Set to Draft',
          timer: 1000,
          showConfirmButton: false,
        });
        fetchAdminStats();
      }
    } catch (err) {
      Swal.fire('Error', 'Failed to toggle publication state', 'error');
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      {/* Page Title */}
      <Box sx={{ mb: 5, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
        <Box>
          <Typography variant="h3" fontWeight="800">
            Admin Portal
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage your online academy modules, monitor stats, and publish courses.
          </Typography>
        </Box>
        <Button
          component={Link}
          to="/admin/courses/new"
          variant="contained"
          startIcon={<AddCircle />}
          sx={{ background: 'linear-gradient(135deg, #2563EB 0%, #7C3AED 100%)', color: 'white' }}
        >
          Create Course
        </Button>
      </Box>

      {/* Metrics Grid */}
      <Grid container spacing={3} sx={{ mb: 5 }}>
        {[
          { label: 'Total Users', count: stats?.totalUsers || 0, icon: <People color="primary" /> },
          { label: 'Total Courses', count: stats?.totalCourses || 0, icon: <School color="secondary" /> },
          { label: 'Total Videos', count: stats?.totalVideos || 0, icon: <PlayCircleFilled color="info" /> },
          { label: 'Revenue Generated', count: `₹${stats?.totalRevenue || 0}`, icon: <AttachMoney color="success" /> },
        ].map((card, i) => (
          <Grid item xs={12} sm={6} md={3} key={i}>
            <Card sx={{ background: theme.palette.background.glass }}>
              <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2.5 }}>
                <Box sx={{ p: 1.5, borderRadius: '50%', bg: 'rgba(0,0,0,0.03)', display: 'flex' }}>
                  {card.icon}
                </Box>
                <Box>
                  <Typography variant="h5" fontWeight="bold">
                    {card.count}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {card.label}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Analytics Chart */}
      <Card sx={{ p: 3, mb: 5, background: theme.palette.background.glass }}>
        <Typography variant="h6" fontWeight="bold" sx={{ mb: 3 }}>
          Academy Growth Curve
        </Typography>
        <Box sx={{ width: '100%', height: 300 }}>
          <ResponsiveContainer>
            <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorEnroll" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563EB" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorReg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="Enrollments" stroke="#2563EB" fillOpacity={1} fill="url(#colorEnroll)" />
              <Area type="monotone" dataKey="Registrations" stroke="#7C3AED" fillOpacity={1} fill="url(#colorReg)" />
            </AreaChart>
          </ResponsiveContainer>
        </Box>
      </Card>

      <Grid container spacing={4} sx={{ mb: 5 }}>
        {/* Latest Registrations */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%', background: theme.palette.background.glass }}>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" sx={{ mb: 3 }}>
                Latest Registrations
              </Typography>
              <TableContainer component={Paper} sx={{ background: 'transparent', boxShadow: 'none' }}>
                <Table size="small">
                  <TableBody>
                    {latestRegistrations.map((user) => (
                      <TableRow key={user._id}>
                        <TableCell sx={{ border: 'none', py: 1.5, pl: 0 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <Avatar src={user.profileImage}>{user.name.charAt(0).toUpperCase()}</Avatar>
                            <Box>
                              <Typography variant="body2" fontWeight="bold">{user.name}</Typography>
                              <Typography variant="caption" color="text.secondary">{user.email}</Typography>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell align="right" sx={{ border: 'none', py: 1.5 }}>
                          <Chip label={user.role} size="small" color={user.role === 'admin' ? 'secondary' : 'default'} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Enrollments */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%', background: theme.palette.background.glass }}>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" sx={{ mb: 3 }}>
                Latest Enrollments
              </Typography>
              <TableContainer component={Paper} sx={{ background: 'transparent', boxShadow: 'none' }}>
                <Table size="small">
                  <TableBody>
                    {latestEnrollments.map((enroll) => (
                      <TableRow key={enroll._id}>
                        <TableCell sx={{ border: 'none', py: 1.5, pl: 0 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <Avatar src={enroll.userId?.profileImage}>{enroll.userId?.name?.charAt(0).toUpperCase()}</Avatar>
                            <Box>
                              <Typography variant="body2" fontWeight="bold">{enroll.userId?.name || 'Student'}</Typography>
                              <Typography variant="caption" color="text.secondary">{enroll.courseId?.title || 'Course'}</Typography>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell align="right" sx={{ border: 'none', py: 1.5 }}>
                          <Typography variant="body2" fontWeight="bold" color="primary">
                            {enroll.courseId?.price === 0 ? 'Free' : `₹${enroll.courseId?.price}`}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Course Catalog Management Table */}
      <Card sx={{ background: theme.palette.background.glass }}>
        <CardContent>
          <Typography variant="h6" fontWeight="bold" sx={{ mb: 3 }}>
            Course Catalog Management
          </Typography>
          <TableContainer component={Paper} sx={{ background: 'transparent', boxShadow: 'none' }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Course Details</TableCell>
                  <TableCell>Category</TableCell>
                  <TableCell>Price</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {courses.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                      <Typography color="text.secondary">No courses created yet. Click "Create Course" to begin.</Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  courses.map((course) => (
                    <TableRow key={course._id}>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Avatar variant="rounded" src={course.thumbnail} sx={{ width: 60, height: 36 }} />
                          <Typography variant="body2" fontWeight="bold">{course.title}</Typography>
                        </Box>
                      </TableCell>
                      <TableCell>{course.category}</TableCell>
                      <TableCell>₹{course.price}</TableCell>
                      <TableCell>
                        <Chip
                          label={course.isPublished ? 'Published' : 'Draft'}
                          color={course.isPublished ? 'success' : 'default'}
                          onClick={() => handleTogglePublish(course)}
                          sx={{ cursor: 'pointer' }}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <IconButton component={Link} to={`/courses/${course._id}`} color="primary">
                          <Visibility />
                        </IconButton>
                        <IconButton component={Link} to={`/admin/courses/${course._id}/edit`} color="secondary">
                          <Edit />
                        </IconButton>
                        <IconButton onClick={() => handleDeleteCourse(course._id)} color="error">
                          <Delete />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Container>
  );
};

export default AdminDashboard;
