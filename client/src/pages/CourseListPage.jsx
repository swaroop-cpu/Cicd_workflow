import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  Container,
  Grid,
  Typography,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Card,
  CardContent,
  CardMedia,
  Box,
  Pagination,
  Skeleton,
  InputAdornment,
  useTheme,
  Button,
  IconButton,
} from '@mui/material';
import { Search, Star, FilterList, StarBorder } from '@mui/icons-material';
import { fetchCourses } from '../redux/slices/courseSlice';

export const CourseListPage = () => {
  const theme = useTheme();
  const dispatch = useDispatch();

  const { courses, totalPages, currentPage, isLoading } = useSelector((state) => state.courses);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [difficulty, setDifficulty] = useState('All');
  const [price, setPrice] = useState('All');
  const [page, setPage] = useState(1);

  // Debounced search trigger
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      dispatch(fetchCourses({ search, category, difficulty, price, page }));
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [search, category, difficulty, price, page, dispatch]);

  const handlePageChange = (event, value) => {
    setPage(value);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClearFilters = () => {
    setSearch('');
    setCategory('All');
    setDifficulty('All');
    setPrice('All');
    setPage(1);
  };

  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      <Box sx={{ mb: 5 }}>
        <Typography variant="h3" fontWeight="bold" gutterBottom>
          Explore Courses
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Find your next coding adventure and expand your tech credentials.
        </Typography>
      </Box>

      <Grid container spacing={4}>
        {/* Sidebar Filters */}
        <Grid item xs={12} md={3}>
          <Card sx={{ p: 3, position: 'sticky', top: 100, background: theme.palette.background.glass, display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h6" fontWeight="bold" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <FilterList /> Filters
              </Typography>
              <Button size="small" onClick={handleClearFilters} sx={{ p: 0, minWidth: 'auto' }}>
                Clear
              </Button>
            </Box>

            {/* Search */}
            <TextField
              placeholder="Search courses..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
              }}
              fullWidth
            />

            {/* Category Select */}
            <FormControl fullWidth>
              <InputLabel>Category</InputLabel>
              <Select
                value={category}
                label="Category"
                onChange={(e) => { setCategory(e.target.value); setPage(1); }}
              >
                <MenuItem value="All">All Categories</MenuItem>
                <MenuItem value="MERN Stack">MERN Stack</MenuItem>
                <MenuItem value="Python">Python</MenuItem>
                <MenuItem value="DevOps">DevOps</MenuItem>
                <MenuItem value="JavaScript">JavaScript</MenuItem>
                <MenuItem value="React">React</MenuItem>
                <MenuItem value="Node.js">Node.js</MenuItem>
              </Select>
            </FormControl>

            {/* Difficulty Select */}
            <FormControl fullWidth>
              <InputLabel>Difficulty</InputLabel>
              <Select
                value={difficulty}
                label="Difficulty"
                onChange={(e) => { setDifficulty(e.target.value); setPage(1); }}
              >
                <MenuItem value="All">All Levels</MenuItem>
                <MenuItem value="Beginner">Beginner</MenuItem>
                <MenuItem value="Intermediate">Intermediate</MenuItem>
                <MenuItem value="Advanced">Advanced</MenuItem>
              </Select>
            </FormControl>

            {/* Price Select */}
            <FormControl fullWidth>
              <InputLabel>Price</InputLabel>
              <Select
                value={price}
                label="Price"
                onChange={(e) => { setPrice(e.target.value); setPage(1); }}
              >
                <MenuItem value="All">All Prices</MenuItem>
                <MenuItem value="Free">Free</MenuItem>
                <MenuItem value="Paid">Paid</MenuItem>
              </Select>
            </FormControl>
          </Card>
        </Grid>

        {/* Course Catalog Grid */}
        <Grid item xs={12} md={9} sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {isLoading ? (
            <Grid container spacing={3}>
              {[...Array(6)].map((_, i) => (
                <Grid item xs={12} sm={6} key={i}>
                  <Card>
                    <Skeleton variant="rectangular" height={180} />
                    <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                      <Skeleton variant="text" width="60%" height={24} />
                      <Skeleton variant="text" width="90%" height={32} />
                      <Skeleton variant="text" width="40%" height={20} />
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          ) : courses.length === 0 ? (
            <Card sx={{ p: 6, textAlign: 'center', background: theme.palette.background.glass }}>
              <Typography variant="h6" color="text.secondary" gutterBottom>
                No courses found
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Try relaxing your search terms or filter constraints.
              </Typography>
              <Button variant="contained" onClick={handleClearFilters}>
                Reset Search
              </Button>
            </Card>
          ) : (
            <>
              <Grid container spacing={3}>
                {courses.map((course) => (
                  <Grid item xs={12} sm={6} key={course._id}>
                    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-4px)' } }}>
                      <CardMedia
                        component="img"
                        height="180"
                        image={course.thumbnail || 'https://via.placeholder.com/300x180.png?text=SkillForge+Course'}
                        alt={course.title}
                      />
                      <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography
                            variant="caption"
                            sx={{
                              px: 1.5,
                              py: 0.5,
                              borderRadius: 2,
                              background: 'rgba(37, 99, 235, 0.1)',
                              color: theme.palette.primary.main,
                              fontWeight: 'bold',
                            }}
                          >
                            {course.category}
                          </Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <Star fontSize="small" sx={{ color: '#FBBF24' }} />
                            <Typography variant="caption" fontWeight="bold">
                              {course.rating || 0}
                            </Typography>
                          </Box>
                        </Box>

                        <Typography
                          variant="h6"
                          fontWeight="bold"
                          component={Link}
                          to={`/courses/${course._id}`}
                          sx={{ color: 'inherit', textDecoration: 'none', '&:hover': { color: theme.palette.primary.main } }}
                        >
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
                  </Grid>
                ))}
              </Grid>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                  <Pagination
                    count={totalPages}
                    page={currentPage}
                    onChange={handlePageChange}
                    color="primary"
                    size="large"
                  />
                </Box>
              )}
            </>
          )}
        </Grid>
      </Grid>
    </Container>
  );
};

export default CourseListPage;
