import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Container, Grid, Typography, Button, Card, CardContent, CardMedia, Box, Accordion, AccordionSummary, AccordionDetails, useTheme, Rating , Divider,} from '@mui/material';
import { ExpandMore, Code, Psychology, CloudQueue, Verified, School, People, Star } from '@mui/icons-material';
import { motion } from 'framer-motion';
import axios from 'axios';

// Framer Motion presets
const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.15 } },
};

const itemVariants = {
  hidden: { y: 25, opacity: 0 },
  visible: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 100 } },
};

export const LandingPage = () => {
  const theme = useTheme();
  const [popularCourses, setPopularCourses] = useState([]);

  useEffect(() => {
    // Fetch top 4 courses
    const fetchPopular = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/courses?limit=4');
        if (res.data.success && res.data.courses.length > 0) {
          setPopularCourses(res.data.courses);
        } else {
          // Mock data fallback if database is empty
          setPopularCourses([
            {
              _id: '1',
              title: 'MERN Stack Development',
              description: 'Build fullstack applications using MongoDB, Express, React, and Node.js.',
              thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400&q=80',
              instructorName: 'Jane Doe',
              price: 499,
              rating: 4.8,
              reviewsCount: 1234,
              duration: 36,
              category: 'MERN Stack',
            },
            {
              _id: '2',
              title: 'Python Programming Masterclass',
              description: 'Go from beginner to advanced in Python 3. Build data analyses, scripts, and games.',
              thumbnail: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=400&q=80',
              instructorName: 'John Smith',
              price: 399,
              rating: 4.9,
              reviewsCount: 928,
              duration: 30,
              category: 'Python',
            },
            {
              _id: '3',
              title: 'DevOps & Kubernetes Pipeline',
              description: 'Implement modern CI/CD pipelines using Git, Docker, Kubernetes, and Jenkins.',
              thumbnail: 'https://images.unsplash.com/photo-1618401471353-b98aedd07871?w=400&q=80',
              instructorName: 'Alex Johnson',
              price: 599,
              rating: 4.8,
              reviewsCount: 456,
              duration: 20,
              category: 'DevOps',
            },
          ]);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchPopular();
  }, []);

  const categories = [
    { title: 'MERN Stack', icon: <Code fontSize="large" color="primary" />, desc: 'MongoDB, Express, React, Node.js' },
    { title: 'Python', icon: <Psychology fontSize="large" color="secondary" />, desc: 'Scripting, AI, Data Science' },
    { title: 'DevOps', icon: <CloudQueue fontSize="large" color="info" />, desc: 'CI/CD, Docker, Kubernetes' },
  ];

  const faqs = [
    { q: 'How does the video lock system work?', a: 'To ensure structured learning, lessons are unlocked sequentially. You must finish watching the video and mark Lesson 1 completed to unlock Lesson 2, and so forth.' },
    { q: 'Do I get a certificate after completing a course?', a: 'Yes! Once your progress percentage hits 100%, a Certificate of Completion is generated. You can view, print, or download it immediately.' },
    { q: 'Can I access the courses on mobile devices?', a: 'Yes. SkillForge Academy is 100% responsive, optimized for desktop, tablets, and smartphones.' },
  ];

  return (
    <Box sx={{ overflowX: 'hidden' }}>
      {/* Hero Section */}
      <Box
        sx={{
          background: 'radial-gradient(circle at 10% 20%, rgba(37, 99, 235, 0.05) 0%, rgba(124, 58, 237, 0.05) 100%)',
          pt: { xs: 8, md: 15 },
          pb: { xs: 8, md: 12 },
          position: 'relative',
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={6} alignItems="center">
            <Grid item xs={12} md={7}>
              <motion.div initial={{ x: -50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.6 }}>
                <Typography variant="h2" sx={{ fontWeight: 800, mb: 3, lineHeight: 1.2 }}>
                  Master{' '}
                  <span style={{ background: 'linear-gradient(135deg, #2563EB 0%, #7C3AED 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    MERN, Python & DevOps
                  </span>{' '}
                  from Industry Experts.
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ fontSize: '1.1rem', mb: 4, maxWidth: 555 }}>
                  Learn in-demand tech skills with real-world projects, hands-on experience, interactive quizzes, and industry-recognized certificates.
                </Typography>
                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                  <Button
                    component={Link}
                    to="/register"
                    variant="contained"
                    size="large"
                    sx={{
                      background: 'linear-gradient(135deg, #2563EB 0%, #7C3AED 100%)',
                      color: 'white',
                      px: 4,
                      py: 1.5,
                      fontSize: '1rem',
                    }}
                  >
                    Start Learning
                  </Button>
                  <Button component={Link} to="/courses" variant="outlined" size="large" sx={{ px: 4, py: 1.5, fontSize: '1rem' }}>
                    Explore Courses
                  </Button>
                </Box>
              </motion.div>
            </Grid>

            {/* Illustrative Right Side Mockup */}
            <Grid item xs={12} md={5} sx={{ display: { xs: 'none', md: 'block' } }}>
              <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.8 }}>
                <Box
                  sx={{
                    position: 'relative',
                    width: '100%',
                    height: 400,
                    borderRadius: '30px',
                    overflow: 'hidden',
                    boxShadow: '0 20px 50px rgba(0,0,0,0.15)',
                    border: '4px solid rgba(255,255,255,0.2)',
                  }}
                >
                  <Box
                    component="img"
                    src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&q=80"
                    alt="LMS Interface illustration"
                    sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <Box
                    sx={{
                      position: 'absolute',
                      bottom: 20,
                      left: 20,
                      right: 20,
                      p: 2.5,
                      borderRadius: 4,
                      background: 'rgba(255, 255, 255, 0.1)',
                      backdropFilter: 'blur(20px)',
                      border: '1px solid rgba(255,255,255,0.2)',
                      color: 'white',
                    }}
                  >
                    <Typography variant="subtitle1" fontWeight="bold">
                      Interactive Code Playground
                    </Typography>
                    <Typography variant="caption" sx={{ opacity: 0.8 }}>
                      Learn and run code instantly within your browser.
                    </Typography>
                  </Box>
                </Box>
              </motion.div>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Statistics Block */}
      <Container maxWidth="lg" sx={{ py: 6, mt: -4, position: 'relative', zIndex: 5 }}>
        <Card sx={{ background: theme.palette.background.glass }}>
          <CardContent sx={{ py: '24px !important' }}>
            <Grid container spacing={4} textAlign="center">
              {[
                { count: '20K+', label: 'Active Students', icon: <People color="primary" /> },
                { count: '250+', label: 'Online Courses', icon: <School color="secondary" /> },
                { count: '95%', label: 'Placement Rate', icon: <Verified color="success" /> },
                { count: '4.8/5', label: 'Average Ratings', icon: <Star color="warning" /> },
              ].map((stat, i) => (
                <Grid item xs={6} md={3} key={i}>
                  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <Box sx={{ p: 1.5, borderRadius: '50%', bg: 'rgba(0,0,0,0.05)', mb: 1 }}>{stat.icon}</Box>
                    <Typography variant="h4" fontWeight="bold" color="text.primary">
                      {stat.count}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {stat.label}
                    </Typography>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>
      </Container>

      {/* Popular Courses Section */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mb: 5 }}>
          <Box>
            <Typography variant="h4" fontWeight="bold">
              Popular Courses
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Explore our most in-demand learning pipelines.
            </Typography>
          </Box>
          <Button component={Link} to="/courses" variant="text" color="primary">
            View All Courses
          </Button>
        </Box>

        <Grid container spacing={4}>
          {popularCourses.map((course) => (
            <Grid item xs={12} sm={6} md={4} key={course._id}>
              <motion.div whileHover={{ y: -6 }}>
                <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                  <CardMedia component="img" height="180" image={course.thumbnail} alt={course.title} />
                  <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography
                        variant="caption"
                        sx={{
                          px: 1.5,
                          py: 0.5,
                          borderRadius: 2,
                          background: 'rgba(37, 99, 235, 0.1)',
                          color: '#2563EB',
                          fontWeight: 'bold',
                        }}
                      >
                        {course.category}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <Star fontSize="small" sx={{ color: '#FBBF24' }} />
                        <Typography variant="caption" fontWeight="bold">
                          {course.rating}
                        </Typography>
                      </Box>
                    </Box>

                    <Typography variant="h6" fontWeight="bold" noWrap component={Link} to={`/courses/${course._id}`} sx={{ color: 'inherit', textDecoration: 'none', '&:hover': { color: '#2563EB' } }}>
                      {course.title}
                    </Typography>

                    <Typography variant="body2" color="text.secondary" sx={{ minHeight: 40 }} lineClamp={2}>
                      {course.description}
                    </Typography>

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 'auto', pt: 2, borderTop: '1px solid rgba(0,0,0,0.05)' }}>
                      <Typography variant="h6" fontWeight="bold" color="primary">
                        {course.price === 0 ? 'Free' : `₹${course.price}`}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {course.duration} Hours
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Categories Section */}
      <Box sx={{ py: 8, bg: 'rgba(37,99,235,0.02)' }}>
        <Container maxWidth="lg">
          <Typography variant="h4" fontWeight="bold" textAlign="center" mb={2}>
            Course Categories
          </Typography>
          <Typography variant="body1" color="text.secondary" textAlign="center" mb={6}>
            Choose a specialty area and jumpstart your career.
          </Typography>

          <Grid container spacing={4}>
            {categories.map((cat, i) => (
              <Grid item xs={12} md={4} key={i}>
                <motion.div whileHover={{ scale: 1.03 }}>
                  <Card sx={{ textAlign: 'center', p: 4, height: '100%' }}>
                    <Box sx={{ mb: 2 }}>{cat.icon}</Box>
                    <Typography variant="h6" fontWeight="bold" mb={1}>
                      {cat.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" mb={3}>
                      {cat.desc}
                    </Typography>
                    <Button component={Link} to={`/courses?category=${cat.title}`} variant="outlined">
                      Browse
                    </Button>
                  </Card>
                </motion.div>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* FAQs Section */}
      <Container maxWidth="md" sx={{ py: 8 }}>
        <Typography variant="h4" fontWeight="bold" textAlign="center" mb={6}>
          Frequently Asked Questions
        </Typography>
        <Box>
          {faqs.map((faq, index) => (
            <Accordion key={index} sx={{ mb: 2, boxShadow: 'none', '&:before': { display: 'none' }, borderRadius: '12px !important', overflow: 'hidden', border: '1px solid rgba(0,0,0,0.05)' }}>
              <AccordionSummary expandMoreIcon={<ExpandMore />}>
                <Typography fontWeight="bold">{faq.q}</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Typography color="text.secondary">{faq.a}</Typography>
              </AccordionDetails>
            </Accordion>
          ))}
        </Box>
      </Container>

      {/* Footer */}
      <Box
        sx={{
          background: theme.palette.mode === 'light' ? '#0F172A' : '#020617',
          color: '#94A3B8',
          py: 8,
          borderTop: '1px solid rgba(255,255,255,0.05)',
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={4} justifyContent="space-between">
            <Grid item xs={12} md={4}>
              <Typography variant="h6" sx={{ color: 'white', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <School color="primary" /> SkillForge Academy
              </Typography>
              <Typography variant="body2" sx={{ mb: 3 }}>
                Premium glassmorphic learning platform providing top-tier certifications in modern web, scripting, and cloud automation workflows.
              </Typography>
            </Grid>
            <Grid item xs={6} md={2}>
              <Typography variant="subtitle2" sx={{ color: 'white', fontWeight: 'bold', mb: 2 }}>
                Explore
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Link to="/courses" style={{ color: 'inherit', textDecoration: 'none' }}>All Courses</Link>
                <Link to="/about" style={{ color: 'inherit', textDecoration: 'none' }}>About Us</Link>
                <Link to="/contact" style={{ color: 'inherit', textDecoration: 'none' }}>Contact Us</Link>
              </Box>
            </Grid>
            <Grid item xs={6} md={3}>
              <Typography variant="subtitle2" sx={{ color: 'white', fontWeight: 'bold', mb: 2 }}>
                Contact Support
              </Typography>
              <Typography variant="body2">Email: support@skillforge.com</Typography>
              <Typography variant="body2">Hours: Mon-Fri 9AM - 6PM EST</Typography>
            </Grid>
          </Grid>
          <Divider sx={{ my: 4, borderColor: 'rgba(255,255,255,0.05)' }} />
          <Typography variant="body2" textAlign="center">
            © {new Date().getFullYear()} SkillForge Academy. All rights reserved.
          </Typography>
        </Container>
      </Box>
    </Box>
  );
};

export default LandingPage;
