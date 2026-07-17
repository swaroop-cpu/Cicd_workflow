import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Box,
  MenuItem,
  Divider,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  IconButton,
  List,
  ListItem,
  ListItemText,
  LinearProgress,
  useTheme,
  Grid,
} from '@mui/material';
import {
  ExpandMore,
  Delete,
  Add,
  Upload,
  ArrowBack,
  Movie,
  PictureAsPdf,
  Save,
} from '@mui/icons-material';
import Swal from 'sweetalert2';
import axios from 'axios';

export const AdminCourseEditor = () => {
  const theme = useTheme();
  const { id } = useParams(); // Course ID (if editing)
  const navigate = useNavigate();
  const isEditMode = Boolean(id);

  // Course Details State
  const [courseData, setCourseData] = useState({
    title: '',
    description: '',
    thumbnail: '',
    category: 'MERN Stack',
    difficulty: 'Beginner',
    price: 0,
    duration: 0,
  });

  // Curriculum State
  const [modules, setModules] = useState([]);
  const [newModuleTitle, setNewModuleTitle] = useState('');

  // Lesson Forms state (mapped by moduleId)
  const [lessonForms, setLessonForms] = useState({});

  // Upload Progress States
  const [uploadingField, setUploadingField] = useState(null); // 'thumbnail' or 'lesson-video-ID' or 'lesson-pdf-ID'
  const [uploadProgress, setUploadProgress] = useState(0);

  // Fetch Course details on edit
  const fetchCourseData = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/courses/${id}`);
      if (res.data.success) {
        const { title, description, thumbnail, category, difficulty, price, duration } = res.data.course;
        setCourseData({ title, description, thumbnail, category, difficulty, price, duration });
        setModules(res.data.modules);
      }
    } catch (err) {
      console.error(err);
      Swal.fire('Error', 'Failed to retrieve course curriculum.', 'error');
    }
  };

  useEffect(() => {
    if (isEditMode) {
      fetchCourseData();
    }
  }, [id]);

  // Handle Input Changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCourseData({ ...courseData, [name]: value });
  };

  // Upload File Helper (Cloudinary/Local)
  const handleFileUpload = async (e, field, lessonId = null) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    const identifier = lessonId ? `${field}-${lessonId}` : field;
    setUploadingField(identifier);
    setUploadProgress(0);

    try {
      const token = localStorage.getItem('token');
      const res = await axios.post('http://localhost:5000/api/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`,
        },
        onUploadProgress: (progressEvent) => {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadProgress(progress);
        },
      });

      if (res.data.success) {
        const uploadedUrl = res.data.url;
        
        if (lessonId) {
          // If uploading for a specific lesson form
          setLessonForms({
            ...lessonForms,
            [lessonId]: {
              ...lessonForms[lessonId],
              [field]: uploadedUrl,
            },
          });
        } else {
          // Uploading main thumbnail
          setCourseData({ ...courseData, thumbnail: uploadedUrl });
        }

        Swal.fire({ icon: 'success', title: 'File Uploaded', timer: 1000, showConfirmButton: false });
      }
    } catch (err) {
      console.error(err);
      Swal.fire('Upload Failed', err.response?.data?.message || 'Error occurred during file upload', 'error');
    } finally {
      setUploadingField(null);
      setUploadProgress(0);
    }
  };

  // Create or Update Course details
  const handleSaveCourse = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };
      
      let res;
      if (isEditMode) {
        res = await axios.put(`http://localhost:5000/api/courses/${id}`, courseData, config);
      } else {
        res = await axios.post('http://localhost:5000/api/courses', courseData, config);
      }

      if (res.data.success) {
        Swal.fire({
          icon: 'success',
          title: isEditMode ? 'Course Updated!' : 'Course Created!',
          text: isEditMode ? 'General details saved.' : 'Configure modules in edit mode.',
          confirmButtonText: 'Go to Dashboard',
        }).then(() => {
          if (!isEditMode) {
            navigate(`/admin/courses/${res.data.course._id}/edit`);
          } else {
            navigate('/admin/dashboard');
          }
        });
      }
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Failed to save course', 'error');
    }
  };

  // Create Module
  const handleAddModule = async () => {
    if (!newModuleTitle.trim()) return;
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(
        `http://localhost:5000/api/courses/${id}/modules`,
        { title: newModuleTitle, order: modules.length },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.success) {
        setNewModuleTitle('');
        fetchCourseData();
      }
    } catch (err) {
      Swal.fire('Error', 'Failed to create module', 'error');
    }
  };

  // Delete Module
  const handleDeleteModule = async (moduleId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:5000/api/courses/modules/${moduleId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchCourseData();
    } catch (err) {
      Swal.fire('Error', 'Failed to delete module', 'error');
    }
  };

  // Handle Local Lesson Form input changes
  const handleLessonFormChange = (moduleId, field, value) => {
    setLessonForms({
      ...lessonForms,
      [moduleId]: {
        ...lessonForms[moduleId],
        [field]: value,
      },
    });
  };

  // Add Lesson to Module
  const handleAddLesson = async (moduleId) => {
    const form = lessonForms[moduleId];
    if (!form || !form.title || !form.videoUrl) {
      Swal.fire('Validation Error', 'A lesson requires a title and a video URL.', 'warning');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(
        `http://localhost:5000/api/courses/${id}/lessons`,
        {
          title: form.title,
          videoUrl: form.videoUrl,
          pdfUrl: form.pdfUrl || '',
          moduleId,
          order: 0, // default order
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data.success) {
        // Clear form
        setLessonForms({
          ...lessonForms,
          [moduleId]: { title: '', videoUrl: '', pdfUrl: '' },
        });
        fetchCourseData();
      }
    } catch (err) {
      Swal.fire('Error', 'Failed to create lesson', 'error');
    }
  };

  // Delete Lesson
  const handleDeleteLesson = async (lessonId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:5000/api/courses/lessons/${lessonId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchCourseData();
    } catch (err) {
      Swal.fire('Error', 'Failed to delete lesson', 'error');
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 6 }}>
      {/* Back button */}
      <Box sx={{ mb: 4 }}>
        <Button onClick={() => navigate('/admin/dashboard')} startIcon={<ArrowBack />}>
          Back to Dashboard
        </Button>
      </Box>

      {/* General Settings */}
      <Card sx={{ mb: 5, background: theme.palette.background.glass }}>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h5" fontWeight="bold" sx={{ mb: 3 }}>
            {isEditMode ? 'Edit Course Settings' : 'Create New Course'}
          </Typography>

          <Box component="form" onSubmit={handleSaveCourse} sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <TextField
                  name="title"
                  label="Course Title"
                  value={courseData.title}
                  onChange={handleInputChange}
                  fullWidth
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  name="description"
                  label="Course Description"
                  value={courseData.description}
                  onChange={handleInputChange}
                  multiline
                  rows={3}
                  fullWidth
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  select
                  name="category"
                  label="Category"
                  value={courseData.category}
                  onChange={handleInputChange}
                  fullWidth
                >
                  <MenuItem value="MERN Stack">MERN Stack</MenuItem>
                  <MenuItem value="Python">Python</MenuItem>
                  <MenuItem value="DevOps">DevOps</MenuItem>
                  <MenuItem value="JavaScript">JavaScript</MenuItem>
                  <MenuItem value="React">React</MenuItem>
                  <MenuItem value="Node.js">Node.js</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  select
                  name="difficulty"
                  label="Difficulty Level"
                  value={courseData.difficulty}
                  onChange={handleInputChange}
                  fullWidth
                >
                  <MenuItem value="Beginner">Beginner</MenuItem>
                  <MenuItem value="Intermediate">Intermediate</MenuItem>
                  <MenuItem value="Advanced">Advanced</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  name="price"
                  type="number"
                  label="Price (₹)"
                  value={courseData.price}
                  onChange={handleInputChange}
                  fullWidth
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  name="duration"
                  type="number"
                  label="Duration (Hours)"
                  value={courseData.duration}
                  onChange={handleInputChange}
                  fullWidth
                  required
                />
              </Grid>

              {/* Thumbnail upload link */}
              <Grid item xs={12}>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center' }}>
                  <TextField
                    name="thumbnail"
                    label="Thumbnail Image URL"
                    value={courseData.thumbnail}
                    onChange={handleInputChange}
                    fullWidth
                    sx={{ flexGrow: 1 }}
                  />
                  <Button variant="outlined" component="label" startIcon={<Upload />} sx={{ height: 56, flexShrink: 0 }}>
                    Upload Image
                    <input type="file" accept="image/*" hidden onChange={(e) => handleFileUpload(e, 'thumbnail')} />
                  </Button>
                </Box>
                {uploadingField === 'thumbnail' && (
                  <Box sx={{ width: '100%', mt: 1 }}>
                    <LinearProgress variant="determinate" value={uploadProgress} />
                    <Typography variant="caption">Uploading thumbnail: {uploadProgress}%</Typography>
                  </Box>
                )}
              </Grid>
            </Grid>

            <Button type="submit" variant="contained" size="large" startIcon={<Save />} sx={{ py: 1.5 }}>
              {isEditMode ? 'Save General Settings' : 'Create Course & Continue'}
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Module/Lesson Builder - Enabled ONLY when Course is created */}
      {isEditMode ? (
        <Card sx={{ background: theme.palette.background.glass }}>
          <CardContent sx={{ p: 4 }}>
            <Typography variant="h5" fontWeight="bold" sx={{ mb: 3 }}>
              Academy Curriculum Builder
            </Typography>

            {/* Modules accordions */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mb: 4 }}>
              {modules.map((mod) => (
                <Accordion key={mod._id} sx={{ border: '1px solid rgba(0,0,0,0.06)', boxShadow: 'none' }}>
                  <AccordionSummary expandMoreIcon={<ExpandMore />}>
                    <Box sx={{ display: 'flex', flexGrow: 1, justifyContent: 'space-between', alignItems: 'center', pr: 2 }}>
                      <Typography fontWeight="bold">{mod.title}</Typography>
                      <IconButton onClick={() => handleDeleteModule(mod._id)} color="error" size="small">
                        <Delete />
                      </IconButton>
                    </Box>
                  </AccordionSummary>
                  <AccordionDetails>
                    {/* Lessons list under module */}
                    <List sx={{ p: 0, mb: 3 }}>
                      {mod.lessons?.map((les) => (
                        <ListItem
                          key={les._id}
                          secondaryAction={
                            <IconButton edge="end" onClick={() => handleDeleteLesson(les._id)} color="error" size="small">
                              <Delete />
                            </IconButton>
                          }
                          sx={{ borderBottom: '1px dashed rgba(0,0,0,0.05)' }}
                        >
                          <ListItemText primary={les.title} secondary={les.videoUrl} />
                        </ListItem>
                      ))}
                    </List>

                    <Divider sx={{ my: 2 }} />

                    {/* Add Lesson to this module Form */}
                    <Typography variant="subtitle2" fontWeight="bold" sx={{ mb: 2 }}>
                      Add Lesson
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <TextField
                        size="small"
                        label="Lesson Title"
                        value={lessonForms[mod._id]?.title || ''}
                        onChange={(e) => handleLessonFormChange(mod._id, 'title', e.target.value)}
                        fullWidth
                      />
                      
                      {/* Video URL & file picker */}
                      <Grid container spacing={2}>
                        <Grid item xs={12} sm={8}>
                          <TextField
                            size="small"
                            label="Video URL"
                            value={lessonForms[mod._id]?.videoUrl || ''}
                            onChange={(e) => handleLessonFormChange(mod._id, 'videoUrl', e.target.value)}
                            fullWidth
                          />
                        </Grid>
                        <Grid item xs={12} sm={4}>
                          <Button variant="outlined" component="label" fullWidth startIcon={<Movie />} size="small" sx={{ height: 40 }}>
                            Upload Video
                            <input type="file" accept="video/*" hidden onChange={(e) => handleFileUpload(e, 'videoUrl', mod._id)} />
                          </Button>
                        </Grid>
                        {uploadingField === `videoUrl-${mod._id}` && (
                          <Grid item xs={12}>
                            <LinearProgress variant="determinate" value={uploadProgress} />
                            <Typography variant="caption">Uploading video: {uploadProgress}%</Typography>
                          </Grid>
                        )}
                      </Grid>

                      {/* PDF URL & file picker */}
                      <Grid container spacing={2}>
                        <Grid item xs={12} sm={8}>
                          <TextField
                            size="small"
                            label="PDF Resources URL (Optional)"
                            value={lessonForms[mod._id]?.pdfUrl || ''}
                            onChange={(e) => handleLessonFormChange(mod._id, 'pdfUrl', e.target.value)}
                            fullWidth
                          />
                        </Grid>
                        <Grid item xs={12} sm={4}>
                          <Button variant="outlined" component="label" fullWidth startIcon={<PictureAsPdf />} size="small" sx={{ height: 40 }}>
                            Upload PDF
                            <input type="file" accept=".pdf" hidden onChange={(e) => handleFileUpload(e, 'pdfUrl', mod._id)} />
                          </Button>
                        </Grid>
                        {uploadingField === `pdfUrl-${mod._id}` && (
                          <Grid item xs={12}>
                            <LinearProgress variant="determinate" value={uploadProgress} />
                            <Typography variant="caption">Uploading PDF: {uploadProgress}%</Typography>
                          </Grid>
                        )}
                      </Grid>

                      <Button
                        variant="contained"
                        size="small"
                        startIcon={<Add />}
                        onClick={() => handleAddLesson(mod._id)}
                        sx={{ alignSelf: 'flex-start', mt: 1 }}
                      >
                        Save Lesson
                      </Button>
                    </Box>
                  </AccordionDetails>
                </Accordion>
              ))}
            </Box>

            {/* Add Module Box */}
            <Divider sx={{ my: 3 }} />
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                label="New Module Title"
                size="small"
                value={newModuleTitle}
                onChange={(e) => setNewModuleTitle(e.target.value)}
                sx={{ flexGrow: 1 }}
              />
              <Button variant="outlined" startIcon={<Add />} onClick={handleAddModule}>
                Create Module
              </Button>
            </Box>
          </CardContent>
        </Card>
      ) : (
        <Card sx={{ p: 4, textAlign: 'center', background: theme.palette.background.glass }}>
          <Typography color="text.secondary">
            Save the initial general course settings first in order to activate the Curriculum Builder.
          </Typography>
        </Card>
      )}
    </Container>
  );
};

export default AdminCourseEditor;
