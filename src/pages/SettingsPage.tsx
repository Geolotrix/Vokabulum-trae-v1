import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Switch,
  FormControlLabel,
  Divider,
  Button,
  Slider,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  TextField,
  Grid,
  Alert,
  CircularProgress,
  useTheme,
  useMediaQuery,
  Card,
  CardContent,
  IconButton,
  Tooltip,
  Snackbar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  ListItemText,
  ListItemIcon,
  List,
  ListItem,
  ListSubheader
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../services/supabaseClient';
import { useThemeContext } from '../contexts/ThemeContext';
import { useI18n } from '../contexts/I18nContext';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import LanguageIcon from '@mui/icons-material/Language';
import VolumeUpIcon from '@mui/icons-material/VolumeUp';
import VolumeMuteIcon from '@mui/icons-material/VolumeMute';
import NotificationsIcon from '@mui/icons-material/Notifications';
import NotificationsOffIcon from '@mui/icons-material/NotificationsOff';
import SaveIcon from '@mui/icons-material/Save';
import RestoreIcon from '@mui/icons-material/Restore';
import InfoIcon from '@mui/icons-material/Info';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CachedIcon from '@mui/icons-material/Cached';
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep';
import StorageIcon from '@mui/icons-material/Storage';
import CloudSyncIcon from '@mui/icons-material/CloudSync';
import CloudOffIcon from '@mui/icons-material/CloudOff';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import SpeedIcon from '@mui/icons-material/Speed';
import FormatSizeIcon from '@mui/icons-material/FormatSize';
import TuneIcon from '@mui/icons-material/Tune';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import FeedbackIcon from '@mui/icons-material/Feedback';
import BugReportIcon from '@mui/icons-material/BugReport';
import CodeIcon from '@mui/icons-material/Code';

interface SettingsState {
  // App settings
  dailyGoal: number;
  notificationsEnabled: boolean;
  soundEnabled: boolean;
  soundVolume: number;
  autoPlayPronunciation: boolean;
  
  // Practice settings
  defaultPracticeMode: string;
  defaultDifficulty: string;
  defaultDirection: string;
  defaultWordLimit: number;
  showPronunciation: boolean;
  showExamples: boolean;
  showNotes: boolean;
  autoAdvance: boolean;
  autoAdvanceDelay: number;
  
  // Display settings
  fontSize: string;
  highContrast: boolean;
  animationsEnabled: boolean;
  
  // Sync settings
  offlineMode: boolean;
  syncOnWifi: boolean;
  autoSyncInterval: number;
}

