import { createTheme } from '@mui/material/styles';

const getDesignTokens = (mode) => ({
  palette: {
    mode,
    primary: {
      main: '#2563EB', // Primary Blue
      light: '#60A5FA',
      dark: '#1D4ED8',
    },
    secondary: {
      main: '#7C3AED', // Secondary Purple
      light: '#A78BFA',
      dark: '#5B21B6',
    },
    info: {
      main: '#06B6D4', // Accent Cyan
    },
    success: {
      main: '#22C55E', // Success Green
    },
    error: {
      main: '#EF4444', // Error Red
    },
    background: {
      default: mode === 'light' ? '#F8FAFC' : '#0F172A',
      paper: mode === 'light' ? '#FFFFFF' : '#1E293B',
      glass: mode === 'light' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(30, 41, 59, 0.7)',
    },
    text: {
      primary: mode === 'light' ? '#0F172A' : '#F1F5F9',
      secondary: mode === 'light' ? '#475569' : '#94A3B8',
    },
    border: {
      glass: mode === 'light' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(255, 255, 255, 0.08)',
    },
  },
  typography: {
    fontFamily: ['Poppins', 'Inter', 'sans-serif'].join(','),
    h1: {
      fontWeight: 800,
      fontFamily: 'Poppins',
    },
    h2: {
      fontWeight: 700,
      fontFamily: 'Poppins',
    },
    h3: {
      fontWeight: 700,
      fontFamily: 'Poppins',
    },
    h4: {
      fontWeight: 600,
      fontFamily: 'Poppins',
    },
    h5: {
      fontWeight: 600,
      fontFamily: 'Poppins',
    },
    h6: {
      fontWeight: 600,
      fontFamily: 'Poppins',
    },
    body1: {
      fontFamily: 'Inter',
    },
    body2: {
      fontFamily: 'Inter',
    },
    button: {
      textTransform: 'none',
      fontWeight: 600,
      fontFamily: 'Poppins',
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          padding: '8px 20px',
          boxShadow: 'none',
          transition: 'all 0.2s ease-in-out',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: '0 4px 12px rgba(37, 99, 235, 0.2)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 20,
          border: '1px solid',
          borderColor: mode === 'light' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(255, 255, 255, 0.08)',
          boxShadow: mode === 'light' 
            ? '0 8px 32px 0 rgba(31, 38, 135, 0.04)' 
            : '0 8px 32px 0 rgba(0, 0, 0, 0.2)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
          backgroundImage: 'none',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 12,
          },
        },
      },
    },
  },
});

export default getDesignTokens;
