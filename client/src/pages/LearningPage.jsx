import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  Box,
  Grid,
  Typography,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Button,
  Tabs,
  Tab,
  TextField,
  Divider,
  Paper,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  LinearProgress,
  useTheme,
} from '@mui/material';
import {
  CheckCircle,
  PlayCircleFilled,
  Lock,
  ArrowBack,
  ChevronLeft,
  ChevronRight,
  Download,
  NoteAdd,
  Delete,
  Forum,
} from '@mui/icons-material';
import ReactPlayer from 'react-player';
import Swal from 'sweetalert2';
import axios from 'axios';

export const LearningPage = () => {
  const theme = useTheme();
  const { courseId } = useParams();
  const navigate = useNavigate();
  const playerRef = useRef(null);

  const { user } = useSelector((state) => state.auth);

  // States
  const [course, setCourse] = useState(null);
  const [modules, setModules] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [progress, setProgress] = useState(null);
  const [activeLesson, setActiveLesson] = useState(null);
  
  // Player state
  const [playbackRate, setPlaybackRate] = useState(1);
  
  // Tab states
  const [activeTab, setActiveTab] = useState(0);
  
  // Interactive Notes State
  const [notes, setNotes] = useState([]);
  const [noteText, setNoteText] = useState('');

  // Comments state
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');

  // Fetch full details
  const fetchLearningData = async () => {
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };
      
      // Get course modules
      const courseRes = await axios.get(`http://localhost:5000/api/courses/${courseId}`);
      if (courseRes.data.success) {
        setCourse(courseRes.data.course);
        setModules(courseRes.data.modules);
      }

      // Get progress + lock-sorted lessons
      const progressRes = await axios.get(`http://localhost:5000/api/progress/${courseId}`, config);
      if (progressRes.data.success) {
        setProgress(progressRes.data.progress);
        setLessons(progressRes.data.lessons);

        // Find initial active lesson: last watched, or first unlocked/uncompleted lesson
        const sorted = progressRes.data.lessons;
        const lastWatchedId = progressRes.data.progress.lastWatched;
        
        let initialLesson = sorted.find((l) => l._id === lastWatchedId);
        if (!initialLesson) {
          initialLesson = sorted.find((l) => !l.isCompleted && !l.isLocked) || sorted[0];
        }
        setActiveLesson(initialLesson);
      }
    } catch (err) {
      console.error(err);
      Swal.fire({ icon: 'error', title: 'Error loading curriculum', text: err.response?.data?.message || err.message });
    }
  };

  useEffect(() => {
    fetchLearningData();
  }, [courseId]);

  // Load notes from local storage on lesson switch (scoped to user and lesson)
  useEffect(() => {
    if (activeLesson && user) {
      const storageKey = `notes_${user._id}_${activeLesson._id}`;
      const savedNotes = localStorage.getItem(storageKey);
      setNotes(savedNotes ? JSON.parse(savedNotes) : []);
    }
  }, [activeLesson, user]);

  const handleLessonClick = (lesson) => {
    if (lesson.isLocked) {
      Swal.fire({
        icon: 'warning',
        title: 'Lesson Locked',
        text: 'You must complete the previous lessons in order to unlock this video.',
      });
      return;
    }
    setActiveLesson(lesson);
  };

  // Trigger completion backend call
  const handleMarkComplete = async () => {
    if (!activeLesson) return;
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };
      
      const res = await axios.post(
        `http://localhost:5000/api/progress/${courseId}/complete-lesson`,
        { lessonId: activeLesson._id },
        config
      );

      if (res.data.success) {
        setProgress(res.data.progress);
        setLessons(res.data.lessons);
        
        // Show certificate popup if unlocked
        if (res.data.certificate) {
          Swal.fire({
            icon: 'success',
            title: 'Congratulations!',
            text: 'You have completed all lessons and earned your Certificate!',
            showCancelButton: true,
            confirmButtonText: 'View Certificate',
            cancelButtonText: 'Great!',
          }).then((result) => {
            if (result.isConfirmed) {
              navigate(`/certificate/${res.data.certificate.certificateId}`);
            }
          });
        } else {
          Swal.fire({ icon: 'success', title: 'Lesson Completed', timer: 1000, showConfirmButton: false });
        }

        // Find next unlocked lesson to transition
        const currentIndex = lessons.findIndex((l) => l._id === activeLesson._id);
        if (currentIndex > -1 && currentIndex + 1 < lessons.length) {
          const nextLesson = res.data.lessons[currentIndex + 1];
          if (!nextLesson.isLocked) {
            setActiveLesson(nextLesson);
          }
        }
      }
    } catch (err) {
      console.error(err);
      Swal.fire({ icon: 'error', title: 'Failed to save progress', text: err.response?.data?.message || err.message });
    }
  };

  // Add note with timestamp
  const handleAddNote = () => {
    if (!noteText.trim()) return;
    
    // Get current video timestamp
    let timestamp = '00:00';
    if (playerRef.current) {
      const elapsedSeconds = playerRef.current.getCurrentTime();
      const mins = Math.floor(elapsedSeconds / 60).toString().padStart(2, '0');
      const secs = Math.floor(elapsedSeconds % 60).toString().padStart(2, '0');
      timestamp = `${mins}:${secs}`;
    }

    const newNote = {
      id: Date.now(),
      timestamp,
      text: noteText,
    };

    const updatedNotes = [...notes, newNote];
    setNotes(updatedNotes);
    
    const storageKey = `notes_${user._id}_${activeLesson._id}`;
    localStorage.setItem(storageKey, JSON.stringify(updatedNotes));
    setNoteText('');
  };

  // Delete note
  const handleDeleteNote = (noteId) => {
    const updatedNotes = notes.filter((n) => n.id !== noteId);
    setNotes(updatedNotes);
    const storageKey = `notes_${user._id}_${activeLesson._id}`;
    localStorage.setItem(storageKey, JSON.stringify(updatedNotes));
  };

  // Post Discussion Comment
  const handleAddComment = () => {
    if (!commentText.trim()) return;
    const newComment = {
      id: Date.now(),
      user: user.name,
      text: commentText,
      date: new Date().toLocaleDateString(),
    };
    setComments([newComment, ...comments]);
    setCommentText('');
  };

  return (
    <Box sx={{ display: 'flex', height: '100vh', overflow: 'hidden', background: theme.palette.background.default }}>
      {/* Left Drawer Curriculum */}
      <Box
        sx={{
          width: { xs: 260, md: 320 },
          flexShrink: 0,
          borderRight: '1px solid',
          borderColor: theme.palette.border.glass,
          background: theme.palette.background.glass,
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
        }}
      >
        {/* Sidebar Header */}
        <Box sx={{ p: 2.5, borderBottom: '1px solid', borderColor: theme.palette.border.glass }}>
          <Button component={Link} to="/dashboard" startIcon={<ArrowBack />} sx={{ mb: 1, p: 0, '&:hover': { background: 'transparent' } }}>
            Back to Dashboard
          </Button>
          <Typography variant="h6" fontWeight="bold" noWrap>
            {course?.title || 'Learning Portal'}
          </Typography>
          <Box sx={{ mt: 1.5 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
              <Typography variant="caption" color="text.secondary">
                Progress
              </Typography>
              <Typography variant="caption" fontWeight="bold">
                {progress?.progressPercentage || 0}%
              </Typography>
            </Box>
            <LinearProgress variant="determinate" value={progress?.progressPercentage || 0} sx={{ height: 6, borderRadius: 3 }} />
          </Box>
        </Box>

        {/* Lesson List */}
        <Box sx={{ flexGrow: 1, overflowY: 'auto', p: 1.5 }}>
          {modules.map((mod) => (
            <Box key={mod._id} sx={{ mb: 2 }}>
              <Typography variant="subtitle2" fontWeight="bold" color="primary" sx={{ px: 2, py: 1 }}>
                {mod.title}
              </Typography>
              <List sx={{ p: 0 }}>
                {lessons
                  .filter((les) => les.moduleId === mod._id)
                  .map((les) => {
                    const isActive = activeLesson?._id === les._id;
                    return (
                      <ListItem key={les._id} disablePadding sx={{ mb: 0.5 }}>
                        <ListItemButton
                          onClick={() => handleLessonClick(les)}
                          selected={isActive}
                          sx={{
                            borderRadius: 2,
                            py: 1,
                            backgroundColor: isActive ? 'rgba(37, 99, 235, 0.08) !important' : 'transparent',
                          }}
                        >
                          <ListItemIcon sx={{ minWidth: 32 }}>
                            {les.isCompleted ? (
                              <CheckCircle fontSize="small" color="success" />
                            ) : les.isLocked ? (
                              <Lock fontSize="small" sx={{ color: 'text.secondary' }} />
                            ) : (
                              <PlayCircleFilled fontSize="small" color="primary" />
                            )}
                          </ListItemIcon>
                          <ListItemText
                            primary={les.title}
                            primaryTypographyProps={{
                              variant: 'body2',
                              fontWeight: isActive ? 'bold' : 'normal',
                              color: les.isLocked ? 'text.secondary' : 'text.primary',
                            }}
                          />
                        </ListItemButton>
                      </ListItem>
                    );
                  })}
              </List>
            </Box>
          ))}
        </Box>
      </Box>

      {/* Right Column: Player and Tabs info */}
      <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', height: '100%', overflowY: 'auto' }}>
        {activeLesson ? (
          <Box sx={{ p: { xs: 2, md: 4 }, display: 'flex', flexDirection: 'column', gap: 3 }}>
            {/* Player Container */}
            <Paper sx={{ overflow: 'hidden', display: 'flex', flexDirection: 'column', borderRadius: 4 }}>
              <Box sx={{ width: '100%', height: { xs: 240, sm: 400, md: 500 }, backgroundColor: 'black' }}>
                <ReactPlayer
                  ref={playerRef}
                  url={activeLesson.videoUrl}
                  width="100%"
                  height="100%"
                  controls
                  playbackRate={playbackRate}
                  onEnded={handleMarkComplete}
                />
              </Box>

              {/* Player Controllers below bar */}
              <Box sx={{ p: 2.5, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
                <Box>
                  <Typography variant="h6" fontWeight="bold">
                    {activeLesson.title}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  {/* Speed Selector */}
                  <FormControl size="small" sx={{ minWidth: 100 }}>
                    <InputLabel>Speed</InputLabel>
                    <Select
                      value={playbackRate}
                      label="Speed"
                      onChange={(e) => setPlaybackRate(e.target.value)}
                    >
                      <MenuItem value={0.5}>0.5x</MenuItem>
                      <MenuItem value={1}>1.0x (Normal)</MenuItem>
                      <MenuItem value={1.25}>1.25x</MenuItem>
                      <MenuItem value={1.5}>1.5x</MenuItem>
                      <MenuItem value={2}>2.0x</MenuItem>
                    </Select>
                  </FormControl>

                  <Button
                    onClick={handleMarkComplete}
                    variant="contained"
                    color="success"
                    startIcon={<CheckCircle />}
                  >
                    Mark Complete
                  </Button>
                </Box>
              </Box>
            </Paper>

            {/* Tabs panel for Notes / Resources / Comments */}
            <Box>
              <Tabs value={activeTab} onChange={(e, val) => setActiveTab(val)} sx={{ borderBottom: '1px solid rgba(0,0,0,0.08)' }}>
                <Tab label="Interactive Notes" />
                <Tab label="Resources" />
                <Tab label="Q&A Discussion" />
              </Tabs>

              {/* Notes Tab */}
              {activeTab === 0 && (
                <Box sx={{ py: 3, display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <Box sx={{ display: 'flex', gap: 1.5 }}>
                    <TextField
                      placeholder="Add a new note at this video timestamp..."
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                      fullWidth
                      size="small"
                    />
                    <Button variant="outlined" startIcon={<NoteAdd />} onClick={handleAddNote}>
                      Save Note
                    </Button>
                  </Box>

                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                    {notes.length === 0 ? (
                      <Typography variant="body2" color="text.secondary">
                        No notes saved for this lesson. Type above to record timestamps.
                      </Typography>
                    ) : (
                      notes.map((note) => (
                        <Paper key={note.id} sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                            <Typography
                              variant="caption"
                              fontWeight="bold"
                              sx={{
                                px: 1,
                                py: 0.5,
                                bg: 'rgba(37,99,235,0.1)',
                                color: theme.palette.primary.main,
                                borderRadius: 1,
                              }}
                            >
                              {note.timestamp}
                            </Typography>
                            <Typography variant="body2">{note.text}</Typography>
                          </Box>
                          <IconButton onClick={() => handleDeleteNote(note.id)} color="error" size="small">
                            <Delete />
                          </IconButton>
                        </Paper>
                      ))
                    )}
                  </Box>
                </Box>
              )}

              {/* Resources Tab */}
              {activeTab === 1 && (
                <Box sx={{ py: 3 }}>
                  {activeLesson.pdfUrl ? (
                    <Paper sx={{ p: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                        <Download color="primary" />
                        <Box>
                          <Typography variant="body2" fontWeight="bold">
                            Lesson Notes & PDF Resource
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Download course materials to study offline.
                          </Typography>
                        </Box>
                      </Box>
                      <Button
                        href={activeLesson.pdfUrl}
                        target="_blank"
                        variant="contained"
                        size="small"
                        startIcon={<Download />}
                      >
                        Download PDF
                      </Button>
                    </Paper>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      No external downloads or PDF documents are assigned to this lesson.
                    </Typography>
                  )}
                </Box>
              )}

              {/* Q&A Discussion Tab */}
              {activeTab === 2 && (
                <Box sx={{ py: 3, display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <Box sx={{ display: 'flex', gap: 1.5 }}>
                    <TextField
                      placeholder="Ask a question or start a discussion..."
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      fullWidth
                      size="small"
                    />
                    <Button variant="outlined" startIcon={<Forum />} onClick={handleAddComment}>
                      Post
                    </Button>
                  </Box>

                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                    {comments.length === 0 ? (
                      <Typography variant="body2" color="text.secondary">
                        No discussion posts yet. Share questions or help peers.
                      </Typography>
                    ) : (
                      comments.map((comm) => (
                        <Box key={comm.id} sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
                          <Avatar sx={{ width: 32, height: 32, fontSize: '0.85rem' }}>{comm.user.charAt(0).toUpperCase()}</Avatar>
                          <Box>
                            <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
                              <Typography variant="body2" fontWeight="bold">
                                {comm.user}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {comm.date}
                              </Typography>
                            </Box>
                            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                              {comm.text}
                            </Typography>
                          </Box>
                        </Box>
                      ))
                    )}
                  </Box>
                </Box>
              )}
            </Box>
          </Box>
        ) : (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
            <CircularProgress />
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default LearningPage;
