import React, { useEffect, useState } from 'react';
import { Box, Typography, Paper, Button, Grid, CircularProgress, Divider, useTheme, useMediaQuery } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../services/supabaseClient';
import { VocabularyList } from '../types/supabase';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import LightbulbIcon from '@mui/icons-material/Lightbulb';

const HomePage: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    wordsLearned: 0,
    streak: 0,
    dailyGoalProgress: 0,
    dailyGoalTarget: 20
  });
  const [recentLists, setRecentLists] = useState<VocabularyList[]>([]);
  const [suggestedLists, setSuggestedLists] = useState<VocabularyList[]>([]);

  useEffect(() => {
    const fetchHomeData = async () => {
      setLoading(true);
      try {
        if (user) {
          // Fetch user stats
          const { data: statsData, error: statsError } = await supabase
            .from('statistics')
            .select('*')
            .eq('user_id', user.id)
            .single();
          
          if (statsError && statsError.code !== 'PGRST116') {
            console.error('Error fetching stats:', statsError);
          } else if (statsData) {
            setStats({
              wordsLearned: statsData.words_learned || 0,
              streak: statsData.streak || 0,
              dailyGoalProgress: statsData.daily_progress || 0,
              dailyGoalTarget: statsData.daily_goal || 20
            });
          }
          
          // Fetch recent lists
          const { data: recentData, error: recentError } = await supabase
            .from('vocabulary_lists')
            .select('*')
            .eq('user_id', user.id)
            .order('last_accessed', { ascending: false })
            .limit(3);
          
          if (recentError) {
            console.error('Error fetching recent lists:', recentError);
          } else if (recentData) {
            setRecentLists(recentData);
          }
        }
        
        // Fetch suggested lists (public or system lists)
        const { data: suggestedData, error: suggestedError } = await supabase
          .from('vocabulary_lists')
          .select('*')
          .eq('is_public', true)
          .limit(3);
        
        if (suggestedError) {
          console.error('Error fetching suggested lists:', suggestedError);
        } else if (suggestedData) {
          setSuggestedLists(suggestedData);
        }
      } catch (error) {
        console.error('Error in fetchHomeData:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchHomeData();
  }, [user]);

  const getDailyTip = () => {
    const tips = [
      t('home.dailyTip') + ': ' + t('Try reviewing words right before bed to improve retention.'),
      t('home.dailyTip') + ': ' + t('Practice in short, frequent sessions rather than long cramming sessions.'),
      t('home.dailyTip') + ': ' + t('Associate new words with images or stories to remember them better.'),
      t('home.dailyTip') + ': ' + t('Use new vocabulary in sentences to reinforce your learning.'),
      t('home.dailyTip') + ': ' + t('Review difficult words more frequently than ones you know well.')
    ];
    
    // Get a random tip based on the day
    const today = new Date();
    const dayOfYear = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 86400000);
    return tips[dayOfYear % tips.length];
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
      {/* Welcome Section */}
      <Paper elevation={2} sx={{ p: 3, mb: 3, borderRadius: 2 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          {user ? t('home.welcomeBack', { name: user.user_metadata?.name || user.email?.split('@')[0] || '' }) : t('home.welcome')}
        </Typography>
        
        {user ? (
          <Grid container spacing={3} sx={{ mt: 2 }}>
            {/* Daily Goal */}
            <Grid item xs={12} sm={4}>
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <Box sx={{ position: 'relative', display: 'inline-flex' }}>
                  <CircularProgress 
                    variant="determinate" 
                    value={Math.min((stats.dailyGoalProgress / stats.dailyGoalTarget) * 100, 100)} 
                    size={80} 
                    thickness={4} 
                    color="primary" 
                  />
                  <Box
                    sx={{
                      top: 0,
                      left: 0,
                      bottom: 0,
                      right: 0,
                      position: 'absolute',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <TrendingUpIcon color="primary" />
                  </Box>
                </Box>
                <Typography variant="body1" sx={{ mt: 1, fontWeight: 'medium' }}>
                  {t('home.todayGoal')}
                </Typography>
                <Typography variant="body2">
                  {stats.dailyGoalProgress}/{stats.dailyGoalTarget}
                </Typography>
              </Box>
            </Grid>
            
            {/* Streak */}
            <Grid item xs={12} sm={4}>
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <Box sx={{ position: 'relative', display: 'inline-flex', width: 80, height: 80, justifyContent: 'center', alignItems: 'center' }}>
                  <LocalFireDepartmentIcon sx={{ fontSize: 40, color: theme.palette.warning.main }} />
                </Box>
                <Typography variant="body1" sx={{ mt: 1, fontWeight: 'medium' }}>
                  {t('home.streak')}
                </Typography>
                <Typography variant="body2">
                  {t('home.streakDays', { count: stats.streak })}
                </Typography>
              </Box>
            </Grid>
            
            {/* Words Learned */}
            <Grid item xs={12} sm={4}>
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <Box sx={{ position: 'relative', display: 'inline-flex', width: 80, height: 80, justifyContent: 'center', alignItems: 'center' }}>
                  <MenuBookIcon sx={{ fontSize: 40, color: theme.palette.success.main }} />
                </Box>
                <Typography variant="body1" sx={{ mt: 1, fontWeight: 'medium' }}>
                  {t('home.wordsLearned')}
                </Typography>
                <Typography variant="body2">
                  {stats.wordsLearned}
                </Typography>
              </Box>
            </Grid>
          </Grid>
        ) : (
          <Button 
            variant="contained" 
            color="primary" 
            size="large" 
            onClick={() => navigate('/login')} 
            sx={{ mt: 2 }}
          >
            {t('home.startLearning')}
          </Button>
        )}
      </Paper>
      
      {/* Recent Lists Section */}
      {user && recentLists.length > 0 && (
        <Paper elevation={2} sx={{ p: 3, mb: 3, borderRadius: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6">{t('home.recentLists')}</Typography>
            <Button color="primary" onClick={() => navigate('/lists')}>
              {t('home.viewAll')}
            </Button>
          </Box>
          <Divider sx={{ mb: 2 }} />
          
          <Grid container spacing={2}>
            {recentLists.map((list) => (
              <Grid item xs={12} sm={6} md={4} key={list.id}>
                <Paper 
                  elevation={1} 
                  sx={{ 
                    p: 2, 
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    '&:hover': { transform: 'translateY(-4px)', boxShadow: 4 }
                  }}
                  onClick={() => navigate(`/lists/${list.id}`)}
                >
                  <Typography variant="subtitle1" noWrap>{list.name}</Typography>
                  <Typography variant="body2" color="text.secondary" noWrap>
                    {list.description || t('lists.noDescription')}
                  </Typography>
                  <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                    {t('lists.itemCount', { count: list.item_count || 0 })}
                  </Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>
          
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
            <Button 
              variant="contained" 
              color="primary" 
              onClick={() => navigate('/practice')}
              sx={{ mt: 1 }}
            >
              {t('home.continueStudying')}
            </Button>
          </Box>
        </Paper>
      )}
      
      {/* Suggested Lists Section */}
      <Paper elevation={2} sx={{ p: 3, mb: 3, borderRadius: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">{t('home.suggestedLists')}</Typography>
          <Button color="primary" onClick={() => navigate('/lists')}>
            {t('home.viewAll')}
          </Button>
        </Box>
        <Divider sx={{ mb: 2 }} />
        
        <Grid container spacing={2}>
          {suggestedLists.map((list) => (
            <Grid item xs={12} sm={6} md={4} key={list.id}>
              <Paper 
                elevation={1} 
                sx={{ 
                  p: 2, 
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  '&:hover': { transform: 'translateY(-4px)', boxShadow: 4 }
                }}
                onClick={() => navigate(`/lists/${list.id}`)}
              >
                <Typography variant="subtitle1" noWrap>{list.name}</Typography>
                <Typography variant="body2" color="text.secondary" noWrap>
                  {list.description || t('lists.noDescription')}
                </Typography>
                <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                  {t('lists.itemCount', { count: list.item_count || 0 })}
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Paper>
      
      {/* Daily Tip Section */}
      <Paper elevation={2} sx={{ p: 3, borderRadius: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
          <LightbulbIcon sx={{ mr: 1, color: theme.palette.warning.main }} />
          <Typography variant="h6">{t('home.dailyTip')}</Typography>
        </Box>
        <Typography variant="body1">{getDailyTip()}</Typography>
      </Paper>
    </Box>
  );
};

export default HomePage;