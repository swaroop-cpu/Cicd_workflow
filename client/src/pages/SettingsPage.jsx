import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { Container, Card, CardContent, TextField, Button, Typography, Box, useTheme, Divider } from '@mui/material';
import Swal from 'sweetalert2';
import { updateProfileLocally } from '../redux/slices/authSlice';
import axios from 'axios';

export const SettingsPage = () => {
  const theme = useTheme();
  const dispatch = useDispatch();

  const { user } = useSelector((state) => state.auth);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: user?.name || '',
      phone: user?.phone || '',
      profileImage: user?.profileImage || '',
    },
  });

  const onSubmit = async (data) => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.put('http://localhost:5000/api/users/profile', data, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data.success) {
        dispatch(updateProfileLocally({
          name: data.name,
          phone: data.phone,
          profileImage: data.profileImage,
        }));
        
        Swal.fire({
          icon: 'success',
          title: 'Profile Updated',
          text: 'Your account changes have been saved successfully.',
          timer: 1500,
          showConfirmButton: false,
        });
      }
    } catch (err) {
      console.error(err);
      Swal.fire({
        icon: 'error',
        title: 'Update Failed',
        text: err.response?.data?.message || 'Failed to modify profile settings.',
      });
    }
  };

  return (
    <Container maxWidth="sm" sx={{ py: 6 }}>
      <Card sx={{ background: theme.palette.background.glass }}>
        <CardContent sx={{ p: { xs: 3, md: 4 }, display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Box>
            <Typography variant="h4" fontWeight="bold" gutterBottom>
              Profile Settings
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Modify your public credentials and picture credentials.
            </Typography>
          </Box>

          <Divider />

          <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <TextField
              label="Full Name"
              variant="outlined"
              fullWidth
              {...register('name', { required: 'Name is required' })}
              error={Boolean(errors.name)}
              helperText={errors.name?.message}
            />

            <TextField
              label="Contact Phone"
              variant="outlined"
              fullWidth
              {...register('phone')}
            />

            <TextField
              label="Profile Picture URL"
              variant="outlined"
              fullWidth
              placeholder="https://example.com/avatar.jpg"
              {...register('profileImage')}
            />

            <Button
              type="submit"
              variant="contained"
              size="large"
              sx={{
                background: 'linear-gradient(135deg, #2563EB 0%, #7C3AED 100%)',
                color: 'white',
                py: 1.5,
                mt: 1,
              }}
            >
              Save Changes
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Container>
  );
};

export default SettingsPage;
