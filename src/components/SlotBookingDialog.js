import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
  TextField,
  Typography,
  Box,
  Card,
  CardContent,
  Chip,
  Divider,
  CircularProgress,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Paper,
  RadioGroup,
  FormControlLabel,
  Radio,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { TimePicker } from '@mui/x-date-pickers/TimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import {
  School,
  Person,
  Phone,
  Event,
  Schedule,
  Payment,
  Note,
  AccessTime,
  ChildCare,
  AccountBalanceWallet,
  CheckCircle,
} from '@mui/icons-material';
import { bookingAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';

const SlotBookingDialog = ({ open, onClose, school, onBookingSuccess }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const [bookingData, setBookingData] = useState({
    kid_name: '',
    kid_age: '',
    phone: user?.phone || '',
    note: '',
    booking_date: null,
    start_time: null, // Time object for picker
    end_time: null,   // Time object for picker
    slot_start_time: '', // HH:MM string for API
    slot_end_time: '',   // HH:MM string for API
    total_hours: 0,
    total_amount: 0,
    payment_method: 'COD', // Default to Cash on Delivery
  });

  // Reset form when dialog opens/closes
  useEffect(() => {
    if (open) {
      setSuccess(false);
      setError('');
      setBookingData({
        kid_name: '',
        kid_age: '',
        phone: user?.phone || '',
        note: '',
        booking_date: null,
        start_time: null,
        end_time: null,
        slot_start_time: '',
        slot_end_time: '',
        total_hours: 0,
        total_amount: 0,
        payment_method: 'COD',
      });
    }
  }, [open, user]);

  const calculateHoursAndAmount = (startTime, endTime) => {
    if (!startTime || !endTime) return { hours: 0, amount: 0 };
    
    const start = new Date(startTime);
    const end = new Date(endTime);
    
    if (end <= start) return { hours: 0, amount: 0 };
    
    const diffMs = end.getTime() - start.getTime();
    const hours = diffMs / (1000 * 60 * 60); // Convert milliseconds to hours
    const amount = hours * (school?.hourly_rate || 0);
    
    return { 
      hours: Math.round(hours * 100) / 100, // Round to 2 decimal places
      amount: Math.round(amount * 100) / 100 
    };
  };

  const handleInputChange = (field, value) => {
    console.log(`Input changed - ${field}:`, value);
    setBookingData(prev => {
      const updated = { ...prev, [field]: value };
      
      // Calculate total hours and amount when times change
      if (field === 'start_time' || field === 'end_time') {
        const startTime = field === 'start_time' ? value : updated.start_time;
        const endTime = field === 'end_time' ? value : updated.end_time;
        
        const calculation = calculateHoursAndAmount(startTime, endTime);
        updated.total_hours = calculation.hours;
        updated.total_amount = calculation.amount;
        
        // Convert time objects to HH:MM format for API
        if (startTime) {
          const start = new Date(startTime);
          updated.slot_start_time = `${start.getHours().toString().padStart(2, '0')}:${start.getMinutes().toString().padStart(2, '0')}`;
        }
        if (endTime) {
          const end = new Date(endTime);
          updated.slot_end_time = `${end.getHours().toString().padStart(2, '0')}:${end.getMinutes().toString().padStart(2, '0')}`;
        }
      }
      
      console.log(`Updated booking data after ${field} change:`, updated);
      return updated;
    });
  };

  const getSchoolOperatingHours = () => {
    if (!school || !bookingData.booking_date) return null;
    
    const selectedDate = new Date(bookingData.booking_date);
    const dayName = selectedDate.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
    
    if (school.operations && school.operations.length > 0) {
      const dayOperation = school.operations.find(op => op.day.toLowerCase() === dayName);
      
      if (dayOperation && dayOperation.status) {
        // Parse time more carefully - handle both "09:00AM" and "09:00" formats
        const parseTime = (timeStr) => {
          if (timeStr.includes('AM') || timeStr.includes('PM')) {
            const time = timeStr.replace('AM', '').replace('PM', '');
            const [hours, minutes] = time.split(':');
            const hour = parseInt(hours);
            const isPM = timeStr.includes('PM');
            
            let hour24 = hour;
            if (isPM && hour !== 12) hour24 = hour + 12;
            if (!isPM && hour === 12) hour24 = 0;
            
            return { hour: hour24, minute: parseInt(minutes || 0) };
          } else {
            const [hours, minutes] = timeStr.split(':');
            return { hour: parseInt(hours), minute: parseInt(minutes || 0) };
          }
        };
        
        const startTime = parseTime(dayOperation.start);
        const endTime = parseTime(dayOperation.end);
        
        return {
          start: startTime,
          end: endTime,
          startLabel: dayOperation.start,
          endLabel: dayOperation.end
        };
      }
    }
    
    return null;
  };

  const isTimeWithinOperatingHours = (time) => {
    if (!time) return true; // Allow empty time
    
    const operatingHours = getSchoolOperatingHours();
    if (!operatingHours) return true; // No restrictions if no operating hours
    
    const timeObj = new Date(time);
    const hour = timeObj.getHours();
    const minute = timeObj.getMinutes();
    
    const timeInMinutes = hour * 60 + minute;
    const startInMinutes = operatingHours.start.hour * 60 + operatingHours.start.minute;
    const endInMinutes = operatingHours.end.hour * 60 + operatingHours.end.minute;
    
    return timeInMinutes >= startInMinutes && timeInMinutes <= endInMinutes;
  };



  const isFormValid = () => {
    const valid = (
      bookingData.kid_name &&
      bookingData.kid_age &&
      bookingData.phone &&
      bookingData.booking_date &&
      bookingData.start_time &&
      bookingData.end_time &&
      bookingData.total_hours > 0
    );
    
    console.log('Form validation:', {
      kid_name: !!bookingData.kid_name,
      kid_age: !!bookingData.kid_age,
      phone: !!bookingData.phone,
      booking_date: !!bookingData.booking_date,
      start_time: !!bookingData.start_time,
      end_time: !!bookingData.end_time,
      total_hours: bookingData.total_hours > 0,
      overall_valid: valid
    });
    
    return valid;
  };

  const handleSubmit = async () => {
    console.log('handleSubmit called');
    
    try {
      setLoading(true);
      setError('');
      console.log('Loading set to true');

      // Validate required fields with detailed logging
      console.log('Detailed field validation:', {
        kid_name: bookingData.kid_name,
        kid_age: bookingData.kid_age,
        phone: bookingData.phone,
        booking_date: bookingData.booking_date,
        slot_start_time: bookingData.slot_start_time,
        slot_end_time: bookingData.slot_end_time,
        total_hours: bookingData.total_hours
      });

      const missingFields = [];
      if (!bookingData.kid_name?.trim()) missingFields.push('Child Name');
      if (!bookingData.kid_age) missingFields.push('Child Age');
      if (!bookingData.phone?.trim()) missingFields.push('Phone Number');
      if (!bookingData.booking_date) missingFields.push('Booking Date');
      if (!bookingData.slot_start_time) missingFields.push('Start Time');
      if (!bookingData.slot_end_time) missingFields.push('End Time');
      
      if (missingFields.length > 0) {
        throw new Error(`Please fill in the following required fields: ${missingFields.join(', ')}`);
      }

      const bookingPayload = {
        school_id: school.id || school._id,
        kid_name: bookingData.kid_name.trim(),
        kid_age: parseInt(bookingData.kid_age),
        phone: bookingData.phone.trim(),
        note: bookingData.note.trim(),
        booking_date: bookingData.booking_date.toISOString().split('T')[0],
        start_time: bookingData.slot_start_time, // API expects start_time
        end_time: bookingData.slot_end_time,     // API expects end_time
      };

      console.log('Submitting booking payload:', bookingPayload);
      console.log('bookingAPI:', bookingAPI);

      if (!bookingAPI || !bookingAPI.create) {
        throw new Error('Booking API is not available');
      }

      const response = await bookingAPI.create(bookingPayload);
      console.log('Booking created successfully:', response);
      
      setSuccess(true);
      
      // Notify parent component of successful booking
      if (onBookingSuccess) {
        onBookingSuccess();
      }
      
      // Close dialog after a delay
      setTimeout(() => {
        onClose();
      }, 3000);
      
    } catch (error) {
      console.error('Booking error details:', {
        message: error.message,
        stack: error.stack,
        error: error
      });
      setError(error.message || 'Failed to create booking. Please try again.');
    } finally {
      console.log('Setting loading to false');
      setLoading(false);
    }
  };

  const renderBookingForm = () => {
    if (success) {
      return (
        <Box sx={{ textAlign: 'center', py: 6 }}>
          <CheckCircle sx={{ fontSize: 64, color: 'success.main', mb: 2 }} />
          <Typography variant="h5" color="success.main" gutterBottom fontWeight="600">
            Booking Confirmed!
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            Your slot has been booked successfully. You will receive a confirmation shortly.
          </Typography>
          <Chip 
            label={`Booking ID: #${Math.random().toString(36).substr(2, 9).toUpperCase()}`}
            color="primary"
            variant="outlined"
          />
        </Box>
      );
    }

    return (
      <Box>
        {/* Kid Information Section */}
        <Paper elevation={1} sx={{ p: 3, mb: 3, borderRadius: 3, border: '1px solid #e3f2fd' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
            <ChildCare sx={{ color: '#2196f3', fontSize: 24 }} />
            <Typography variant="h6" fontWeight="600" color="#2196f3">
              Kid Information
            </Typography>
          </Box>
          
          <Grid container spacing={3}>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Child's Name"
                value={bookingData.kid_name}
                onChange={(e) => handleInputChange('kid_name', e.target.value)}
                required
                variant="outlined"
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <FormControl fullWidth required variant="outlined">
                <InputLabel 
                  sx={{ 
                    backgroundColor: 'white', 
                    px: 1,
                    '&.Mui-focused': { color: 'primary.main' },
                    '&.MuiInputLabel-shrunk': { backgroundColor: 'white', px: 1 }
                  }}
                >
                  Child's Age
                </InputLabel>
                <Select
                  value={bookingData.kid_age}
                  onChange={(e) => handleInputChange('kid_age', e.target.value)}
                  label="Child's Age"
                  sx={{ 
                    borderRadius: 2,
                    '& .MuiOutlinedInput-notchedOutline': {
                      borderRadius: 2
                    },
                    '& .MuiSelect-select': {
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      py: '16.5px',
                      minHeight: '1.4375em'
                    },
                    '&:hover .MuiOutlinedInput-notchedOutline': {
                      borderColor: 'rgba(0, 0, 0, 0.23)'
                    },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                      borderColor: 'primary.main'
                    }
                  }}
                  displayEmpty
                  renderValue={(selected) => {
                    if (!selected) {
                      return <span style={{ color: '#999' }}>Select age</span>;
                    }
                    return (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Person sx={{ fontSize: 16, color: 'text.secondary' }} />
                        {selected} year{selected !== 1 ? 's' : ''} old
                      </Box>
                    );
                  }}
                >
                  {[...Array(12)].map((_, i) => (
                    <MenuItem key={i + 1} value={i + 1}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Person sx={{ fontSize: 16, color: 'text.secondary' }} />
                        {i + 1} year{i + 1 !== 1 ? 's' : ''} old
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Parent Phone Number"
                value={bookingData.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                required
                variant="outlined"
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Special Notes (Optional)"
                value={bookingData.note}
                onChange={(e) => handleInputChange('note', e.target.value)}
                multiline
                rows={2}
                placeholder="Any allergies, special requirements, or additional notes..."
                variant="outlined"
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
              />
            </Grid>
          </Grid>
        </Paper>

        {/* Slot Booking Section */}
        <Paper elevation={1} sx={{ p: 3, mb: 3, borderRadius: 3, border: '1px solid #e8f5e8' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
            <Schedule sx={{ color: '#4caf50', fontSize: 24 }} />
            <Typography variant="h6" fontWeight="600" color="#4caf50">
              Slot Booking
            </Typography>
          </Box>

          <LocalizationProvider dateAdapter={AdapterDateFns}>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <DatePicker
                  label="Select Date"
                  value={bookingData.booking_date}
                  onChange={(newValue) => handleInputChange('booking_date', newValue)}
                  renderInput={(params) => (
                    <TextField 
                      {...params} 
                      fullWidth 
                      required
                      sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                    />
                  )}
                  minDate={new Date()}
                  maxDate={new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)}
                />
              </Grid>
              
              {bookingData.booking_date && (
                <Grid item xs={12} sm={6}>
                  <Box sx={{ 
                    p: 2, 
                    backgroundColor: '#f5f5f5', 
                    borderRadius: 2,
                    textAlign: 'center'
                  }}>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Selected Date
                    </Typography>
                    <Typography variant="subtitle1" fontWeight="600" gutterBottom>
                      {bookingData.booking_date.toLocaleDateString('en-US', { 
                        weekday: 'long', 
                        month: 'short', 
                        day: 'numeric' 
                      })}
                    </Typography>
                    {(() => {
                      const selectedDate = new Date(bookingData.booking_date);
                      const dayName = selectedDate.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
                      
                      if (school?.operations && school.operations.length > 0) {
                        const dayOperation = school.operations.find(op => op.day.toLowerCase() === dayName);
                        if (dayOperation && dayOperation.status) {
                          return (
                            <Box sx={{ mt: 1 }}>
                              <Chip 
                                label={`Open: ${dayOperation.start} - ${dayOperation.end}`}
                                color="success"
                                size="small"
                                icon={<AccessTime />}
                                sx={{ fontSize: '0.75rem' }}
                              />
                            </Box>
                          );
                        } else {
                          return (
                            <Box sx={{ mt: 1 }}>
                              <Chip 
                                label="Closed"
                                color="error"
                                size="small"
                                sx={{ fontSize: '0.75rem' }}
                              />
                            </Box>
                          );
                        }
                      }
                      return null;
                    })()}
                  </Box>
                </Grid>
              )}
              
              {bookingData.booking_date && (() => {
                const selectedDate = new Date(bookingData.booking_date);
                const dayName = selectedDate.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
                const dayOperation = school?.operations?.find(op => op.day.toLowerCase() === dayName);
                const isDaycareClosed = !dayOperation || !dayOperation.status;
                const operatingHours = getSchoolOperatingHours();
                
                // Only show time selection if daycare is open
                if (isDaycareClosed) {
                  return null;
                }
                
                return (
                  <Grid item xs={12}>
                    <Typography variant="subtitle1" fontWeight="600" gutterBottom sx={{ mt: 2 }}>
                      Select Time
                    </Typography>
                    
                    {operatingHours && (
                      <Alert severity="info" sx={{ mb: 2, borderRadius: 2 }}>
                        School operating hours: {operatingHours.startLabel} - {operatingHours.endLabel}
                      </Alert>
                    )}
                    
                    <Grid container spacing={3}>
                      <Grid item xs={12} sm={6}>
                        <TimePicker
                          label="Start Time"
                          value={bookingData.start_time}
                          onChange={(newValue) => {
                            if (isTimeWithinOperatingHours(newValue)) {
                              handleInputChange('start_time', newValue);
                            }
                          }}
                          renderInput={(params) => (
                            <TextField 
                              {...params} 
                              fullWidth 
                              required
                              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                              error={bookingData.start_time && !isTimeWithinOperatingHours(bookingData.start_time)}
                              helperText={
                                bookingData.start_time && !isTimeWithinOperatingHours(bookingData.start_time) 
                                  ? 'Time must be within operating hours' 
                                  : ''
                              }
                            />
                          )}
                          minTime={operatingHours ? new Date().setHours(operatingHours.start.hour, operatingHours.start.minute) : undefined}
                          maxTime={operatingHours ? new Date().setHours(operatingHours.end.hour, operatingHours.end.minute) : undefined}
                        />
                      </Grid>
                      
                      <Grid item xs={12} sm={6}>
                        <TimePicker
                          label="End Time"
                          value={bookingData.end_time}
                          onChange={(newValue) => {
                            if (isTimeWithinOperatingHours(newValue)) {
                              handleInputChange('end_time', newValue);
                            }
                          }}
                          renderInput={(params) => (
                            <TextField 
                              {...params} 
                              fullWidth 
                              required
                              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                              error={bookingData.end_time && !isTimeWithinOperatingHours(bookingData.end_time)}
                              helperText={
                                bookingData.end_time && !isTimeWithinOperatingHours(bookingData.end_time) 
                                  ? 'Time must be within operating hours' 
                                  : ''
                              }
                            />
                          )}
                          minTime={bookingData.start_time || (operatingHours ? new Date().setHours(operatingHours.start.hour, operatingHours.start.minute) : undefined)}
                          maxTime={operatingHours ? new Date().setHours(operatingHours.end.hour, operatingHours.end.minute) : undefined}
                        />
                      </Grid>
                      
                      {bookingData.total_hours > 0 && (
                        <Grid item xs={12}>
                          <Box sx={{ 
                            p: 2, 
                            backgroundColor: '#e8f5e8', 
                            borderRadius: 2, 
                            textAlign: 'center',
                            border: '1px solid #4caf50'
                          }}>
                            <Typography variant="subtitle1" fontWeight="600" color="#2e7d32">
                              Duration: {bookingData.total_hours} hour{bookingData.total_hours !== 1 ? 's' : ''}
                            </Typography>
                            <Typography variant="h6" color="#2e7d32" sx={{ mt: 1 }}>
                              Total Charge: ₹{bookingData.total_amount}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              ({bookingData.total_hours} hours × ₹{school?.hourly_rate || 0}/hour)
                            </Typography>
                          </Box>
                        </Grid>
                      )}
                    </Grid>
                  </Grid>
                );
              })()}
            </Grid>
          </LocalizationProvider>
        </Paper>

        {/* Payment Information Section */}
        <Paper elevation={1} sx={{ p: 3, mb: 2, borderRadius: 3, border: '1px solid #fff3e0' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
            <AccountBalanceWallet sx={{ color: '#ff9800', fontSize: 24 }} />
            <Typography variant="h6" fontWeight="600" color="#ff9800">
              Payment Information
            </Typography>
          </Box>

          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} sm={6}>
              <FormControl>
                <Typography variant="subtitle2" gutterBottom>Payment Method</Typography>
                <RadioGroup
                  value={bookingData.payment_method}
                  onChange={(e) => handleInputChange('payment_method', e.target.value)}
                  row
                >
                  <FormControlLabel 
                    value="COD" 
                    control={<Radio />} 
                    label="Cash on Delivery (COD)" 
                  />
                  <FormControlLabel 
                    value="Online" 
                    control={<Radio />} 
                    label="Online Payment" 
                    disabled
                  />
                </RadioGroup>
              </FormControl>
            </Grid>
            
            {bookingData.total_amount > 0 && (
              <Grid item xs={12} sm={6}>
                <Box sx={{ 
                  p: 2, 
                  backgroundColor: '#fff8e1', 
                  borderRadius: 2, 
                  textAlign: 'center',
                  border: '1px solid #ffcc02'
                }}>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Total Amount
                  </Typography>
                  <Typography variant="h5" fontWeight="600" color="#f57c00">
                    ₹{bookingData.total_amount}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    ({bookingData.total_hours} hours × ₹{school?.hourly_rate || 0}/hr)
                  </Typography>
                </Box>
              </Grid>
            )}
          </Grid>
        </Paper>
      </Box>
    );
  };

  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      maxWidth="md" 
      fullWidth
      scroll="body"
      PaperProps={{
        sx: { 
          borderRadius: 3,
          maxHeight: '90vh',
          m: 2
        }
      }}
    >
      <DialogTitle sx={{ 
        background: 'linear-gradient(135deg, #78b242 0%, #038da9 100%)', 
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        py: 2.5
      }}>
        <School sx={{ fontSize: 28 }} />
        <Box>
          <Typography variant="h6" fontWeight="600">
            Book Slot
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.9 }}>
            {school?.name}
          </Typography>
        </Box>
      </DialogTitle>
      
      <DialogContent sx={{ p: 3 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        {renderBookingForm()}
      </DialogContent>

      {!success && (
        <DialogActions sx={{ p: 3, backgroundColor: '#f8f9fa', justifyContent: 'space-between' }}>
          <Button
            onClick={onClose}
            sx={{ color: '#6c757d', fontWeight: 600 }}
          >
            Cancel
          </Button>
          
          {/* Debug button - remove after testing */}
          <Button
            variant="outlined"
            onClick={() => {
              console.log('Debug button clicked');
              console.log('Current booking data:', bookingData);
              console.log('School data:', school);
              handleSubmit();
            }}
            sx={{ color: 'orange', borderColor: 'orange', mr: 1 }}
          >
            Debug Submit
          </Button>
          
          <Button
            variant="contained"
            onClick={(e) => {
              console.log('Booking button clicked');
              console.log('Form valid:', isFormValid());
              console.log('Loading:', loading);
              console.log('Booking data:', bookingData);
              handleSubmit();
            }}
            disabled={!isFormValid() || loading}
            sx={{ 
              background: 'linear-gradient(135deg, #4caf50 0%, #2196f3 100%)',
              '&:hover': { 
                background: 'linear-gradient(135deg, #45a049 0%, #1976d2 100%)',
              },
              '&:disabled': {
                background: '#ccc',
                color: '#666'
              },
              px: 4,
              py: 1,
              fontWeight: 600,
              borderRadius: 2,
              textTransform: 'none',
              fontSize: '1rem'
            }}
          >
            {loading ? (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CircularProgress size={20} color="inherit" />
                Processing...
              </Box>
            ) : (
              bookingData.total_amount > 0 ? 
                `Confirm Booking - ₹${bookingData.total_amount}` :
                'Confirm Booking'
            )}
          </Button>
        </DialogActions>
      )}
    </Dialog>
  );
};

export default SlotBookingDialog;
