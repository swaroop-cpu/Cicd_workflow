import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Container, Card, CardContent, Button, Typography, Box, CircularProgress, useTheme } from '@mui/material';
import { School, Print, ArrowBack, WorkspacePremium } from '@mui/icons-material';
import canvasConfetti from 'canvas-confetti';
import axios from 'axios';

export const CertificatePage = () => {
  const theme = useTheme();
  const { certificateId } = useParams();

  const [loading, setLoading] = useState(true);
  const [cert, setCert] = useState(null);

  useEffect(() => {
    const fetchCert = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:5000/api/users/certificates', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.data.success) {
          const found = res.data.certificates.find((c) => c.certificateId === certificateId);
          if (found) {
            setCert(found);
            // Fire celebration confetti!
            canvasConfetti({
              particleCount: 150,
              spread: 80,
              origin: { y: 0.6 },
            });
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCert();
  }, [certificateId]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!cert) {
    return (
      <Container maxWidth="md" sx={{ py: 8, textAlign: 'center' }}>
        <Typography variant="h5" color="error" gutterBottom>
          Certificate Not Found
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
          We could not locate this certificate record. Ensure you completed all modules.
        </Typography>
        <Button component={Link} to="/dashboard" variant="contained">
          Back to Dashboard
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 6 }}>
      {/* Hide controls during printing */}
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center', '@media print': { display: 'none' } }}>
        <Button component={Link} to="/dashboard" startIcon={<ArrowBack />}>
          Back to Dashboard
        </Button>
        <Button onClick={handlePrint} variant="contained" color="success" startIcon={<Print />}>
          Download / Print Certificate
        </Button>
      </Box>

      {/* Printable Certificate Frame */}
      <Card
        className="certificate-frame"
        sx={{
          p: { xs: 2, sm: 6 },
          background: '#FFFDF9', // Classic parchment paper look
          color: '#1E293B',
          border: '15px double #D97706', // Gold double border
          borderRadius: 2,
          position: 'relative',
          boxShadow: '0 12px 40px rgba(0,0,0,0.1)',
          // Enforce landscape aspect ratio when printing
          '@media print': {
            boxShadow: 'none',
            border: '15px double #D97706',
            background: 'white',
            p: 4,
            m: 0,
          },
        }}
      >
        {/* Decorative corner brackets */}
        <Box sx={{ position: 'absolute', top: 20, left: 20, fontSize: '1.5rem', opacity: 0.1 }}><School /></Box>
        <Box sx={{ position: 'absolute', top: 20, right: 20, fontSize: '1.5rem', opacity: 0.1 }}><School /></Box>

        <CardContent sx={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 3.5, py: 4 }}>
          {/* Certificate header badge */}
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
            <WorkspacePremium sx={{ fontSize: '4.5rem', color: '#D97706' }} />
            <Typography
              variant="h5"
              fontWeight="bold"
              sx={{ letterSpacing: 3, color: '#92400E', textTransform: 'uppercase', fontFamily: 'Poppins' }}
            >
              Certificate of Completion
            </Typography>
          </Box>

          <Box>
            <Typography variant="body1" sx={{ fontStyle: 'italic', color: '#475569' }}>
              This is to certify that
            </Typography>
            <Typography
              variant="h3"
              fontWeight="800"
              sx={{
                my: 2.5,
                color: '#1E3A8A',
                borderBottom: '2px solid rgba(217, 119, 6, 0.3)',
                display: 'inline-block',
                px: 5,
                pb: 1,
                fontFamily: 'Poppins',
              }}
            >
              {cert.userId?.name || 'Swaroop Kumar'}
            </Typography>
            <Typography variant="body1" sx={{ color: '#475569', maxWidth: 500, mx: 'auto', lineHeight: 1.6 }}>
              has successfully completed the comprehensive training program for
            </Typography>
            <Typography variant="h5" fontWeight="bold" sx={{ mt: 2, color: '#1E3A8A', fontFamily: 'Poppins' }}>
              {cert.courseId?.title || 'MERN Stack Development'}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              representing {cert.courseId?.duration || 30} Hours of modular learning and project assessments.
            </Typography>
          </Box>

          {/* Footer of the certificate containing Signatures and Date */}
          <Grid container spacing={4} sx={{ mt: 4, pt: 3, borderTop: '1px solid rgba(0,0,0,0.06)' }}>
            <Grid item xs={6} md={4} sx={{ textAlign: 'left' }}>
              <Typography variant="caption" color="text.secondary" display="block">
                INSTRUCTOR
              </Typography>
              <Typography variant="body2" fontWeight="bold" sx={{ fontStyle: 'italic', mt: 1, color: '#1E3A8A' }}>
                {cert.courseId?.instructorName || 'SkillForge Faculty'}
              </Typography>
            </Grid>
            <Grid item xs={6} md={4} sx={{ textAlign: 'center' }}>
              <School sx={{ opacity: 0.3, fontSize: '2rem' }} />
              <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>
                SKILLFORGE ACADEMY
              </Typography>
            </Grid>
            <Grid item xs={12} md={4} sx={{ textAlign: { xs: 'left', md: 'right' } }}>
              <Typography variant="caption" color="text.secondary" display="block">
                DATE OF ISSUANCE
              </Typography>
              <Typography variant="body2" fontWeight="bold" sx={{ mt: 1 }}>
                {new Date(cert.issueDate).toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </Typography>
            </Grid>
          </Grid>

          {/* Verification info at very bottom */}
          <Box sx={{ mt: 4 }}>
            <Typography variant="caption" sx={{ color: '#94A3B8', fontSize: '0.65rem' }}>
              Certificate ID: {cert.certificateId} | Verify authenticity online at skillforge.com/verify
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Container>
  );
};

export default CertificatePage;
