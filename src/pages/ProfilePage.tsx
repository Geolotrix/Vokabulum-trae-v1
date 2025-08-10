import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Avatar,
  Grid,
  Divider,
  Switch,
  FormControlLabel,
  Slider,
  InputAdornment,
  IconButton,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  useTheme,
  useMediaQuery,
  Card,
  CardContent,
  Tooltip,
  Snackbar
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../services/supabaseClient';
import { useNavigate } from 'react-router-dom';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import EditIcon from '@mui/icons-material/Edit';
import SaveIcon from '@mui/icons-material/Save';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import LogoutIcon from '@mui/icons-material/Logout';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import CloudDownloadIcon from '@mui/icons-material/CloudDownload';
import NotificationsIcon from '@mui/icons-material/Notifications';
import SecurityIcon from '@mui/icons-material/Security';
import LanguageIcon from '@mui/icons-material/Language';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import { useThemeContext } from '../contexts/ThemeContext';
import { useI18n } from '../contexts/I18nContext';

const ProfilePage: React.FC = () => {
  const { t } = useTranslation();
  const { user, signOut, updatePassword } = useAuth();
  const { theme, toggleTheme } = useThemeContext();
  const { language, setLanguage, availableLanguages } = useI18n();
  const navigate = useNavigate();
  const muiTheme = useTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down('sm'));
  
  // Profile state
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<{
    id: string;
    display_name: string | null;
    avatar_url: string | null;
    email: string;
    daily_goal: number;
    notifications_enabled: boolean;
    created_at: string;
  } | null>(null);
  
  // Edit states
  const [isEditing, setIsEditing] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [dailyGoal, setDailyGoal] = useState(20);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  
  // Password change states
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  // Delete account states
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState('');
  
  // Export/Import states
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState('json');
  const [importFile, setImportFile] = useState<File | null>(null);
  
  // Notification states
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState<'success' | 'error' | 'info' | 'warning'>('success');
  
  // Error states
  const [error, setError] = useState<string | null>(null);
  
  useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user]);
  
  const fetchProfile = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user?.id)
        .single();
      
      if (error) throw error;
      
      if (data) {
        setProfile(data);
        setDisplayName(data.display_name || '');
        setDailyGoal(data.daily_goal || 20);
        setNotificationsEnabled(data.notifications_enabled || false);
        setAvatarUrl(data.avatar_url);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      setError(t('profile.errorFetchingProfile'));
    } finally {
      setLoading(false);
    }
  };
  
  const handleEditToggle = () => {
    if (isEditing) {
      // Cancel editing, reset to original values
      setDisplayName(profile?.display_name || '');
      setDailyGoal(profile?.daily_goal || 20);
      setNotificationsEnabled(profile?.notifications_enabled || false);
      setAvatarFile(null);
    }
    setIsEditing(!isEditing);
  };
  
  const handleSaveProfile = async () => {
    setSaving(true);
    setError(null);
    
    try {
      // Upload avatar if changed
      let newAvatarUrl = avatarUrl;
      
      if (avatarFile) {
        const fileExt = avatarFile.name.split('.').pop();
        const fileName = `${user?.id}-${Math.random().toString(36).substring(2)}.${fileExt}`;
        
        const { error: uploadError, data } = await supabase.storage
          .from('avatars')
          .upload(fileName, avatarFile);
        
        if (uploadError) throw uploadError;
        
        if (data) {
          const { data: urlData } = supabase.storage
            .from('avatars')
            .getPublicUrl(fileName);
          
          newAvatarUrl = urlData.publicUrl;
        }
      }
      
      // Update profile
      const { error: updateError } = await supabase
        .from('profiles')
        .update({
          display_name: displayName,
          avatar_url: newAvatarUrl,
          daily_goal: dailyGoal,
          notifications_enabled: notificationsEnabled,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user?.id);
      
      if (updateError) throw updateError;
      
      // Show success message
      showSnackbar(t('profile.profileUpdated'), 'success');
      
      // Refresh profile data
      fetchProfile();
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating profile:', error);
      setError(t('profile.errorUpdatingProfile'));
    } finally {
      setSaving(false);
    }
  };
  
  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      setAvatarFile(file);
      
      // Create a preview URL
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          setAvatarUrl(e.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };
  
  const handlePasswordChange = async () => {
    if (newPassword !== confirmPassword) {
      setError(t('profile.passwordsDoNotMatch'));
      return;
    }
    
    if (newPassword.length < 6) {
      setError(t('profile.passwordTooShort'));
      return;
    }
    
    setSaving(true);
    setError(null);
    
    try {
      const { error } = await updatePassword(newPassword);
      
      if (error) throw error;
      
      // Reset fields and close dialog
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordDialogOpen(false);
      
      // Show success message
      showSnackbar(t('profile.passwordUpdated'), 'success');
    } catch (error) {
      console.error('Error updating password:', error);
      setError(t('profile.errorUpdatingPassword'));
    } finally {
      setSaving(false);
    }
  };
  
  const handleDeleteAccount = async () => {
    if (deleteConfirmation !== user?.email) {
      setError(t('profile.emailConfirmationIncorrect'));
      return;
    }
    
    setSaving(true);
    setError(null);
    
    try {
      // Delete user data from database
      // This would typically involve multiple operations to delete all user-related data
      
      // Delete vocabulary lists
      const { error: listsError } = await supabase
        .from('vocabulary_lists')
        .delete()
        .eq('user_id', user?.id);
      
      if (listsError) throw listsError;
      
      // Delete vocabulary items
      const { error: itemsError } = await supabase
        .from('vocabulary_items')
        .delete()
        .eq('user_id', user?.id);
      
      if (itemsError) throw itemsError;
      
      // Delete learning progress
      const { error: progressError } = await supabase
        .from('learning_progress')
        .delete()
        .eq('user_id', user?.id);
      
      if (progressError) throw progressError;
      
      // Delete statistics
      const { error: statsError } = await supabase
        .from('statistics')
        .delete()
        .eq('user_id', user?.id);
      
      if (statsError) throw statsError;
      
      // Delete favorites
      const { error: favoritesError } = await supabase
        .from('favorites')
        .delete()
        .eq('user_id', user?.id);
      
      if (favoritesError) throw favoritesError;
      
      // Delete profile
      const { error: profileError } = await supabase
        .from('profiles')
        .delete()
        .eq('id', user?.id);
      
      if (profileError) throw profileError;
      
      // Delete user authentication record
      // Note: This would typically be handled by a server-side function for security
      // For this example, we'll just sign out the user
      await signOut();
      
      // Redirect to login page
      navigate('/login');
    } catch (error) {
      console.error('Error deleting account:', error);
      setError(t('profile.errorDeletingAccount'));
      setSaving(false);
    }
  };
  
  const handleExportData = async () => {
    setSaving(true);
    setError(null);
    
    try {
      // Fetch all user data
      const [listsResponse, itemsResponse, progressResponse, statsResponse] = await Promise.all([
        supabase.from('vocabulary_lists').select('*').eq('user_id', user?.id),
        supabase.from('vocabulary_items').select('*').eq('user_id', user?.id),
        supabase.from('learning_progress').select('*').eq('user_id', user?.id),
        supabase.from('statistics').select('*').eq('user_id', user?.id),
      ]);
      
      if (listsResponse.error) throw listsResponse.error;
      if (itemsResponse.error) throw itemsResponse.error;
      if (progressResponse.error) throw progressResponse.error;
      if (statsResponse.error) throw statsResponse.error;
      
      const exportData = {
        profile: profile,
        lists: listsResponse.data,
        items: itemsResponse.data,
        progress: progressResponse.data,
        statistics: statsResponse.data,
      };
      
      // Create and download file based on selected format
      let dataStr, fileName, mimeType;
      
      if (exportFormat === 'json') {
        dataStr = JSON.stringify(exportData, null, 2);
        fileName = `vocabulum_export_${new Date().toISOString().split('T')[0]}.json`;
        mimeType = 'application/json';
      } else if (exportFormat === 'csv') {
        // This is a simplified CSV export that just handles vocabulary items
        // A real implementation would need to handle the complex nested data structure
        const headers = ['id', 'list_id', 'term', 'definition', 'pronunciation', 'example', 'notes', 'created_at'];
        const rows = [headers.join(',')];
        
        for (const item of itemsResponse.data) {
          const row = headers.map(header => {
            const value = item[header as keyof typeof item];
            // Escape commas and quotes in CSV
            return typeof value === 'string' ? `"${value.replace(/"/g, '""')}"` : value;
          });
          rows.push(row.join(','));
        }
        
        dataStr = rows.join('\n');
        fileName = `vocabulum_export_${new Date().toISOString().split('T')[0]}.csv`;
        mimeType = 'text/csv';
      } else {
        throw new Error('Unsupported export format');
      }
      
      // Create download link
      const blob = new Blob([dataStr], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Close dialog
      setExportDialogOpen(false);
      
      // Show success message
      showSnackbar(t('profile.dataExported'), 'success');
    } catch (error) {
      console.error('Error exporting data:', error);
      setError(t('profile.errorExportingData'));
    } finally {
      setSaving(false);
    }
  };
  
  const handleImportData = async () => {
    if (!importFile) {
      setError(t('profile.noFileSelected'));
      return;
    }
    
    setSaving(true);
    setError(null);
    
    try {
      // Read file
      const fileReader = new FileReader();
      
      fileReader.onload = async (e) => {
        try {
          if (!e.target?.result) throw new Error('Failed to read file');
          
          const fileContent = e.target.result as string;
          let importData;
          
          // Parse data based on file type
          if (importFile.name.endsWith('.json')) {
            importData = JSON.parse(fileContent);
          } else if (importFile.name.endsWith('.csv')) {
            // This is a simplified CSV import that just handles vocabulary items
            // A real implementation would need to handle the complex nested data structure
            const rows = fileContent.split('\n');
            const headers = rows[0].split(',');
            const items = [];
            
            for (let i = 1; i < rows.length; i++) {
              if (!rows[i].trim()) continue;
              
              const values = rows[i].split(',');
              const item: Record<string, any> = {};
              
              for (let j = 0; j < headers.length; j++) {
                item[headers[j]] = values[j];
              }
              
              items.push(item);
            }
            
            importData = { items };
          } else {
            throw new Error('Unsupported file format');
          }
          
          // Import data into database
          // This would typically involve multiple operations to insert all user-related data
          // For this example, we'll just handle vocabulary lists and items
          
          if (importData.lists) {
            for (const list of importData.lists) {
              // Remove id to let Supabase generate a new one
              const { id, ...listData } = list;
              
              // Set user_id to current user
              listData.user_id = user?.id;
              
              // Insert list
              const { data, error } = await supabase
                .from('vocabulary_lists')
                .insert([listData])
                .select();
              
              if (error) throw error;
              
              // If list has items, insert them with the new list id
              if (importData.items) {
                const listItems = importData.items.filter((item: any) => item.list_id === id);
                
                for (const item of listItems) {
                  // Remove id to let Supabase generate a new one
                  const { id: itemId, list_id, ...itemData } = item;
                  
                  // Set user_id to current user and list_id to new list id
                  itemData.user_id = user?.id;
                  itemData.list_id = data[0].id;
                  
                  // Insert item
                  const { error: itemError } = await supabase
                    .from('vocabulary_items')
                    .insert([itemData]);
                  
                  if (itemError) throw itemError;
                }
              }
            }
          }
          
          // Close dialog
          setImportDialogOpen(false);
          
          // Show success message
          showSnackbar(t('profile.dataImported'), 'success');
          
          // Refresh profile data
          fetchProfile();
        } catch (error) {
          console.error('Error processing import file:', error);
          setError(t('profile.errorImportingData'));
          setSaving(false);
        }
      };
      
      fileReader.onerror = () => {
        throw new Error('Failed to read file');
      };
      
      if (importFile.name.endsWith('.json')) {
        fileReader.readAsText(importFile);
      } else if (importFile.name.endsWith('.csv')) {
        fileReader.readAsText(importFile);
      } else {
        throw new Error('Unsupported file format');
      }
    } catch (error) {
      console.error('Error importing data:', error);
      setError(t('profile.errorImportingData'));
      setSaving(false);
    }
  };
  
  const handleImportFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      setImportFile(event.target.files[0]);
    }
  };
  
  const handleSignOut = async () => {
    try {
      await signOut();
      navigate('/login');
    } catch (error) {
      console.error('Error signing out:', error);
      setError(t('profile.errorSigningOut'));
    }
  };
  
  const showSnackbar = (message: string, severity: 'success' | 'error' | 'info' | 'warning') => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  };
  
  const handleSnackbarClose = () => {
    setSnackbarOpen(false);
  };
  
  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }
  
  return (
    <Box sx={{ p: isMobile ? 2 : 3, maxWidth: '1200px', margin: '0 auto' }}>
      <Typography variant="h4" component="h1" gutterBottom>
        {t('profile.title')}
      </Typography>
      
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}
      
      <Paper elevation={2} sx={{ p: 3, mb: 4, borderRadius: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h5">
            {t('profile.personalInfo')}
          </Typography>
          
          <Button
            variant="outlined"
            color={isEditing ? "error" : "primary"}
            startIcon={isEditing ? null : <EditIcon />}
            onClick={handleEditToggle}
            disabled={saving}
          >
            {isEditing ? t('common.cancel') : t('common.edit')}
          </Button>
        </Box>
        
        <Grid container spacing={3}>
          <Grid item xs={12} sm={4} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <Box sx={{ position: 'relative', mb: 2 }}>
              <Avatar
                src={avatarUrl || undefined}
                alt={displayName || user?.email || ''}
                sx={{ width: 120, height: 120, fontSize: '3rem' }}
              >
                {displayName ? displayName[0].toUpperCase() : user?.email?.[0].toUpperCase()}
              </Avatar>
              
              {isEditing && (
                <Box sx={{ position: 'absolute', bottom: 0, right: 0 }}>
                  <input
                    accept="image/*"
                    id="avatar-upload"
                    type="file"
                    style={{ display: 'none' }}
                    onChange={handleAvatarChange}
                  />
                  <label htmlFor="avatar-upload">
                    <IconButton
                      component="span"
                      color="primary"
                      sx={{ bgcolor: 'background.paper' }}
                    >
                      <PhotoCameraIcon />
                    </IconButton>
                  </label>
                </Box>
              )}
            </Box>
            
            <Typography variant="body2" color="text.secondary" align="center">
              {t('profile.memberSince', { date: new Date(profile?.created_at || '').toLocaleDateString() })}
            </Typography>
          </Grid>
          
          <Grid item xs={12} sm={8}>
            <TextField
              fullWidth
              label={t('profile.displayName')}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              disabled={!isEditing || saving}
              margin="normal"
              variant="outlined"
            />
            
            <TextField
              fullWidth
              label={t('profile.email')}
              value={user?.email}
              disabled
              margin="normal"
              variant="outlined"
              helperText={t('profile.emailCannotBeChanged')}
            />
            
            <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-between' }}>
              <Button
                variant="outlined"
                color="primary"
                onClick={() => setPasswordDialogOpen(true)}
                startIcon={<SecurityIcon />}
                disabled={saving}
              >
                {t('profile.changePassword')}
              </Button>
              
              {isEditing && (
                <Button
                  variant="contained"
                  color="primary"
                  onClick={handleSaveProfile}
                  startIcon={<SaveIcon />}
                  disabled={saving}
                >
                  {saving ? <CircularProgress size={24} /> : t('common.save')}
                </Button>
              )}
            </Box>
          </Grid>
        </Grid>
      </Paper>
      
      <Paper elevation={2} sx={{ p: 3, mb: 4, borderRadius: 2 }}>
        <Typography variant="h5" gutterBottom>
          {t('profile.preferences')}
        </Typography>
        
        <Grid container spacing={3}>
          <Grid item xs={12} sm={6}>
            <Card elevation={0} sx={{ height: '100%' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <DarkModeIcon sx={{ mr: 1 }} />
                  <Typography variant="h6">
                    {t('profile.appearance')}
                  </Typography>
                </Box>
                
                <FormControlLabel
                  control={
                    <Switch
                      checked={theme === 'dark'}
                      onChange={toggleTheme}
                      color="primary"
                    />
                  }
                  label={t('profile.darkMode')}
                />
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <Card elevation={0} sx={{ height: '100%' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <LanguageIcon sx={{ mr: 1 }} />
                  <Typography variant="h6">
                    {t('profile.language')}
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {availableLanguages.map((lang) => (
                    <Button
                      key={lang.code}
                      variant={language === lang.code ? "contained" : "outlined"}
                      color="primary"
                      onClick={() => setLanguage(lang.code)}
                      startIcon={<img src={lang.flag} alt={lang.name} style={{ width: 20, height: 15 }} />}
                      size="small"
                      sx={{ mb: 1 }}
                    >
                      {lang.name}
                    </Button>
                  ))}
                </Box>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12}>
            <Divider sx={{ my: 2 }} />
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <Card elevation={0} sx={{ height: '100%' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <NotificationsIcon sx={{ mr: 1 }} />
                  <Typography variant="h6">
                    {t('profile.notifications')}
                  </Typography>
                </Box>
                
                <FormControlLabel
                  control={
                    <Switch
                      checked={notificationsEnabled}
                      onChange={(e) => setNotificationsEnabled(e.target.checked)}
                      color="primary"
                      disabled={!isEditing || saving}
                    />
                  }
                  label={t('profile.enableNotifications')}
                />
                
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  {t('profile.notificationsDescription')}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <Card elevation={0} sx={{ height: '100%' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6">
                    {t('profile.dailyGoal')}
                  </Typography>
                  <Tooltip title={t('profile.dailyGoalDescription')}>
                    <IconButton size="small">
                      <EditIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Box>
                
                <Box sx={{ px: 1 }}>
                  <Slider
                    value={dailyGoal}
                    onChange={(_, value) => setDailyGoal(value as number)}
                    min={5}
                    max={100}
                    step={5}
                    marks
                    valueLabelDisplay="auto"
                    disabled={!isEditing || saving}
                  />
                </Box>
                
                <Typography variant="body2" align="center" sx={{ mt: 1 }}>
                  {t('profile.wordsPerDay', { count: dailyGoal })}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
        
        {isEditing && (
          <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              variant="contained"
              color="primary"
              onClick={handleSaveProfile}
              startIcon={<SaveIcon />}
              disabled={saving}
            >
              {saving ? <CircularProgress size={24} /> : t('common.save')}
            </Button>
          </Box>
        )}
      </Paper>
      
      <Paper elevation={2} sx={{ p: 3, mb: 4, borderRadius: 2 }}>
        <Typography variant="h5" gutterBottom>
          {t('profile.dataManagement')}
        </Typography>
        
        <Grid container spacing={3}>
          <Grid item xs={12} sm={6}>
            <Button
              fullWidth
              variant="outlined"
              color="primary"
              startIcon={<CloudDownloadIcon />}
              onClick={() => setExportDialogOpen(true)}
              disabled={saving}
              sx={{ height: '100%', minHeight: 56 }}
            >
              {t('profile.exportData')}
            </Button>
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <Button
              fullWidth
              variant="outlined"
              color="primary"
              startIcon={<CloudUploadIcon />}
              onClick={() => setImportDialogOpen(true)}
              disabled={saving}
              sx={{ height: '100%', minHeight: 56 }}
            >
              {t('profile.importData')}
            </Button>
          </Grid>
        </Grid>
      </Paper>
      
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
        <Button
          variant="outlined"
          color="error"
          startIcon={<DeleteIcon />}
          onClick={() => setDeleteDialogOpen(true)}
          disabled={saving}
        >
          {t('profile.deleteAccount')}
        </Button>
        
        <Button
          variant="contained"
          color="primary"
          startIcon={<LogoutIcon />}
          onClick={handleSignOut}
          disabled={saving}
        >
          {t('auth.signOut')}
        </Button>
      </Box>
      
      {/* Password Change Dialog */}
      <Dialog open={passwordDialogOpen} onClose={() => setPasswordDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{t('profile.changePassword')}</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label={t('profile.currentPassword')}
            type={showCurrentPassword ? 'text' : 'password'}
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            margin="normal"
            variant="outlined"
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    edge="end"
                  >
                    {showCurrentPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
          
          <TextField
            fullWidth
            label={t('profile.newPassword')}
            type={showNewPassword ? 'text' : 'password'}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            margin="normal"
            variant="outlined"
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    edge="end"
                  >
                    {showNewPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
          
          <TextField
            fullWidth
            label={t('profile.confirmPassword')}
            type={showConfirmPassword ? 'text' : 'password'}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            margin="normal"
            variant="outlined"
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    edge="end"
                  >
                    {showConfirmPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
          
          {error && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {error}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPasswordDialogOpen(false)} disabled={saving}>
            {t('common.cancel')}
          </Button>
          <Button
            onClick={handlePasswordChange}
            color="primary"
            variant="contained"
            disabled={!currentPassword || !newPassword || !confirmPassword || saving}
          >
            {saving ? <CircularProgress size={24} /> : t('common.save')}
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Delete Account Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{t('profile.deleteAccount')}</DialogTitle>
        <DialogContent>
          <Typography variant="body1" paragraph>
            {t('profile.deleteAccountWarning')}
          </Typography>
          
          <Typography variant="body2" color="error" paragraph>
            {t('profile.deleteAccountConfirmation')}
          </Typography>
          
          <TextField
            fullWidth
            label={t('profile.enterEmailToConfirm')}
            value={deleteConfirmation}
            onChange={(e) => setDeleteConfirmation(e.target.value)}
            margin="normal"
            variant="outlined"
            placeholder={user?.email}
          />
          
          {error && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {error}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)} disabled={saving}>
            {t('common.cancel')}
          </Button>
          <Button
            onClick={handleDeleteAccount}
            color="error"
            variant="contained"
            disabled={!deleteConfirmation || saving}
          >
            {saving ? <CircularProgress size={24} /> : t('profile.confirmDelete')}
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Export Data Dialog */}
      <Dialog open={exportDialogOpen} onClose={() => setExportDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{t('profile.exportData')}</DialogTitle>
        <DialogContent>
          <Typography variant="body1" paragraph>
            {t('profile.exportDataDescription')}
          </Typography>
          
          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, mt: 2 }}>
            <Button
              variant={exportFormat === 'json' ? 'contained' : 'outlined'}
              color="primary"
              onClick={() => setExportFormat('json')}
            >
              JSON
            </Button>
            
            <Button
              variant={exportFormat === 'csv' ? 'contained' : 'outlined'}
              color="primary"
              onClick={() => setExportFormat('csv')}
            >
              CSV
            </Button>
          </Box>
          
          {error && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {error}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setExportDialogOpen(false)} disabled={saving}>
            {t('common.cancel')}
          </Button>
          <Button
            onClick={handleExportData}
            color="primary"
            variant="contained"
            disabled={saving}
          >
            {saving ? <CircularProgress size={24} /> : t('profile.download')}
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Import Data Dialog */}
      <Dialog open={importDialogOpen} onClose={() => setImportDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{t('profile.importData')}</DialogTitle>
        <DialogContent>
          <Typography variant="body1" paragraph>
            {t('profile.importDataDescription')}
          </Typography>
          
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mt: 2 }}>
            <input
              accept=".json,.csv"
              id="import-file"
              type="file"
              style={{ display: 'none' }}
              onChange={handleImportFileChange}
            />
            <label htmlFor="import-file">
              <Button
                variant="outlined"
                component="span"
                startIcon={<CloudUploadIcon />}
                disabled={saving}
              >
                {t('profile.selectFile')}
              </Button>
            </label>
            
            {importFile && (
              <Typography variant="body2" sx={{ mt: 2 }}>
                {t('profile.selectedFile')}: {importFile.name}
              </Typography>
            )}
          </Box>
          
          {error && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {error}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setImportDialogOpen(false)} disabled={saving}>
            {t('common.cancel')}
          </Button>
          <Button
            onClick={handleImportData}
            color="primary"
            variant="contained"
            disabled={!importFile || saving}
          >
            {saving ? <CircularProgress size={24} /> : t('profile.import')}
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={6000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={handleSnackbarClose} severity={snackbarSeverity} sx={{ width: '100%' }}>
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ProfilePage;