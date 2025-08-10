import React, { useState } from 'react';
import { 
  Box, 
  Typography, 
  Paper, 
  Grid, 
  Card, 
  CardContent, 
  CardActionArea,
  Divider,
  Chip,
  useTheme,
  useMediaQuery,
  Tabs,
  Tab
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../services/supabaseClient';
import { useI18n } from '../contexts/I18nContext';

interface LanguageOption {
  code: string;
  nativeName: string;
  flag: string;
  level?: string;
}

const LanguagesPage: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const { languages, currentLanguage } = useI18n();
  
  const [learningFrom, setLearningFrom] = useState<string>('de'); // Default to German
  const [tabValue, setTabValue] = useState<number>(0);
  
  // Filter out the current "from" language from the learning options
  const learningOptions = Object.values(languages).filter(lang => lang.code !== learningFrom);
  
  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };
  
  const handleFromLanguageSelect = (langCode: string) => {
    setLearningFrom(langCode);
    // Reset tab to first option when changing "from" language
    setTabValue(0);
  };
  
  const handleToLanguageSelect = async (langCode: string) => {
    if (!user) {
      // If not logged in, just navigate to lists
      navigate(`/lists?from=${learningFrom}&to=${langCode}`);
      return;
    }
    
    try {
      // Save user preference
      const { error } = await supabase
        .from('profiles')
        .upsert({
          id: user.id,
          learning_from: learningFrom,
          learning_to: langCode,
          updated_at: new Date().toISOString()
        }, { onConflict: 'id' });
      
      if (error) throw error;
      
      // Navigate to lists with the selected languages
      navigate(`/lists?from=${learningFrom}&to=${langCode}`);
    } catch (error) {
      console.error('Error saving language preferences:', error);
      // Still navigate even if saving fails
      navigate(`/lists?from=${learningFrom}&to=${langCode}`);
    }
  };
  
  const getLevelChip = (level: string) => {
    let color: 'default' | 'primary' | 'secondary' | 'success' = 'default';
    
    switch (level) {
      case 'beginner':
        color = 'primary';
        break;
      case 'intermediate':
        color = 'secondary';
        break;
      case 'advanced':
        color = 'success';
        break;
      default:
        color = 'default';
    }
    
    return (
      <Chip 
        label={t(`languages.${level}`)} 
        size="small" 
        color={color} 
        sx={{ ml: 1 }} 
      />
    );
  };
  
  return (
    <Box sx={{ p: isMobile ? 2 : 3, maxWidth: '1200px', margin: '0 auto' }}>
      <Typography variant="h4" component="h1" gutterBottom>
        {t('languages.selectLanguage')}
      </Typography>
      
      {/* From Language Section */}
      <Paper elevation={2} sx={{ p: 3, mb: 3, borderRadius: 2 }}>
        <Typography variant="h6" gutterBottom>
          {t('languages.learningFrom')}
        </Typography>
        <Divider sx={{ mb: 2 }} />
        
        <Grid container spacing={2}>
          {Object.values(languages).map((lang) => (
            <Grid item xs={6} sm={4} md={3} key={lang.code}>
              <Card 
                elevation={learningFrom === lang.code ? 3 : 1}
                sx={{ 
                  borderColor: learningFrom === lang.code ? 'primary.main' : 'transparent',
                  borderWidth: 2,
                  borderStyle: 'solid',
                  transition: 'all 0.2s'
                }}
              >
                <CardActionArea onClick={() => handleFromLanguageSelect(lang.code)}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Typography variant="h2" component="span" sx={{ mr: 2, fontSize: '1.5rem' }}>
                        {lang.flag}
                      </Typography>
                      <Typography variant="subtitle1">
                        {t(`languages.${lang.code}`)}
                      </Typography>
                    </Box>
                  </CardContent>
                </CardActionArea>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Paper>
      
      {/* To Language Section */}
      <Paper elevation={2} sx={{ p: 3, borderRadius: 2 }}>
        <Typography variant="h6" gutterBottom>
          {t('languages.learningTo')}
        </Typography>
        <Divider sx={{ mb: 2 }} />
        
        {/* Mobile view: Tabs */}
        {isMobile && (
          <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
            <Tabs 
              value={tabValue} 
              onChange={handleTabChange} 
              variant="scrollable"
              scrollButtons="auto"
              aria-label="language tabs"
            >
              {learningOptions.map((lang, index) => (
                <Tab 
                  key={lang.code} 
                  label={<Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ marginRight: '8px' }}>{lang.flag}</span>
                    {t(`languages.${lang.code}`)}
                  </Box>} 
                  id={`language-tab-${index}`}
                  aria-controls={`language-tabpanel-${index}`}
                />
              ))}
            </Tabs>
          </Box>
        )}
        
        {/* Mobile view: Tab Panels */}
        {isMobile && learningOptions.map((lang, index) => (
          <div
            key={lang.code}
            role="tabpanel"
            hidden={tabValue !== index}
            id={`language-tabpanel-${index}`}
            aria-labelledby={`language-tab-${index}`}
          >
            {tabValue === index && (
              <Box sx={{ p: 1 }}>
                <Card>
                  <CardActionArea onClick={() => handleToLanguageSelect(lang.code)}>
                    <CardContent>
                      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <Typography variant="h2" component="span" sx={{ mb: 1, fontSize: '2.5rem' }}>
                          {lang.flag}
                        </Typography>
                        <Typography variant="h6">
                          {t(`languages.${lang.code}`)}
                        </Typography>
                        <Box sx={{ mt: 2, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 1 }}>
                          {getLevelChip('beginner')}
                          {getLevelChip('intermediate')}
                          {getLevelChip('advanced')}
                        </Box>
                      </Box>
                    </CardContent>
                  </CardActionArea>
                </Card>
              </Box>
            )}
          </div>
        ))}
        
        {/* Desktop view: Grid */}
        {!isMobile && (
          <Grid container spacing={3}>
            {learningOptions.map((lang) => (
              <Grid item xs={12} sm={6} md={4} key={lang.code}>
                <Card 
                  elevation={2}
                  sx={{ 
                    height: '100%',
                    transition: 'all 0.2s',
                    '&:hover': { transform: 'translateY(-4px)', boxShadow: 4 }
                  }}
                >
                  <CardActionArea 
                    onClick={() => handleToLanguageSelect(lang.code)}
                    sx={{ height: '100%' }}
                  >
                    <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%' }}>
                      <Typography variant="h2" component="span" sx={{ mb: 2, fontSize: '3rem' }}>
                        {lang.flag}
                      </Typography>
                      <Typography variant="h6" gutterBottom>
                        {t(`languages.${lang.code}`)}
                      </Typography>
                      <Box sx={{ mt: 2, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 1 }}>
                        {getLevelChip('beginner')}
                        {getLevelChip('intermediate')}
                        {getLevelChip('advanced')}
                      </Box>
                    </CardContent>
                  </CardActionArea>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Paper>
    </Box>
  );
};

export default LanguagesPage;