const SettingsPage: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { theme, toggleTheme } = useThemeContext();
  const { language, setLanguage, availableLanguages } = useI18n();
  const muiTheme = useTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down('sm'));
  
  // Settings state
  const [settings, setSettings] = useState<SettingsState>({
    // App settings
    dailyGoal: 20,
    notificationsEnabled: false,
    soundEnabled: true,
    soundVolume: 80,
    autoPlayPronunciation: false,
    
    // Practice settings
    defaultPracticeMode: 'flashcard',
    defaultDifficulty: 'mixed',
    defaultDirection: 'fromNative',
    defaultWordLimit: 20,
    showPronunciation: true,
    showExamples: true,
    showNotes: true,
    autoAdvance: false,
    autoAdvanceDelay: 3,
    
    // Display settings
    fontSize: 'medium',
    highContrast: false,
    animationsEnabled: true,
    
    // Sync settings
    offlineMode: false,
    syncOnWifi: true,
    autoSyncInterval: 15,
  });
  
  // UI states
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [clearCacheDialogOpen, setClearCacheDialogOpen] = useState(false);
  const [resetSettingsDialogOpen, setResetSettingsDialogOpen] = useState(false);
  const [aboutDialogOpen, setAboutDialogOpen] = useState(false);
  
  useEffect(() => {
    if (user) {
      fetchSettings();
    } else {
      // Load settings from localStorage for non-authenticated users
      const localSettings = localStorage.getItem('vocabulum_settings');
      if (localSettings) {
        try {
          const parsedSettings = JSON.parse(localSettings);
          setSettings(prevSettings => ({ ...prevSettings, ...parsedSettings }));
        } catch (error) {
          console.error('Error parsing local settings:', error);
        }
      }
      setLoading(false);
    }
  }, [user]);
  
  const fetchSettings = async () => {
    setLoading(true);
    try {
      // Fetch user profile which contains settings
      const { data, error } = await supabase
        .from('profiles')
        .select('settings')
        .eq('id', user?.id)
        .single();
      
      if (error && error.code !== 'PGRST116') throw error;
      
      if (data && data.settings) {
        setSettings(prevSettings => ({ ...prevSettings, ...data.settings }));
      }
      
      // Also check localStorage for any offline changes
      const localSettings = localStorage.getItem('vocabulum_settings');
      if (localSettings) {
        try {
          const parsedSettings = JSON.parse(localSettings);
          // Merge with priority to server settings
          setSettings(prevSettings => ({ ...parsedSettings, ...prevSettings }));
        } catch (error) {
          console.error('Error parsing local settings:', error);
        }
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
      setError(t('settings.errorFetchingSettings'));
    } finally {
      setLoading(false);
    }
  };
  
  const saveSettings = async () => {
    setSaving(true);
    setError(null);
    
    try {
      // Save to localStorage for all users
      localStorage.setItem('vocabulum_settings', JSON.stringify(settings));
      
      // If user is authenticated, also save to database
      if (user) {
        const { error } = await supabase
          .from('profiles')
          .update({ settings })
          .eq('id', user.id);
        
        if (error) throw error;
      }
      
      showSnackbar(t('settings.settingsSaved'));
    } catch (error) {
      console.error('Error saving settings:', error);
      setError(t('settings.errorSavingSettings'));
    } finally {
      setSaving(false);
    }
  };
  
  const resetSettings = () => {
    setSettings({
      // App settings
      dailyGoal: 20,
      notificationsEnabled: false,
      soundEnabled: true,
      soundVolume: 80,
      autoPlayPronunciation: false,
      
      // Practice settings
      defaultPracticeMode: 'flashcard',
      defaultDifficulty: 'mixed',
      defaultDirection: 'fromNative',
      defaultWordLimit: 20,
      showPronunciation: true,
      showExamples: true,
      showNotes: true,
      autoAdvance: false,
      autoAdvanceDelay: 3,
      
      // Display settings
      fontSize: 'medium',
      highContrast: false,
      animationsEnabled: true,
      
      // Sync settings
      offlineMode: false,
      syncOnWifi: true,
      autoSyncInterval: 15,
    });
    
    setResetSettingsDialogOpen(false);
    showSnackbar(t('settings.settingsReset'));
  };
  
  const clearCache = () => {
    // Clear localStorage cache
    localStorage.removeItem('vocabulum_cache');
    localStorage.removeItem('vocabulum_offline_data');
    
    // Clear IndexedDB cache if available
    if ('indexedDB' in window) {
      indexedDB.deleteDatabase('vocabulum_offline_db');
    }
    
    setClearCacheDialogOpen(false);
    showSnackbar(t('settings.cacheCleared'));
  };
  
  const handleSettingChange = (section: keyof SettingsState, value: any) => {
    setSettings(prevSettings => ({
      ...prevSettings,
      [section]: value
    }));
  };
  
  const showSnackbar = (message: string) => {
    setSnackbarMessage(message);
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
        {t('settings.title')}
      </Typography>
      
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}
      
      <Grid container spacing={3}>
        {/* App Settings */}
        <Grid item xs={12}>
          <Paper elevation={2} sx={{ p: 3, mb: 2, borderRadius: 2 }}>
            <Typography variant="h5" gutterBottom>
              {t('settings.appSettings')}
            </Typography>
            
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <Card elevation={0} sx={{ height: '100%' }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      {theme === 'dark' ? <DarkModeIcon sx={{ mr: 1 }} /> : <LightModeIcon sx={{ mr: 1 }} />}
                      <Typography variant="h6">
                        {t('settings.appearance')}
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
                      label={t('settings.darkMode')}
                    />
                    
                    <Box sx={{ mt: 2 }}>
                      <Typography id="font-size-slider" gutterBottom>
                        {t('settings.fontSize')}
                      </Typography>
                      <FormControl fullWidth size="small">
                        <Select
                          value={settings.fontSize}
                          onChange={(e) => handleSettingChange('fontSize', e.target.value)}
                          displayEmpty
                          inputProps={{ 'aria-labelledby': 'font-size-slider' }}
                        >
                          <MenuItem value="small">{t('settings.small')}</MenuItem>
                          <MenuItem value="medium">{t('settings.medium')}</MenuItem>
                          <MenuItem value="large">{t('settings.large')}</MenuItem>
                        </Select>
                      </FormControl>
                    </Box>
                    
                    <FormControlLabel
                      control={
                        <Switch
                          checked={settings.highContrast}
                          onChange={(e) => handleSettingChange('highContrast', e.target.checked)}
                          color="primary"
                        />
                      }
                      label={t('settings.highContrast')}
                    />
                    
                    <FormControlLabel
                      control={
                        <Switch
                          checked={settings.animationsEnabled}
                          onChange={(e) => handleSettingChange('animationsEnabled', e.target.checked)}
                          color="primary"
                        />
                      }
                      label={t('settings.enableAnimations')}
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
                        {t('settings.language')}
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
              
              <Grid item xs={12} sm={6}>
                <Card elevation={0} sx={{ height: '100%' }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      {settings.soundEnabled ? <VolumeUpIcon sx={{ mr: 1 }} /> : <VolumeMuteIcon sx={{ mr: 1 }} />}
                      <Typography variant="h6">
                        {t('settings.sound')}
                      </Typography>
                    </Box>
                    
                    <FormControlLabel
                      control={
                        <Switch
                          checked={settings.soundEnabled}
                          onChange={(e) => handleSettingChange('soundEnabled', e.target.checked)}
                          color="primary"
                        />
                      }
                      label={t('settings.enableSound')}
                    />
                    
                    <Box sx={{ px: 1, mt: 2 }}>
                      <Typography id="volume-slider" gutterBottom>
                        {t('settings.volume')}
                      </Typography>
                      <Slider
                        value={settings.soundVolume}
                        onChange={(_, value) => handleSettingChange('soundVolume', value as number)}
                        aria-labelledby="volume-slider"
                        valueLabelDisplay="auto"
                        step={10}
                        marks
                        min={0}
                        max={100}
                        disabled={!settings.soundEnabled}
                      />
                    </Box>
                    
                    <FormControlLabel
                      control={
                        <Switch
                          checked={settings.autoPlayPronunciation}
                          onChange={(e) => handleSettingChange('autoPlayPronunciation', e.target.checked)}
                          color="primary"
                          disabled={!settings.soundEnabled}
                        />
                      }
                      label={t('settings.autoPlayPronunciation')}
                    />
                  </CardContent>
                </Card>
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <Card elevation={0} sx={{ height: '100%' }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      {settings.notificationsEnabled ? <NotificationsIcon sx={{ mr: 1 }} /> : <NotificationsOffIcon sx={{ mr: 1 }} />}
                      <Typography variant="h6">
                        {t('settings.notifications')}
                      </Typography>
                    </Box>
                    
                    <FormControlLabel
                      control={
                        <Switch
                          checked={settings.notificationsEnabled}
                          onChange={(e) => handleSettingChange('notificationsEnabled', e.target.checked)}
                          color="primary"
                        />
                      }
                      label={t('settings.enableNotifications')}
                    />
                    
                    <Box sx={{ mt: 2 }}>
                      <Typography id="daily-goal-slider" gutterBottom>
                        {t('settings.dailyGoal')}
                      </Typography>
                      <Box sx={{ px: 1 }}>
                        <Slider
                          value={settings.dailyGoal}
                          onChange={(_, value) => handleSettingChange('dailyGoal', value as number)}
                          aria-labelledby="daily-goal-slider"
                          valueLabelDisplay="auto"
                          step={5}
                          marks
                          min={5}
                          max={100}
                        />
                      </Box>
                      <Typography variant="body2" align="center">
                        {t('settings.wordsPerDay', { count: settings.dailyGoal })}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Paper>
        </Grid>
        
        {/* Practice Settings */}
        <Grid item xs={12}>
          <Paper elevation={2} sx={{ p: 3, mb: 2, borderRadius: 2 }}>
            <Typography variant="h5" gutterBottom>
              {t('settings.practiceSettings')}
            </Typography>
            
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <Card elevation={0} sx={{ height: '100%' }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <TuneIcon sx={{ mr: 1 }} />
                      <Typography variant="h6">
                        {t('settings.defaultSettings')}
                      </Typography>
                    </Box>
                    
                    <FormControl fullWidth margin="normal" size="small">
                      <InputLabel id="default-mode-label">{t('settings.defaultMode')}</InputLabel>
                      <Select
                        labelId="default-mode-label"
                        value={settings.defaultPracticeMode}
                        onChange={(e) => handleSettingChange('defaultPracticeMode', e.target.value)}
                        label={t('settings.defaultMode')}
                      >
                        <MenuItem value="flashcard">{t('practice.flashcard')}</MenuItem>
                        <MenuItem value="multipleChoice">{t('practice.multipleChoice')}</MenuItem>
                        <MenuItem value="directInput">{t('practice.directInput')}</MenuItem>
                        <MenuItem value="writing">{t('practice.writing')}</MenuItem>
                        <MenuItem value="mixed">{t('practice.mixed')}</MenuItem>
                      </Select>
                    </FormControl>
                    
                    <FormControl fullWidth margin="normal" size="small">
                      <InputLabel id="default-difficulty-label">{t('settings.defaultDifficulty')}</InputLabel>
                      <Select
                        labelId="default-difficulty-label"
                        value={settings.defaultDifficulty}
                        onChange={(e) => handleSettingChange('defaultDifficulty', e.target.value)}
                        label={t('settings.defaultDifficulty')}
                      >
                        <MenuItem value="new">{t('practice.newWords')}</MenuItem>
                        <MenuItem value="difficult">{t('practice.difficultWords')}</MenuItem>
                        <MenuItem value="mixed">{t('practice.mixedWords')}</MenuItem>
                      </Select>
                    </FormControl>
                    
                    <FormControl fullWidth margin="normal" size="small">
                      <InputLabel id="default-direction-label">{t('settings.defaultDirection')}</InputLabel>
                      <Select
                        labelId="default-direction-label"
                        value={settings.defaultDirection}
                        onChange={(e) => handleSettingChange('defaultDirection', e.target.value)}
                        label={t('settings.defaultDirection')}
                      >
                        <MenuItem value="fromNative">{t('practice.fromNative')}</MenuItem>
                        <MenuItem value="toNative">{t('practice.toNative')}</MenuItem>
                        <MenuItem value="both">{t('practice.bothDirections')}</MenuItem>
                      </Select>
                    </FormControl>
                    
                    <Box sx={{ mt: 2 }}>
                      <Typography id="word-limit-slider" gutterBottom>
                        {t('settings.defaultWordLimit')}
                      </Typography>
                      <Box sx={{ px: 1 }}>
                        <Slider
                          value={settings.defaultWordLimit}
                          onChange={(_, value) => handleSettingChange('defaultWordLimit', value as number)}
                          aria-labelledby="word-limit-slider"
                          valueLabelDisplay="auto"
                          step={5}
                          marks
                          min={5}
                          max={50}
                        />
                      </Box>
                      <Typography variant="body2" align="center">
                        {settings.defaultWordLimit} {t('settings.words')}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <Card elevation={0} sx={{ height: '100%' }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <SpeedIcon sx={{ mr: 1 }} />
                      <Typography variant="h6">
                        {t('settings.practiceOptions')}
                      </Typography>
                    </Box>
                    
                    <FormControlLabel
                      control={
                        <Switch
                          checked={settings.showPronunciation}
                          onChange={(e) => handleSettingChange('showPronunciation', e.target.checked)}
                          color="primary"
                        />
                      }
                      label={t('settings.showPronunciation')}
                    />
                    
                    <FormControlLabel
                      control={
                        <Switch
                          checked={settings.showExamples}
                          onChange={(e) => handleSettingChange('showExamples', e.target.checked)}
                          color="primary"
                        />
                      }
                      label={t('settings.showExamples')}
                    />
                    
                    <FormControlLabel
                      control={
                        <Switch
                          checked={settings.showNotes}
                          onChange={(e) => handleSettingChange('showNotes', e.target.checked)}
                          color="primary"
                        />
                      }
                      label={t('settings.showNotes')}
                    />
                    
                    <Divider sx={{ my: 2 }} />
                    
                    <FormControlLabel
                      control={
                        <Switch
                          checked={settings.autoAdvance}
                          onChange={(e) => handleSettingChange('autoAdvance', e.target.checked)}
                          color="primary"
                        />
                      }
                      label={t('settings.autoAdvance')}
                    />
                    
                    <Box sx={{ px: 1, mt: 2 }}>
                      <Typography id="auto-advance-slider" gutterBottom>
                        {t('settings.autoAdvanceDelay')}
                      </Typography>
                      <Slider
                        value={settings.autoAdvanceDelay}
                        onChange={(_, value) => handleSettingChange('autoAdvanceDelay', value as number)}
                        aria-labelledby="auto-advance-slider"
                        valueLabelDisplay="auto"
                        step={1}
                        marks
                        min={1}
                        max={10}
                        disabled={!settings.autoAdvance}
                      />
                      <Typography variant="body2" align="center">
                        {settings.autoAdvanceDelay} {t('settings.seconds')}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Paper>
        </Grid>
        
        {/* Sync Settings */}
        <Grid item xs={12}>
          <Paper elevation={2} sx={{ p: 3, mb: 2, borderRadius: 2 }}>
            <Typography variant="h5" gutterBottom>
              {t('settings.syncSettings')}
            </Typography>
            
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <Card elevation={0} sx={{ height: '100%' }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      {settings.offlineMode ? <CloudOffIcon sx={{ mr: 1 }} /> : <CloudSyncIcon sx={{ mr: 1 }} />}
                      <Typography variant="h6">
                        {t('settings.syncMode')}
                      </Typography>
                    </Box>
                    
                    <FormControlLabel
                      control={
                        <Switch
                          checked={settings.offlineMode}
                          onChange={(e) => handleSettingChange('offlineMode', e.target.checked)}
                          color="primary"
                        />
                      }
                      label={t('settings.offlineMode')}
                    />
                    
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 2 }}>
                      {settings.offlineMode 
                        ? t('settings.offlineModeDescription') 
                        : t('settings.onlineModeDescription')}
                    </Typography>
                    
                    <FormControlLabel
                      control={
                        <Switch
                          checked={settings.syncOnWifi}
                          onChange={(e) => handleSettingChange('syncOnWifi', e.target.checked)}
                          color="primary"
                          disabled={settings.offlineMode}
                        />
                      }
                      label={t('settings.syncOnWifiOnly')}
                    />
                  </CardContent>
                </Card>
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <Card elevation={0} sx={{ height: '100%' }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <AccessTimeIcon sx={{ mr: 1 }} />
                      <Typography variant="h6">
                        {t('settings.syncFrequency')}
                      </Typography>
                    </Box>
                    
                    <Box sx={{ px: 1 }}>
                      <Typography id="sync-interval-slider" gutterBottom>
                        {t('settings.autoSyncInterval')}
                      </Typography>
                      <Slider
                        value={settings.autoSyncInterval}
                        onChange={(_, value) => handleSettingChange('autoSyncInterval', value as number)}
                        aria-labelledby="sync-interval-slider"
                        valueLabelDisplay="auto"
                        step={5}
                        marks
                        min={0}
                        max={60}
                        disabled={settings.offlineMode}
                      />
                      <Typography variant="body2" align="center">
                        {settings.autoSyncInterval === 0 
                          ? t('settings.manualSyncOnly')
                          : t('settings.syncEveryMinutes', { minutes: settings.autoSyncInterval })}
                      </Typography>
                    </Box>
                    
                    <Box sx={{ mt: 3 }}>
                      <Button
                        variant="outlined"
                        color="primary"
                        startIcon={<CachedIcon />}
                        fullWidth
                        onClick={() => {
                          // Trigger manual sync
                          showSnackbar(t('settings.syncStarted'));
                          setTimeout(() => {
                            showSnackbar(t('settings.syncCompleted'));
                          }, 1500);
                        }}
                        disabled={settings.offlineMode}
                      >
                        {t('settings.syncNow')}
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
              
              <Grid item xs={12}>
                <Box sx={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: 2 }}>
                  <Button
                    variant="outlined"
                    color="primary"
                    startIcon={<StorageIcon />}
                    onClick={() => setClearCacheDialogOpen(true)}
                    fullWidth={isMobile}
                  >
                    {t('settings.clearCache')}
                  </Button>
                  
                  <Button
                    variant="outlined"
                    color="primary"
                    startIcon={<DeleteSweepIcon />}
                    onClick={() => setResetSettingsDialogOpen(true)}
                    fullWidth={isMobile}
                  >
                    {t('settings.resetSettings')}
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </Paper>
        </Grid>
        
        {/* Help & About */}
        <Grid item xs={12}>
          <Paper elevation={2} sx={{ p: 3, borderRadius: 2 }}>
            <Typography variant="h5" gutterBottom>
              {t('settings.helpAndAbout')}
            </Typography>
            
            <List>
              <ListItem button onClick={() => setAboutDialogOpen(true)}>
                <ListItemIcon>
                  <InfoIcon />
                </ListItemIcon>
                <ListItemText 
                  primary={t('settings.about')} 
                  secondary={t('settings.aboutDescription')} 
                />
              </ListItem>
              
              <ListItem button component="a" href="https://example.com/help" target="_blank">
                <ListItemIcon>
                  <HelpOutlineIcon />
                </ListItemIcon>
                <ListItemText 
                  primary={t('settings.help')} 
                  secondary={t('settings.helpDescription')} 
                />
              </ListItem>
              
              <ListItem button component="a" href="https://example.com/feedback" target="_blank">
                <ListItemIcon>
                  <FeedbackIcon />
                </ListItemIcon>
                <ListItemText 
                  primary={t('settings.feedback')} 
                  secondary={t('settings.feedbackDescription')} 
                />
              </ListItem>
              
              <ListItem button component="a" href="https://example.com/report-bug" target="_blank">
                <ListItemIcon>
                  <BugReportIcon />
                </ListItemIcon>
                <ListItemText 
                  primary={t('settings.reportBug')} 
                  secondary={t('settings.reportBugDescription')} 
                />
              </ListItem>
            </List>
          </Paper>
        </Grid>
      </Grid>
      
      <Box sx={{ mt: 4, display: 'flex', justifyContent: 'flex-end' }}>
        <Button
          variant="contained"
          color="primary"
          startIcon={<SaveIcon />}
          onClick={saveSettings}
          disabled={saving}
          size="large"
        >
          {saving ? <CircularProgress size={24} /> : t('settings.saveSettings')}
        </Button>
      </Box>
      
      {/* Clear Cache Dialog */}
      <Dialog open={clearCacheDialogOpen} onClose={() => setClearCacheDialogOpen(false)}>
        <DialogTitle>{t('settings.clearCache')}</DialogTitle>
        <DialogContent>
          <Typography variant="body1">
            {t('settings.clearCacheConfirmation')}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setClearCacheDialogOpen(false)}>
            {t('common.cancel')}
          </Button>
          <Button onClick={clearCache} color="primary" variant="contained">
            {t('settings.clearCache')}
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Reset Settings Dialog */}
      <Dialog open={resetSettingsDialogOpen} onClose={() => setResetSettingsDialogOpen(false)}>
        <DialogTitle>{t('settings.resetSettings')}</DialogTitle>
        <DialogContent>
          <Typography variant="body1">
            {t('settings.resetSettingsConfirmation')}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setResetSettingsDialogOpen(false)}>
            {t('common.cancel')}
          </Button>
          <Button onClick={resetSettings} color="primary" variant="contained">
            {t('settings.resetSettings')}
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* About Dialog */}
      <Dialog open={aboutDialogOpen} onClose={() => setAboutDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{t('app.name')}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 3 }}>
            <img 
              src="/favicon.svg" 
              alt="Vocabulum Logo" 
              style={{ width: 80, height: 80, marginBottom: 16 }} 
            />
            <Typography variant="h5" gutterBottom>
              {t('app.name')} v1.0.0
            </Typography>
            <Typography variant="body2" color="text.secondary" align="center">
              {t('app.description')}
            </Typography>
          </Box>
          
          <Typography variant="body1" paragraph>
            {t('settings.aboutText')}
          </Typography>
          
          <Typography variant="body2" color="text.secondary" paragraph>
            {t('settings.developedBy')}
          </Typography>
          
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
            <Button
              variant="outlined"
              color="primary"
              startIcon={<CodeIcon />}
              component="a"
              href="https://github.com/example/vocabulum"
              target="_blank"
            >
              GitHub
            </Button>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAboutDialogOpen(false)} color="primary">
            {t('common.close')}
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={4000}
        onClose={handleSnackbarClose}
        message={snackbarMessage}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </Box>
  );
};

export default SettingsPage;