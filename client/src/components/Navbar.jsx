import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Badge,
  Menu,
  MenuItem,
  Avatar,
  Box,
  useTheme,
  Tooltip,
  Divider,
  ListItemIcon,
  ListItemText,
  Drawer,
  List,
  ListItem,
  ListItemButton,
} from '@mui/material';
import {
  Brightness4,
  Brightness7,
  Notifications,
  Menu as MenuIcon,
  Dashboard,
  Person,
  Settings,
  ExitToApp,
  School,
  Search,
} from '@mui/icons-material';
import { toggleDarkMode, fetchNotifications, readNotification } from '../redux/slices/uiSlice';
import { logoutUser } from '../redux/slices/authSlice';

export const Navbar = () => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user } = useSelector((state) => state.auth);
  const { darkMode, notifications, unreadNotificationsCount } = useSelector((state) => state.ui);

  const [anchorElUser, setAnchorElUser] = useState(null);
  const [anchorElNotifications, setAnchorElNotifications] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (user) {
      dispatch(fetchNotifications());
      // Poll notifications every 60s
      const interval = setInterval(() => {
        dispatch(fetchNotifications());
      }, 60000);
      return () => clearInterval(interval);
    }
  }, [user, dispatch]);

  const handleOpenUserMenu = (event) => setAnchorElUser(event.currentTarget);
  const handleCloseUserMenu = () => setAnchorElUser(null);

  const handleOpenNotificationsMenu = (event) => setAnchorElNotifications(event.currentTarget);
  const handleCloseNotificationsMenu = () => setAnchorElNotifications(null);

  const handleNotificationClick = (notificationId) => {
    dispatch(readNotification(notificationId));
    handleCloseNotificationsMenu();
  };

  const handleLogout = () => {
    dispatch(logoutUser());
    handleCloseUserMenu();
    navigate('/');
  };

  const handleDrawerToggle = () => setMobileOpen(!mobileOpen);

  const menuItems = [
    { text: 'Home', path: '/' },
    { text: 'Courses', path: '/courses' },
    { text: 'About', path: '/about' },
    { text: 'Contact', path: '/contact' },
  ];

  const drawer = (
    <Box onClick={handleDrawerToggle} sx={{ textAlign: 'center', p: 2 }}>
      <Typography variant="h6" sx={{ my: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, fontWeight: 'bold' }}>
        <School color="primary" /> SkillForge
      </Typography>
      <Divider />
      <List>
        {menuItems.map((item) => (
          <ListItem key={item.text} disablePadding>
            <ListItemButton component={Link} to={item.path} sx={{ textAlign: 'center' }}>
              <ListItemText primary={item.text} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Box>
  );

  return (
    <>
      <AppBar
        position="sticky"
        sx={{
          background: theme.palette.background.glass,
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid',
          borderColor: theme.palette.border.glass,
          boxShadow: 'none',
          zIndex: theme.zIndex.drawer + 1,
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between', px: { xs: 2, md: 4 } }}>
          {/* Mobile Menu Icon */}
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { md: 'none' }, color: theme.palette.text.primary }}
          >
            <MenuIcon />
          </IconButton>

          {/* Logo */}
          <Typography
            variant="h6"
            component={Link}
            to="/"
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              fontWeight: 800,
              fontSize: '1.4rem',
              color: theme.palette.text.primary,
              textDecoration: 'none',
            }}
          >
            <Box
              sx={{
                background: 'linear-gradient(135deg, #2563EB 0%, #7C3AED 100%)',
                borderRadius: '8px',
                p: '6px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 10px rgba(37, 99, 235, 0.3)',
              }}
            >
              <School sx={{ color: 'white', fontSize: '1.4rem' }} />
            </Box>
            SkillForge
          </Typography>

          {/* Desktop Nav Items */}
          <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 1 }}>
            {menuItems.map((item) => (
              <Button
                key={item.text}
                component={Link}
                to={item.path}
                sx={{
                  color: theme.palette.text.secondary,
                  '&:hover': {
                    color: theme.palette.primary.main,
                    background: 'transparent',
                    transform: 'none',
                  },
                }}
              >
                {item.text}
              </Button>
            ))}
          </Box>

          {/* Right Section Actions */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, md: 2 } }}>
            {/* Search Icon Shortcut */}
            <Tooltip title="Search courses">
              <IconButton onClick={() => navigate('/courses')} sx={{ color: theme.palette.text.primary }}>
                <Search />
              </IconButton>
            </Tooltip>

            {/* Theme Toggle */}
            <Tooltip title={darkMode ? 'Light Mode' : 'Dark Mode'}>
              <IconButton onClick={() => dispatch(toggleDarkMode())} sx={{ color: theme.palette.text.primary }}>
                {darkMode ? <Brightness7 /> : <Brightness4 />}
              </IconButton>
            </Tooltip>

            {/* Notifications (Enrolled Only) */}
            {user && (
              <>
                <Tooltip title="Notifications">
                  <IconButton onClick={handleOpenNotificationsMenu} sx={{ color: theme.palette.text.primary }}>
                    <Badge badgeContent={unreadNotificationsCount} color="error">
                      <Notifications />
                    </Badge>
                  </IconButton>
                </Tooltip>

                {/* Notifications Menu */}
                <Menu
                  anchorEl={anchorElNotifications}
                  open={Boolean(anchorElNotifications)}
                  onClose={handleCloseNotificationsMenu}
                  PaperProps={{
                    sx: {
                      width: 320,
                      maxHeight: 400,
                      mt: 1.5,
                      borderRadius: 3,
                      border: '1px solid',
                      borderColor: theme.palette.border.glass,
                      backdropFilter: 'blur(20px)',
                    },
                  }}
                  transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                  anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                >
                  <Box sx={{ px: 2, py: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="subtitle1" fontWeight="bold">
                      Notifications
                    </Typography>
                    {unreadNotificationsCount > 0 && (
                      <Typography variant="caption" color="primary" fontWeight="bold">
                        {unreadNotificationsCount} unread
                      </Typography>
                    )}
                  </Box>
                  <Divider />
                  {notifications.length === 0 ? (
                    <Box sx={{ py: 3, px: 2, textAlign: 'center' }}>
                      <Typography variant="body2" color="text.secondary">
                        No new notifications
                      </Typography>
                    </Box>
                  ) : (
                    notifications.map((notif) => (
                      <MenuItem
                        key={notif._id}
                        onClick={() => handleNotificationClick(notif._id)}
                        sx={{
                          whiteSpace: 'normal',
                          background: notif.isRead ? 'transparent' : 'rgba(37, 99, 235, 0.05)',
                          py: 1.5,
                          alignItems: 'flex-start',
                          gap: 1.5,
                        }}
                      >
                        <Box sx={{ width: 8, height: 8, borderRadius: '50%', background: notif.isRead ? 'transparent' : '#EF4444', mt: 1, flexShrink: 0 }} />
                        <Box>
                          <Typography variant="body2" fontWeight={notif.isRead ? 'normal' : 'bold'}>
                            {notif.title}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" display="block">
                            {notif.message}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.65rem' }}>
                            {new Date(notif.createdAt).toLocaleDateString()}
                          </Typography>
                        </Box>
                      </MenuItem>
                    ))
                  )}
                </Menu>
              </>
            )}

            {/* Profile Actions */}
            {user ? (
              <Box sx={{ flexGrow: 0 }}>
                <Tooltip title="Account settings">
                  <IconButton onClick={handleOpenUserMenu} sx={{ p: 0 }}>
                    <Avatar
                      alt={user.name}
                      src={user.profileImage}
                      sx={{
                        width: 40,
                        height: 40,
                        border: '2px solid',
                        borderColor: theme.palette.primary.main,
                      }}
                    >
                      {user.name.charAt(0).toUpperCase()}
                    </Avatar>
                  </IconButton>
                </Tooltip>

                {/* Profile Settings Dropdown */}
                <Menu
                  anchorEl={anchorElUser}
                  open={Boolean(anchorElUser)}
                  onClose={handleCloseUserMenu}
                  PaperProps={{
                    sx: {
                      width: 220,
                      mt: 1.5,
                      borderRadius: 3,
                      border: '1px solid',
                      borderColor: theme.palette.border.glass,
                      backdropFilter: 'blur(20px)',
                    },
                  }}
                  transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                  anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                >
                  <Box sx={{ px: 2, py: 1.5 }}>
                    <Typography variant="subtitle2" fontWeight="bold" sx={{ color: theme.palette.text.primary }}>
                      {user.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" noWrap>
                      {user.email}
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{
                        display: 'inline-block',
                        mt: 0.5,
                        px: 1,
                        borderRadius: 1,
                        background: user.role === 'admin' ? 'rgba(124, 58, 237, 0.1)' : 'rgba(37, 99, 235, 0.1)',
                        color: user.role === 'admin' ? theme.palette.secondary.main : theme.palette.primary.main,
                        fontWeight: 'bold',
                        fontSize: '0.65rem',
                        textTransform: 'uppercase',
                      }}
                    >
                      {user.role}
                    </Typography>
                  </Box>
                  <Divider />
                  <MenuItem
                    component={Link}
                    to={user.role === 'admin' ? '/admin/dashboard' : '/dashboard'}
                    onClick={handleCloseUserMenu}
                  >
                    <ListItemIcon>
                      <Dashboard fontSize="small" />
                    </ListItemIcon>
                    <ListItemText primary="Dashboard" />
                  </MenuItem>
                  <MenuItem component={Link} to="/profile" onClick={handleCloseUserMenu}>
                    <ListItemIcon>
                      <Person fontSize="small" />
                    </ListItemIcon>
                    <ListItemText primary="My Profile" />
                  </MenuItem>
                  <MenuItem component={Link} to="/settings" onClick={handleCloseUserMenu}>
                    <ListItemIcon>
                      <Settings fontSize="small" />
                    </ListItemIcon>
                    <ListItemText primary="Settings" />
                  </MenuItem>
                  <Divider />
                  <MenuItem onClick={handleLogout} sx={{ color: theme.palette.error.main }}>
                    <ListItemIcon>
                      <ExitToApp fontSize="small" color="error" />
                    </ListItemIcon>
                    <ListItemText primary="Logout" />
                  </MenuItem>
                </Menu>
              </Box>
            ) : (
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button component={Link} to="/login" variant="text" sx={{ color: theme.palette.text.primary }}>
                  Login
                </Button>
                <Button
                  component={Link}
                  to="/register"
                  variant="contained"
                  sx={{
                    background: 'linear-gradient(135deg, #2563EB 0%, #7C3AED 100%)',
                    color: 'white',
                    '&:hover': {
                      background: 'linear-gradient(135deg, #1D4ED8 0%, #5B21B6 100%)',
                    },
                  }}
                >
                  Sign Up
                </Button>
              </Box>
            )}
          </Box>
        </Toolbar>
      </AppBar>

      {/* Drawer for Mobile Navigation */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: 240 },
        }}
      >
        {drawer}
      </Drawer>
    </>
  );
};

export default Navbar;
