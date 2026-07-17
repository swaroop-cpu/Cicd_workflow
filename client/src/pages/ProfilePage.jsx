import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { Container, Grid, Card, CardContent, Typography, Avatar, Box, Button, useTheme, Divider } from '@mui/material';
import { Email, Phone, CalendarToday, School, EmojiEvents, Settings } from '@mui/icons-material';
import { fetchEnrolledCourses } from '../redux/slices/courseSlice';
import axios from 'axios';

export const ProfilePage = () => {
  const theme = useTheme();
  const dispatch = useDispatch();

  const { user } = useSelector((state) => state.auth);
  const { enrolledCourses } = useSelector((state) => state.courses);

  const [certificates, setCertificates] = React.useState([]);

  useEffect(() => {
    dispatch(fetchEnrolledCourses());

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

  return (
    <Container maxWidth="md" sx={{ py: 6 }}>
      <Card sx={{ background: theme.palette.background.glass, overflow: 'hidden' }}>
        <Box sx={{ height: 160, background: 'linear-gradient(135deg, #2563EB 0%, #7C3AED 100%)' }} />
        <CardContent sx={{ position: 'relative', px: { xs: 3, md: 5 }, pb: 5 }}>
          {/* Avatar floating */}
          <Avatar
            src={user?.profileImage}
            sx={{
              width: 110,
              height: 110,
              border: '4px solid white',
              boxShadow: '0 8px 16px rgba(0,0,0,0.1)',
              position: 'absolute',
              top: -55,
              left: { xs: '50%', sm: 40 },
              transform: { xs: 'translateX(-50%)', sm: 'none' },
            }}
          >
            {user?.name?.charAt(0).toUpperCase()}
          </Avatar>

          {/* Action Row */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              justifyContent: 'space-between',
              alignItems: { xs: 'center', sm: 'flex-start' },
              pt: { xs: 8, sm: 2 },
              pl: { xs: 0, sm: 16 },
              gap: 2,
              mb: 4,
            }}
          >
            <Box sx={{ textAlign: { xs: 'center', sm: 'left' } }}>
              <Typography variant="h4" fontWeight="bold">
                {user?.name}
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  display: 'inline-block',
                  mt: 0.5,
                  px: 1.5,
                  py: 0.5,
                  borderRadius: 1,
                  background: 'rgba(37,99,235,0.1)',
                  color: theme.palette.primary.main,
                  fontWeight: 'bold',
                  textTransform: 'uppercase',
                }}
              >
                {user?.role}
              </Typography>
            </Box>

            <Button
              component={Link}
              to="/settings"
              variant="outlined"
              startIcon={<Settings />}
              size="small"
            >
              Edit Profile
            </Button>
          </Box>

          <Divider />

          {/* Stats section */}
          <Grid container spacing={4} sx={{ my: 3 }}>
            <Grid item xs={6} sm={4}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <School color="primary" />
                <Box>
                  <Typography variant="h6" fontWeight="bold">
                    {enrolledCourses.length}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Enrolled Courses
                  </Typography>
                </Box>
              </Box>
            </Grid>

            <Grid item xs={6} sm={4}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <EmojiEvents color="warning" />
                <Box>
                  <Typography variant="h6" fontWeight="bold">
                    {certificates.length}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Certificates Earned
                  </Typography>
                </Box>
              </Box>
            </Grid>
          </Grid>

          <Divider />

          {/* Contact Details */}
          <Box sx={{ mt: 4, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <Typography variant="h6" fontWeight="bold">
              Account Details
            </Typography>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, color: 'text.secondary' }}>
              <Email fontSize="small" />
              <Typography variant="body2">{user?.email}</Typography>
            </Box>

            {user?.phone && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, color: 'text.secondary' }}>
                <Phone fontSize="small" />
                <Typography variant="body2">{user?.phone}</Typography>
              </Box>
            )}

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, color: 'text.secondary' }}>
              <CalendarToday fontSize="small" />
              <Typography variant="body2">
                Member since {new Date(user?.createdAt || Date.now()).toLocaleDateString(undefined, { year: 'numeric', month: 'long' })}
              </Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Container>
  );
};

export default ProfilePage;
