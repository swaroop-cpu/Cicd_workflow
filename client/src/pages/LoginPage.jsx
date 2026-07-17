import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { Container, Card, CardContent, TextField, Button, Typography, Box, FormControlLabel, Checkbox, useTheme } from '@mui/material';
import { School } from '@mui/icons-material';
import Swal from 'sweetalert2';
import { loginUser } from '../redux/slices/authSlice';

export const LoginPage = () => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { isLoading } = useSelector((state) => state.auth);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  });

  const onSubmit = async (data) => {
    try {
      const resultAction = await dispatch(loginUser({ email: data.email, password: data.password }));
      
      if (loginUser.fulfilled.match(resultAction)) {
        const loggedUser = resultAction.payload.user;
        
        Swal.fire({
          icon: 'success',
          title: 'Welcome Back!',
          text: `Logged in as ${loggedUser.name}`,
          timer: 1500,
          showConfirmButton: false,
        });

        if (loggedUser.role === 'admin') {
          navigate('/admin/dashboard');
        } else {
          navigate('/dashboard');
        }
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Authentication Failed',
          text: resultAction.payload || 'Invalid email or password',
        });
      }
    } catch (err) {
      console.error(err);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Something went wrong. Please try again.',
      });
    }
  };

  return (
    <Container
      maxWidth="sm"
      sx={{
        minHeight: '80vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        py: 6,
      }}
    >
      <Card sx={{ width: '100%', p: { xs: 2, sm: 4 }, background: theme.palette.background.glass }}>
        <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
          {/* Logo Heading */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <Box sx={{ p: 1, borderRadius: 2, bg: 'linear-gradient(135deg, #2563EB 0%, #7C3AED 100%)', color: 'white', display: 'flex' }}>
              <School />
            </Box>
            <Typography variant="h5" fontWeight="bold">
              SkillForge Academy
            </Typography>
          </Box>

          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="h4" fontWeight="bold" gutterBottom>
              Welcome Back
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Enter your credentials to access your courses.
            </Typography>
          </Box>

          {/* Form */}
          <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Email Address"
              variant="outlined"
              fullWidth
              {...register('email', {
                required: 'Email is required',
                pattern: {
                  value: /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
                  message: 'Enter a valid email address',
                },
              })}
              error={Boolean(errors.email)}
              helperText={errors.email?.message}
            />

            <TextField
              label="Password"
              type="password"
              variant="outlined"
              fullWidth
              {...register('password', {
                required: 'Password is required',
                minLength: { value: 6, message: 'Password must be at least 6 characters' },
              })}
              error={Boolean(errors.password)}
              helperText={errors.password?.message}
            />

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
              <FormControlLabel
                control={<Checkbox {...register('rememberMe')} color="primary" />}
                label="Remember Me"
              />
              <Typography
                component={Link}
                to="/forgot-password"
                variant="body2"
                color="primary"
                sx={{ textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
              >
                Forgot Password?
              </Typography>
            </Box>

            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={isLoading}
              sx={{
                background: 'linear-gradient(135deg, #2563EB 0%, #7C3AED 100%)',
                color: 'white',
                py: 1.5,
                mt: 1,
                fontSize: '1rem',
                '&:hover': {
                  background: 'linear-gradient(135deg, #1D4ED8 0%, #5B21B6 100%)',
                },
              }}
            >
              {isLoading ? 'Signing In...' : 'Login'}
            </Button>
          </Box>

          <Box sx={{ textAlign: 'center', mt: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Don't have an account?{' '}
              <Typography
                component={Link}
                to="/register"
                color="primary"
                fontWeight="bold"
                sx={{ textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
              >
                Sign Up
              </Typography>
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Container>
  );
};

export default LoginPage;
