import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  CardActions,
  CardMedia,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Fab,
  useTheme,
  useMediaQuery,
  AppBar,
  Toolbar,
  Avatar,
  Divider,
  Alert,
  Snackbar,
  CircularProgress,
  ImageList,
  ImageListItem,
  ImageListItemBar,
  Paper,
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  School,
  Person,
  Logout,
  LocationOn,
  Phone,
  Email,
  AttachMoney,
  People,
  Visibility,
  VisibilityOff,
  CloudUpload,
  Close,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { daycareAPI } from '../utils/api';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  
  const [daycares, setDaycares] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingDaycare, setEditingDaycare] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    phone: '',
    email: '',
    description: '',
    capacity: '',
    hourly_rate: '',
    status: 'active',
    google_map_location: '',
    logo_image: '',
    display_image: '',
    images: [],
  });

  useEffect(() => {
    fetchDaycares();
  }, []);

  const fetchDaycares = async () => {
    try {
      setLoading(true);
      // Use the managed schools endpoint for admin users
      const data = await daycareAPI.getManaged();
      setDaycares(data);
    } catch (error) {
      console.error('Error fetching daycares:', error);
      setSnackbar({ open: true, message: 'Failed to fetch daycares', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (daycare = null) => {
    if (daycare) {
      setEditingDaycare(daycare);
      setFormData(daycare);
    } else {
      setEditingDaycare(null);
      setFormData({
        name: '',
        address: '',
        phone: '',
        email: '',
        description: '',
        capacity: '',
        hourly_rate: '',
        status: 'active',
        google_map_location: '',
        logo_image: '',
        display_image: '',
        images: [],
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingDaycare(null);
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleAddImage = () => {
    const newImage = prompt('Enter image URL:');
    if (newImage) {
      setFormData(prev => ({
        ...prev,
        images: [...prev.images, newImage]
      }));
    }
  };

  const handleRemoveImage = (index) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async () => {
    try {
      const submitData = {
        ...formData,
        capacity: parseInt(formData.capacity),
        hourly_rate: parseFloat(formData.hourly_rate),
      };

             if (editingDaycare) {
         await daycareAPI.update(editingDaycare._id, submitData);
         setSnackbar({ open: true, message: 'Daycare updated successfully!', severity: 'success' });
       } else {
        await daycareAPI.create(submitData);
        setSnackbar({ open: true, message: 'Daycare created successfully!', severity: 'success' });
      }
      
      handleCloseDialog();
      fetchDaycares();
    } catch (error) {
      console.error('Error saving daycare:', error);
      setSnackbar({ open: true, message: 'Failed to save daycare', severity: 'error' });
    }
  };

  const handleDelete = async (daycareId) => {
    if (window.confirm('Are you sure you want to delete this daycare?')) {
      try {
        await daycareAPI.delete(daycareId);
        setSnackbar({ open: true, message: 'Daycare deleted successfully!', severity: 'success' });
        fetchDaycares();
      } catch (error) {
        console.error('Error deleting daycare:', error);
        setSnackbar({ open: true, message: 'Failed to delete daycare', severity: 'error' });
      }
    }
  };

  return (
         <Box sx={{ backgroundColor: '#FAF3E0', minHeight: '100vh' }}>
      {/* App Bar */}
      <AppBar position="static" elevation={0} sx={{ backgroundColor: 'white', color: 'text.primary' }}>
        <Toolbar>
          <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
            <School sx={{ fontSize: 32, color: 'primary.main', mr: 1 }} />
            <Typography variant="h6" component="h1" color="primary" fontWeight="bold">
              Admin Dashboard
            </Typography>
          </Box>
          
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Avatar sx={{ 
                bgcolor: 'primary.main', 
                width: { xs: 32, md: 40 }, 
                height: { xs: 32, md: 40 },
                fontSize: { xs: '1rem', md: '1.25rem' }
              }}>
                {user?.name?.charAt(0)?.toUpperCase() || 'A'}
              </Avatar>
              <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
                <Typography variant="body2" fontWeight="600" color="text.primary">
                  {user?.name || 'Admin'}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {user?.role?.toUpperCase() || 'ADMIN'}
                </Typography>
              </Box>
            </Box>
            <Button
              variant="outlined"
              startIcon={<Logout />}
              onClick={logout}
              sx={{ borderRadius: 2 }}
              size={isMobile ? 'small' : 'medium'}
            >
              Logout
            </Button>
          </Box>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ py: 3 }}>
        {/* Welcome Section */}
                           <Paper 
            elevation={2} 
            sx={{ 
              p: { xs: 3, md: 4 }, 
              mb: 4, 
              borderRadius: 3,
              background: 'linear-gradient(135deg, #6BCB77 0%, #FF6F61 100%)',
              color: 'white'
            }}
          >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
            <Box>
              <Typography variant="h4" component="h2" fontWeight="bold" sx={{ fontSize: { xs: '1.5rem', md: '2rem' } }}>
                Welcome back, {user?.name || 'Admin'}! 👋
              </Typography>
              <Typography variant="h6" sx={{ opacity: 0.9, mt: 1 }}>
                Manage your daycare centers and monitor operations
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <Box sx={{ textAlign: 'center', minWidth: 80 }}>
                <Typography variant="h4" fontWeight="bold">
                  {daycares.length}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  Daycares
                </Typography>
              </Box>
              <Box sx={{ textAlign: 'center', minWidth: 80 }}>
                <Typography variant="h4" fontWeight="bold">
                  {daycares.filter(d => d.status === 'active').length}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  Active
                </Typography>
              </Box>
            </Box>
          </Box>
        </Paper>

        {/* Header Section */}
        <Box sx={{ 
          display: 'flex', 
          flexDirection: { xs: 'column', md: 'row' },
          justifyContent: 'space-between', 
          alignItems: { xs: 'stretch', md: 'center' }, 
          mb: 4,
          gap: { xs: 2, md: 0 }
        }}>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h4" component="h2" fontWeight="bold" sx={{ 
              fontSize: { xs: '1.5rem', sm: '1.75rem', md: '2.125rem' },
              lineHeight: { xs: 1.2, md: 1.3 }
            }}>
              Daycare Management
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ 
              mt: 1,
              fontSize: { xs: '0.875rem', md: '1rem' }
            }}>
              Create, edit, and manage daycare centers in your network
            </Typography>
          </Box>
                     <Button
             variant="contained"
             startIcon={<Add />}
             onClick={() => handleOpenDialog()}
             sx={{
               borderRadius: 3,
               px: { xs: 3, md: 4 },
               py: { xs: 1.5, md: 2 },
               fontSize: { xs: '1rem', md: '1.125rem' },
               fontWeight: 600,
               boxShadow: 3,
               minHeight: { xs: 48, md: 56 },
               '&:hover': {
                 transform: 'translateY(-2px)',
                 boxShadow: 6,
               },
               transition: 'all 0.3s ease',
             }}
           >
             Add Daycare
           </Button>
        </Box>

        {/* Daycares Grid */}
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress size={60} />
          </Box>
        ) : (
                     <Grid container spacing={{ xs: 1.5, sm: 2 }}>
             {daycares.map((daycare) => (
               <Grid item xs={12} sm={6} md={4} lg={4} xl={3} key={daycare._id}>
                                 <Card 
                   sx={{ 
                     height: '100%',
                     maxWidth: { lg: 350, xl: 400 },
                     borderRadius: { xs: 2, md: 3 },
                     transition: 'all 0.3s ease',
                     cursor: 'pointer',
                     '&:hover': {
                       transform: 'translateY(-6px)',
                       boxShadow: 8,
                     },
                     '&:active': {
                       transform: 'translateY(-2px)',
                     },
                   }}
                 >
                                     <CardMedia
                     component="img"
                     height={{ xs: 80, sm: 100, md: 120 }}
                     image={daycare.display_image || daycare.logo_image || 'https://via.placeholder.com/400x200?text=Daycare'}
                     alt={daycare.name}
                     sx={{ 
                       objectFit: 'cover',
                       position: 'relative',
                       '&::after': {
                         content: '""',
                         position: 'absolute',
                         top: 0,
                         left: 0,
                         right: 0,
                         bottom: 0,
                         background: 'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.1) 100%)',
                       }
                     }}
                   />
                  
                                                         <CardContent sx={{ p: { xs: 1, sm: 1.5, md: 2 } }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                        <Typography variant="h6" fontWeight="600" sx={{ 
                          flex: 1, 
                          fontSize: { xs: '0.8rem', sm: '0.9rem', md: '1rem' },
                          lineHeight: 1.1,
                          minHeight: { xs: '1.5rem', sm: 'auto' }
                        }}>
                          {daycare.name}
                        </Typography>
                        <Chip 
                          label={daycare.status} 
                          color={daycare.status === 'active' ? 'success' : daycare.status === 'pending' ? 'secondary' : 'default'}
                          size="small"
                          sx={{ 
                            fontWeight: 600,
                            fontSize: { xs: '0.65rem', md: '0.75rem' },
                            height: { xs: 20, md: 24 }
                          }}
                        />
                      </Box>

                      <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.7rem', md: '0.8rem' }, mb: 0.5 }}>
                        {daycare.address}
                      </Typography>

                      <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.7rem', md: '0.8rem' }, mb: 0.5 }}>
                        {daycare.phone}
                      </Typography>

                      <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.7rem', md: '0.8rem' }, mb: 0.5 }}>
                        {daycare.email}
                      </Typography>

                      <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.7rem', md: '0.8rem' }, mb: 0.5 }}>
                        Capacity: {daycare.capacity}
                      </Typography>

                      <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.7rem', md: '0.8rem' }, mb: 0.5 }}>
                        ${daycare.hourly_rate}/hour
                      </Typography>
                    </CardContent>

                  <Divider />

                                     <CardActions sx={{ 
                     p: { xs: 1, sm: 1.5, md: 2 }, 
                     justifyContent: 'space-between',
                     gap: { xs: 0.5, sm: 1 }
                   }}>
                                         <Button
                       variant="outlined"
                       startIcon={<Edit />}
                       onClick={() => handleOpenDialog(daycare)}
                       size="small"
                       sx={{ 
                         borderRadius: 1.5,
                         minWidth: { xs: 60, sm: 80 },
                         fontSize: { xs: '0.6rem', sm: '0.7rem' },
                         py: 0.5
                       }}
                     >
                       Edit
                     </Button>
                                                                                     <Button
                         variant="outlined"
                         color="error"
                         startIcon={<Delete />}
                         onClick={() => handleDelete(daycare._id)}
                         size="small"
                         sx={{
                           borderRadius: 1.5,
                           minWidth: { xs: 60, sm: 80 },
                           fontSize: { xs: '0.6rem', sm: '0.7rem' },
                           py: 0.5
                         }}
                       >
                         Delete
                       </Button>
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}

        {!loading && daycares.length === 0 && (
          <Paper elevation={2} sx={{ 
            p: { xs: 4, sm: 5, md: 6 }, 
            textAlign: 'center', 
            borderRadius: { xs: 2, md: 3 },
            mx: { xs: 1, sm: 0 }
          }}>
            <School sx={{ 
              fontSize: { xs: 48, sm: 56, md: 64 }, 
              color: 'text.secondary', 
              mb: { xs: 1.5, md: 2 } 
            }} />
            <Typography variant="h5" color="text.secondary" gutterBottom sx={{
              fontSize: { xs: '1.25rem', sm: '1.5rem', md: '1.75rem' }
            }}>
              No daycares yet
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ 
              mb: { xs: 2, md: 3 },
              fontSize: { xs: '0.875rem', md: '1rem' },
              px: { xs: 1, sm: 0 }
            }}>
              Get started by adding your first daycare center to the system
            </Typography>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => handleOpenDialog()}
              size="large"
              sx={{ 
                borderRadius: 3, 
                px: { xs: 3, md: 4 },
                py: { xs: 1.5, md: 2 },
                fontSize: { xs: '1rem', md: '1.125rem' },
                fontWeight: 600
              }}
            >
              Add Your First Daycare
            </Button>
          </Paper>
        )}
      </Container>

             {/* Add/Edit Daycare Dialog */}
       <Dialog 
         open={openDialog} 
         onClose={handleCloseDialog}
         maxWidth="lg"
         fullWidth
         fullScreen={isMobile}
         PaperProps={{
           sx: {
             borderRadius: { xs: 0, sm: 3 },
             maxHeight: { xs: '100vh', sm: '95vh' },
             overflow: 'hidden'
           }
         }}
       >
         {/* Enhanced Header */}
                   <Box sx={{ 
            background: 'linear-gradient(135deg, #6BCB77 0%, #FF6F61 100%)',
            color: 'white',
            p: { xs: 2, sm: 3 },
            borderRadius: { xs: 0, sm: '12px 12px 0 0' }
          }}>
           <DialogTitle sx={{ 
             pb: 0,
             fontSize: { xs: '1.5rem', sm: '1.75rem' },
             fontWeight: 700,
             textAlign: 'center'
           }}>
             {editingDaycare ? '✏️ Edit Daycare' : '🏫 Add New Daycare'}
           </DialogTitle>
           <Typography variant="body1" sx={{ 
             textAlign: 'center', 
             opacity: 0.9,
             mt: 1,
             fontSize: { xs: '0.875rem', sm: '1rem' }
           }}>
             {editingDaycare ? 'Update your daycare information' : 'Create a new daycare center for your network'}
           </Typography>
         </Box>

         <DialogContent sx={{ 
           px: { xs: 2, sm: 4 },
           py: { xs: 3, sm: 4 },
           '&::-webkit-scrollbar': {
             width: '8px',
           },
           '&::-webkit-scrollbar-track': {
             background: '#f1f1f1',
             borderRadius: '4px',
           },
                       '&::-webkit-scrollbar-thumb': {
              background: '#6BCB77',
              borderRadius: '4px',
            },
         }}>
           {/* Form Sections */}
           <Box sx={{ mb: 4 }}>
             <Typography variant="h6" sx={{ 
               mb: 2, 
               color: 'primary.main',
               fontWeight: 600,
               fontSize: { xs: '1.125rem', sm: '1.25rem' },
               display: 'flex',
               alignItems: 'center',
               gap: 1
             }}>
               📋 Basic Information
             </Typography>
             <Grid container spacing={3}>
               <Grid item xs={12} sm={6}>
                 <TextField
                   fullWidth
                   label="Daycare Name"
                   value={formData.name}
                   onChange={(e) => handleInputChange('name', e.target.value)}
                   required
                   variant="outlined"
                   sx={{
                     '& .MuiOutlinedInput-root': {
                       borderRadius: 2,
                       '&:hover fieldset': {
                         borderColor: 'primary.main',
                       },
                     },
                   }}
                 />
               </Grid>
               <Grid item xs={12} sm={6}>
                 <TextField
                   fullWidth
                   label="Phone Number"
                   value={formData.phone}
                   onChange={(e) => handleInputChange('phone', e.target.value)}
                   required
                   variant="outlined"
                   placeholder="+1 (555) 123-4567"
                   sx={{
                     '& .MuiOutlinedInput-root': {
                       borderRadius: 2,
                       '&:hover fieldset': {
                         borderColor: 'primary.main',
                       },
                     },
                   }}
                 />
               </Grid>
               <Grid item xs={12}>
                 <TextField
                   fullWidth
                   label="Email Address"
                   type="email"
                   value={formData.email}
                   onChange={(e) => handleInputChange('email', e.target.value)}
                   required
                   variant="outlined"
                   placeholder="daycare@example.com"
                   sx={{
                     '& .MuiOutlinedInput-root': {
                       borderRadius: 2,
                       '&:hover fieldset': {
                         borderColor: 'primary.main',
                       },
                     },
                   }}
                 />
               </Grid>
               <Grid item xs={12}>
                 <TextField
                   fullWidth
                   label="Full Address"
                   value={formData.address}
                   onChange={(e) => handleInputChange('address', e.target.value)}
                   required
                   variant="outlined"
                   placeholder="123 Main Street, City, State, ZIP"
                   sx={{
                     '& .MuiOutlinedInput-root': {
                       borderRadius: 2,
                       '&:hover fieldset': {
                         borderColor: 'primary.main',
                       },
                     },
                   }}
                 />
               </Grid>
               <Grid item xs={12}>
                 <TextField
                   fullWidth
                   label="Description"
                   multiline
                   rows={3}
                   value={formData.description}
                   onChange={(e) => handleInputChange('description', e.target.value)}
                   required
                   variant="outlined"
                   placeholder="Tell parents about your daycare center..."
                   sx={{
                     '& .MuiOutlinedInput-root': {
                       borderRadius: 2,
                       '&:hover fieldset': {
                         borderColor: 'primary.main',
                       },
                     },
                   }}
                 />
               </Grid>
             </Grid>
           </Box>

           <Box sx={{ mb: 4 }}>
             <Typography variant="h6" sx={{ 
               mb: 2, 
               color: 'primary.main',
               fontWeight: 600,
               fontSize: { xs: '1.125rem', sm: '1.25rem' },
               display: 'flex',
               alignItems: 'center',
               gap: 1
             }}>
               💰 Pricing & Capacity
             </Typography>
             <Grid container spacing={3}>
               <Grid item xs={12} sm={6}>
                 <TextField
                   fullWidth
                   label="Maximum Capacity"
                   type="number"
                   value={formData.capacity}
                   onChange={(e) => handleInputChange('capacity', e.target.value)}
                   required
                   variant="outlined"
                   placeholder="50"
                   InputProps={{
                     startAdornment: <Box sx={{ mr: 1, color: 'text.secondary' }}>👥</Box>,
                   }}
                   sx={{
                     '& .MuiOutlinedInput-root': {
                       borderRadius: 2,
                       '&:hover fieldset': {
                         borderColor: 'primary.main',
                       },
                     },
                   }}
                 />
               </Grid>
               <Grid item xs={12} sm={6}>
                 <TextField
                   fullWidth
                   label="Hourly Rate"
                   type="number"
                   value={formData.hourly_rate}
                   onChange={(e) => handleInputChange('hourly_rate', e.target.value)}
                   required
                   variant="outlined"
                   placeholder="25.00"
                   InputProps={{
                     startAdornment: <Box sx={{ mr: 1, color: 'text.secondary' }}>💵</Box>,
                   }}
                   sx={{
                     '& .MuiOutlinedInput-root': {
                       borderRadius: 2,
                       '&:hover fieldset': {
                         borderColor: 'primary.main',
                       },
                     },
                   }}
                 />
               </Grid>
               <Grid item xs={12} sm={6}>
                 <FormControl fullWidth variant="outlined" sx={{
                   '& .MuiOutlinedInput-root': {
                     borderRadius: 2,
                     '&:hover fieldset': {
                       borderColor: 'primary.main',
                     },
                   },
                 }}>
                   <InputLabel>Status</InputLabel>
                   <Select
                     value={formData.status}
                     onChange={(e) => handleInputChange('status', e.target.value)}
                     label="Status"
                     startAdornment={<Box sx={{ mr: 1, color: 'text.secondary' }}>📊</Box>}
                   >
                     <MenuItem value="active">✅ Active</MenuItem>
                     <MenuItem value="inactive">❌ Inactive</MenuItem>
                     <MenuItem value="pending">⏳ Pending</MenuItem>
                   </Select>
                 </FormControl>
               </Grid>
               <Grid item xs={12} sm={6}>
                 <TextField
                   fullWidth
                   label="Google Maps Location"
                   value={formData.google_map_location}
                   onChange={(e) => handleInputChange('google_map_location', e.target.value)}
                   variant="outlined"
                   placeholder="https://maps.google.com/?q=..."
                   InputProps={{
                     startAdornment: <Box sx={{ mr: 1, color: 'text.secondary' }}>🗺️</Box>,
                   }}
                   sx={{
                     '& .MuiOutlinedInput-root': {
                       borderRadius: 2,
                       '&:hover fieldset': {
                         borderColor: 'primary.main',
                       },
                     },
                   }}
                 />
               </Grid>
             </Grid>
           </Box>

           <Box sx={{ mb: 4 }}>
             <Typography variant="h6" sx={{ 
               mb: 2, 
               color: 'primary.main',
               fontWeight: 600,
               fontSize: { xs: '1.125rem', sm: '1.25rem' },
               display: 'flex',
               alignItems: 'center',
               gap: 1
             }}>
               🖼️ Images & Media
             </Typography>
             <Grid container spacing={3}>
               <Grid item xs={12} sm={6}>
                 <TextField
                   fullWidth
                   label="Logo Image URL"
                   value={formData.logo_image}
                   onChange={(e) => handleInputChange('logo_image', e.target.value)}
                   variant="outlined"
                   placeholder="https://example.com/logo.png"
                   InputProps={{
                     startAdornment: <Box sx={{ mr: 1, color: 'text.secondary' }}>🏷️</Box>,
                   }}
                   sx={{
                     '& .MuiOutlinedInput-root': {
                       borderRadius: 2,
                       '&:hover fieldset': {
                         borderColor: 'primary.main',
                       },
                     },
                   }}
                 />
               </Grid>
               <Grid item xs={12} sm={6}>
                 <TextField
                   fullWidth
                   label="Display Image URL"
                   value={formData.display_image}
                   onChange={(e) => handleInputChange('display_image', e.target.value)}
                   variant="outlined"
                   placeholder="https://example.com/display.jpg"
                   InputProps={{
                     startAdornment: <Box sx={{ mr: 1, color: 'text.secondary' }}>🖼️</Box>,
                   }}
                   sx={{
                     '& .MuiOutlinedInput-root': {
                       borderRadius: 2,
                       '&:hover fieldset': {
                         borderColor: 'primary.main',
                       },
                     },
                   }}
                 />
               </Grid>
             </Grid>
             
             {/* Enhanced Gallery Images Section */}
             <Box sx={{ mt: 3 }}>
               <Box sx={{ 
                 display: 'flex', 
                 justifyContent: 'space-between', 
                 alignItems: 'center', 
                 mb: 2,
                 p: 2,
                 bgcolor: 'grey.50',
                 borderRadius: 2
               }}>
                 <Typography variant="subtitle1" fontWeight={600} sx={{ color: 'text.primary' }}>
                   📸 Gallery Images
                 </Typography>
                 <Button
                   variant="contained"
                   startIcon={<CloudUpload />}
                   onClick={handleAddImage}
                   size="small"
                   sx={{ 
                     borderRadius: 2,
                     px: 2,
                     py: 1,
                     fontSize: '0.875rem'
                   }}
                 >
                   Add Image
                 </Button>
               </Box>
               
               {formData.images.length > 0 ? (
                 <ImageList sx={{ 
                   width: '100%', 
                   height: 200,
                   borderRadius: 2,
                   overflow: 'hidden'
                 }} cols={3} rowHeight={164}>
                   {formData.images.map((image, index) => (
                     <ImageListItem key={index} sx={{ position: 'relative' }}>
                       <img
                         src={image}
                         alt={`Gallery ${index + 1}`}
                         loading="lazy"
                         style={{ objectFit: 'cover' }}
                       />
                       <ImageListItemBar
                         actionIcon={
                           <IconButton
                             sx={{ 
                               color: 'white',
                               bgcolor: 'rgba(0,0,0,0.5)',
                               '&:hover': {
                                 bgcolor: 'rgba(0,0,0,0.7)',
                               }
                             }}
                             onClick={() => handleRemoveImage(index)}
                           >
                             <Close />
                           </IconButton>
                         }
                       />
                     </ImageListItem>
                   ))}
                 </ImageList>
               ) : (
                 <Box sx={{ 
                   textAlign: 'center', 
                   py: 4, 
                   bgcolor: 'grey.50',
                   borderRadius: 2,
                   border: '2px dashed',
                   borderColor: 'grey.300'
                 }}>
                   <CloudUpload sx={{ fontSize: 48, color: 'grey.400', mb: 2 }} />
                   <Typography variant="body2" color="text.secondary">
                     No gallery images added yet. Click "Add Image" to get started.
                   </Typography>
                 </Box>
               )}
             </Box>
           </Box>
         </DialogContent>

         {/* Enhanced Footer */}
         <Box sx={{ 
           p: { xs: 2, sm: 3 },
           bgcolor: 'grey.50',
           borderTop: '1px solid',
           borderColor: 'grey.200',
           display: 'flex',
           justifyContent: 'space-between',
           alignItems: 'center',
           gap: 2,
           flexWrap: 'wrap'
         }}>
           <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
             {editingDaycare ? 'Make changes to your daycare information' : 'Fill in all required fields to create a new daycare'}
           </Typography>
           <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
             <Button 
               onClick={handleCloseDialog} 
               variant="outlined"
               size={isMobile ? 'large' : 'medium'}
               sx={{ 
                 borderRadius: 2,
                 minWidth: { xs: 100, sm: 120 },
                 px: 3
               }}
             >
               Cancel
             </Button>
             <Button 
               onClick={handleSubmit} 
               variant="contained"
               size={isMobile ? 'large' : 'medium'}
               sx={{ 
                 borderRadius: 2,
                 minWidth: { xs: 100, sm: 120 },
                 px: 3,
                 fontWeight: 600,
                                   background: 'linear-gradient(135deg, #6BCB77 0%, #FF6F61 100%)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #5AB567 0%, #E55A4D 100%)',
                  }
               }}
             >
               {editingDaycare ? 'Update Daycare' : 'Create Daycare'}
             </Button>
           </Box>
         </Box>
       </Dialog>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert 
          onClose={() => setSnackbar({ ...snackbar, open: false })} 
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      {/* Floating Action Button for Mobile */}
      {isMobile && (
        <Fab
          color="primary"
          aria-label="add daycare"
          sx={{
            position: 'fixed',
            bottom: 20,
            right: 20,
            zIndex: 1000,
            width: 56,
            height: 56,
            boxShadow: 4,
            '&:hover': {
              transform: 'scale(1.1)',
              boxShadow: 6,
            },
            transition: 'all 0.3s ease',
          }}
          onClick={() => handleOpenDialog()}
        >
          <Add sx={{ fontSize: 28 }} />
        </Fab>
      )}
    </Box>
  );
};

export default AdminDashboard;
