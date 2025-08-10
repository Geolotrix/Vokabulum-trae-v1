import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Typography, 
  Paper, 
  Grid,
  Card,
  CardContent,
  CircularProgress,
  useTheme,
  useMediaQuery,
  Tabs,
  Tab,
  Divider,
  Chip,
  LinearProgress,
  Badge,
  Tooltip,
  IconButton,
  Skeleton
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../services/supabaseClient';
import { Statistics } from '../types/supabase';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip as ChartTooltip,
  Legend,
  Filler
} from 'chart.js';
import CalendarHeatmap from 'react-calendar-heatmap';
import 'react-calendar-heatmap/dist/styles.css';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import InfoIcon from '@mui/icons-material/Info';
import StarIcon from '@mui/icons-material/Star';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import StarHalfIcon from '@mui/icons-material/StarHalf';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  ChartTooltip,
  Legend,
  Filler
);

// Achievement interface
interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  progress: number;
  maxProgress: number;
  completed: boolean;
  dateCompleted?: string;
}

// Tab panel component
interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index, ...other }) => {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`stats-tabpanel-${index}`}
      aria-labelledby={`stats-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ pt: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
};

// Heatmap value interface
interface HeatmapValue {
  date: string;
  count: number;
}

const StatisticsPage: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  
  // Tab state
  const [tabValue, setTabValue] = useState(0);
  
  // Data states
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<Statistics[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [heatmapData, setHeatmapData] = useState<HeatmapValue[]>([]);
  
  // Summary stats
  const [totalWords, setTotalWords] = useState(0);
  const [totalLists, setTotalLists] = useState(0);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [accuracy, setAccuracy] = useState(0);
  const [dailyGoal, setDailyGoal] = useState(20);
  const [todayProgress, setTodayProgress] = useState(0);
  
  useEffect(() => {
    if (user) {
      fetchStatistics();
      fetchUserSummary();
      generateAchievements();
    }
  }, [user]);
  
  const fetchStatistics = async () => {
    setLoading(true);
    try {
      // Get the date 30 days ago
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const thirtyDaysAgoStr = thirtyDaysAgo.toISOString().split('T')[0];
      
      // Fetch statistics for the last 30 days
      const { data, error } = await supabase
        .from('statistics')
        .select('*')
        .eq('user_id', user?.id)
        .gte('date', thirtyDaysAgoStr)
        .order('date', { ascending: true });
      
      if (error) throw error;
      
      if (data) {
        setStats(data);
        
        // Process data for heatmap
        const heatmapValues: HeatmapValue[] = data.map(stat => ({
          date: stat.date,
          count: stat.words_practiced
        }));
        
        // Fill in missing dates with zero values
        const allDates: HeatmapValue[] = [];
        const today = new Date();
        for (let i = 0; i < 30; i++) {
          const date = new Date(today);
          date.setDate(date.getDate() - i);
          const dateStr = date.toISOString().split('T')[0];
          
          const existingEntry = heatmapValues.find(v => v.date === dateStr);
          if (existingEntry) {
            allDates.unshift(existingEntry);
          } else {
            allDates.unshift({ date: dateStr, count: 0 });
          }
        }
        
        setHeatmapData(allDates);
        
        // Calculate current streak
        let streak = 0;
        const sortedDates = [...data].sort((a, b) => 
          new Date(b.date).getTime() - new Date(a.date).getTime()
        );
        
        // Check if there's an entry for today
        const today = new Date().toISOString().split('T')[0];
        const hasTodayEntry = sortedDates.some(stat => stat.date === today);
        
        if (hasTodayEntry || sortedDates.length > 0) {
          streak = 1; // Start with 1 for today or the most recent day
          
          // If we have data, start checking for consecutive days
          if (sortedDates.length > 0) {
            let currentDate = hasTodayEntry ? today : sortedDates[0].date;
            let currentDateObj = new Date(currentDate);
            
            for (let i = hasTodayEntry ? 0 : 1; i < sortedDates.length; i++) {
              // Calculate the expected previous day
              const expectedPrevDate = new Date(currentDateObj);
              expectedPrevDate.setDate(expectedPrevDate.getDate() - 1);
              const expectedPrevDateStr = expectedPrevDate.toISOString().split('T')[0];
              
              // Check if we have an entry for the expected previous day
              if (sortedDates[i].date === expectedPrevDateStr) {
                streak++;
                currentDateObj = expectedPrevDate;
              } else {
                break; // Streak is broken
              }
            }
          }
        }
        
        setCurrentStreak(streak);
        
        // Calculate best streak (this would ideally come from the database)
        // For now, we'll just use the current streak
        setBestStreak(Math.max(streak, 10)); // Placeholder: assuming 10 is the best streak
        
        // Calculate accuracy
        const totalCorrect = data.reduce((sum, stat) => sum + stat.correct_answers, 0);
        const totalAnswers = data.reduce((sum, stat) => 
          sum + stat.correct_answers + stat.incorrect_answers, 0
        );
        
        setAccuracy(totalAnswers > 0 ? (totalCorrect / totalAnswers) * 100 : 0);
        
        // Get today's progress
        const todayStat = data.find(stat => stat.date === today);
        setTodayProgress(todayStat ? todayStat.words_practiced : 0);
      }
    } catch (error) {
      console.error('Error fetching statistics:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const fetchUserSummary = async () => {
    try {
      // Fetch total vocabulary items
      const { count: itemsCount, error: itemsError } = await supabase
        .from('vocabulary_items')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user?.id);
      
      if (itemsError) throw itemsError;
      
      // Fetch total vocabulary lists
      const { count: listsCount, error: listsError } = await supabase
        .from('vocabulary_lists')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user?.id);
      
      if (listsError) throw listsError;
      
      setTotalWords(itemsCount || 0);
      setTotalLists(listsCount || 0);
      
      // Fetch user profile to get daily goal
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('daily_goal')
        .eq('id', user?.id)
        .single();
      
      if (profileError && profileError.code !== 'PGRST116') throw profileError;
      
      if (profileData && profileData.daily_goal) {
        setDailyGoal(profileData.daily_goal);
      }
    } catch (error) {
      console.error('Error fetching user summary:', error);
    }
  };
  
  const generateAchievements = () => {
    // This would ideally come from the database
    // For now, we'll generate some placeholder achievements
    const placeholderAchievements: Achievement[] = [
      {
        id: 'first_list',
        title: t('achievements.firstList'),
        description: t('achievements.firstListDesc'),
        icon: <StarIcon color="primary" />,
        progress: totalLists > 0 ? 1 : 0,
        maxProgress: 1,
        completed: totalLists > 0,
        dateCompleted: totalLists > 0 ? new Date().toISOString().split('T')[0] : undefined
      },
      {
        id: 'five_lists',
        title: t('achievements.fiveLists'),
        description: t('achievements.fiveListsDesc'),
        icon: <StarIcon color="primary" />,
        progress: Math.min(totalLists, 5),
        maxProgress: 5,
        completed: totalLists >= 5,
        dateCompleted: totalLists >= 5 ? new Date().toISOString().split('T')[0] : undefined
      },
      {
        id: 'hundred_words',
        title: t('achievements.hundredWords'),
        description: t('achievements.hundredWordsDesc'),
        icon: <CheckCircleIcon color="success" />,
        progress: Math.min(totalWords, 100),
        maxProgress: 100,
        completed: totalWords >= 100,
        dateCompleted: totalWords >= 100 ? new Date().toISOString().split('T')[0] : undefined
      },
      {
        id: 'three_day_streak',
        title: t('achievements.threeDayStreak'),
        description: t('achievements.threeDayStreakDesc'),
        icon: <LocalFireDepartmentIcon sx={{ color: '#FF9800' }} />,
        progress: Math.min(currentStreak, 3),
        maxProgress: 3,
        completed: currentStreak >= 3,
        dateCompleted: currentStreak >= 3 ? new Date().toISOString().split('T')[0] : undefined
      },
      {
        id: 'seven_day_streak',
        title: t('achievements.sevenDayStreak'),
        description: t('achievements.sevenDayStreakDesc'),
        icon: <LocalFireDepartmentIcon sx={{ color: '#FF5722' }} />,
        progress: Math.min(currentStreak, 7),
        maxProgress: 7,
        completed: currentStreak >= 7,
        dateCompleted: currentStreak >= 7 ? new Date().toISOString().split('T')[0] : undefined
      },
      {
        id: 'perfect_score',
        title: t('achievements.perfectScore'),
        description: t('achievements.perfectScoreDesc'),
        icon: <EmojiEventsIcon sx={{ color: '#FFD700' }} />,
        progress: accuracy >= 100 ? 1 : 0,
        maxProgress: 1,
        completed: accuracy >= 100,
        dateCompleted: accuracy >= 100 ? new Date().toISOString().split('T')[0] : undefined
      },
      {
        id: 'daily_goal_streak',
        title: t('achievements.dailyGoalStreak'),
        description: t('achievements.dailyGoalStreakDesc'),
        icon: <TrendingUpIcon color="primary" />,
        progress: Math.min(5, 3), // Placeholder: assuming 3 days of meeting daily goal
        maxProgress: 5,
        completed: false,
      },
      {
        id: 'language_master',
        title: t('achievements.languageMaster'),
        description: t('achievements.languageMasterDesc'),
        icon: <StarIcon sx={{ color: '#FFD700' }} />,
        progress: 1, // Placeholder
        maxProgress: 3,
        completed: false,
      },
    ];
    
    setAchievements(placeholderAchievements);
  };
  
  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };
  
  const getChartOptions = (title: string) => {
    return {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top' as const,
          labels: {
            color: theme.palette.text.primary,
          },
        },
        title: {
          display: true,
          text: title,
          color: theme.palette.text.primary,
        },
        tooltip: {
          mode: 'index' as const,
          intersect: false,
        },
      },
      scales: {
        x: {
          grid: {
            color: theme.palette.divider,
          },
          ticks: {
            color: theme.palette.text.secondary,
          },
        },
        y: {
          grid: {
            color: theme.palette.divider,
          },
          ticks: {
            color: theme.palette.text.secondary,
          },
          beginAtZero: true,
        },
      },
    };
  };
  
  const getChartData = () => {
    // Prepare data for charts
    const labels = stats.map(stat => {
      const date = new Date(stat.date);
      return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    });
    
    const wordsData = stats.map(stat => stat.words_practiced);
    const correctData = stats.map(stat => stat.correct_answers);
    const incorrectData = stats.map(stat => stat.incorrect_answers);
    
    return {
      labels,
      wordsData,
      correctData,
      incorrectData,
    };
  };
  
  const renderProgressChart = () => {
    const { labels, wordsData } = getChartData();
    
    const data = {
      labels,
      datasets: [
        {
          label: t('statistics.wordsPracticed'),
          data: wordsData,
          borderColor: theme.palette.primary.main,
          backgroundColor: `${theme.palette.primary.main}33`, // Add transparency
          fill: true,
          tension: 0.4,
        },
      ],
    };
    
    return (
      <Box sx={{ height: 300, mb: 4 }}>
        <Line options={getChartOptions(t('statistics.dailyProgress'))} data={data} />
      </Box>
    );
  };
  
  const renderAccuracyChart = () => {
    const { labels, correctData, incorrectData } = getChartData();
    
    const data = {
      labels,
      datasets: [
        {
          label: t('statistics.correctAnswers'),
          data: correctData,
          backgroundColor: theme.palette.success.main,
        },
        {
          label: t('statistics.incorrectAnswers'),
          data: incorrectData,
          backgroundColor: theme.palette.error.main,
        },
      ],
    };
    
    return (
      <Box sx={{ height: 300, mb: 4 }}>
        <Bar options={getChartOptions(t('statistics.answersDistribution'))} data={data} />
      </Box>
    );
  };
  
  const renderMasteryChart = () => {
    // This would ideally come from actual mastery level data
    // For now, we'll use placeholder data
    const masteryLevels = [
      { level: 0, count: 15 },
      { level: 1, count: 25 },
      { level: 2, count: 40 },
      { level: 3, count: 30 },
      { level: 4, count: 20 },
      { level: 5, count: 10 },
    ];
    
    const data = {
      labels: masteryLevels.map(m => `${t('statistics.level')} ${m.level}`),
      datasets: [
        {
          data: masteryLevels.map(m => m.count),
          backgroundColor: [
            '#FF5252', // Level 0 - Not learned
            '#FF9800', // Level 1 - Just started
            '#FFEB3B', // Level 2 - Learning
            '#8BC34A', // Level 3 - Familiar
            '#4CAF50', // Level 4 - Well known
            '#2196F3', // Level 5 - Mastered
          ],
          borderWidth: 1,
        },
      ],
    };
    
    const options = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'right' as const,
          labels: {
            color: theme.palette.text.primary,
          },
        },
        title: {
          display: true,
          text: t('statistics.wordMasteryDistribution'),
          color: theme.palette.text.primary,
        },
      },
    };
    
    return (
      <Box sx={{ height: 300, mb: 4 }}>
        <Doughnut options={options} data={data} />
      </Box>
    );
  };
  
  const renderHeatmap = () => {
    const today = new Date();
    const startDate = new Date(today);
    startDate.setDate(startDate.getDate() - 29); // 30 days including today
    
    return (
      <Box sx={{ mb: 4 }}>
        <Typography variant="h6" gutterBottom>
          {t('statistics.activityHeatmap')}
        </Typography>
        <Box sx={{ 
          '.react-calendar-heatmap': {
            width: '100%',
          },
          '.react-calendar-heatmap-month-label': {
            fill: theme.palette.text.secondary,
          },
          '.react-calendar-heatmap-weekday-label': {
            fill: theme.palette.text.secondary,
          },
          '.react-calendar-heatmap .color-empty': {
            fill: theme.palette.action.disabledBackground,
          },
          '.react-calendar-heatmap .color-scale-1': {
            fill: theme.palette.primary.light,
          },
          '.react-calendar-heatmap .color-scale-2': {
            fill: theme.palette.primary.main,
          },
          '.react-calendar-heatmap .color-scale-3': {
            fill: theme.palette.primary.dark,
          },
          '.react-calendar-heatmap .color-scale-4': {
            fill: '#1a237e', // Darker shade
          },
        }}>
          <CalendarHeatmap
            startDate={startDate}
            endDate={today}
            values={heatmapData}
            classForValue={(value) => {
              if (!value || value.count === 0) {
                return 'color-empty';
              }
              if (value.count < 10) {
                return 'color-scale-1';
              }
              if (value.count < 20) {
                return 'color-scale-2';
              }
              if (value.count < 30) {
                return 'color-scale-3';
              }
              return 'color-scale-4';
            }}
            tooltipDataAttrs={(value: any) => {
              if (!value || !value.date) {
                return { 'data-tip': 'No activity' };
              }
              return {
                'data-tip': `${value.date}: ${value.count} ${t('statistics.wordsPracticed')}`,
              };
            }}
            showWeekdayLabels={true}
            monthLabels={[
              t('months.jan'),
              t('months.feb'),
              t('months.mar'),
              t('months.apr'),
              t('months.may'),
              t('months.jun'),
              t('months.jul'),
              t('months.aug'),
              t('months.sep'),
              t('months.oct'),
              t('months.nov'),
              t('months.dec'),
            ]}
            weekdayLabels={[t('weekdays.mon'), t('weekdays.wed'), t('weekdays.fri')]}
          />
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mx: 1 }}>
            <Box sx={{ width: 12, height: 12, bgcolor: theme.palette.action.disabledBackground, mr: 0.5 }} />
            <Typography variant="caption">{t('statistics.noActivity')}</Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', mx: 1 }}>
            <Box sx={{ width: 12, height: 12, bgcolor: theme.palette.primary.light, mr: 0.5 }} />
            <Typography variant="caption">{t('statistics.lowActivity')}</Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', mx: 1 }}>
            <Box sx={{ width: 12, height: 12, bgcolor: theme.palette.primary.main, mr: 0.5 }} />
            <Typography variant="caption">{t('statistics.mediumActivity')}</Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', mx: 1 }}>
            <Box sx={{ width: 12, height: 12, bgcolor: theme.palette.primary.dark, mr: 0.5 }} />
            <Typography variant="caption">{t('statistics.highActivity')}</Typography>
          </Box>
        </Box>
      </Box>
    );
  };
  
  const renderAchievements = () => {
    return (
      <Grid container spacing={2}>
        {achievements.map((achievement) => (
          <Grid item xs={12} sm={6} md={4} key={achievement.id}>
            <Card 
              elevation={2} 
              sx={{ 
                height: '100%',
                opacity: achievement.completed ? 1 : 0.7,
                position: 'relative',
                overflow: 'visible',
                ...(achievement.completed && {
                  border: `1px solid ${theme.palette.primary.main}`,
                }),
              }}
            >
              {achievement.completed && (
                <Box 
                  sx={{ 
                    position: 'absolute', 
                    top: -10, 
                    right: -10, 
                    bgcolor: 'primary.main',
                    color: 'primary.contrastText',
                    borderRadius: '50%',
                    width: 30,
                    height: 30,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1,
                  }}
                >
                  <CheckCircleIcon fontSize="small" />
                </Box>
              )}
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Box sx={{ mr: 2 }}>
                    {achievement.icon}
                  </Box>
                  <Typography variant="h6" component="div">
                    {achievement.title}
                  </Typography>
                </Box>
                
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  {achievement.description}
                </Typography>
                
                <Box sx={{ mb: 1 }}>
                  <LinearProgress 
                    variant="determinate" 
                    value={(achievement.progress / achievement.maxProgress) * 100} 
                    color={achievement.completed ? "success" : "primary"}
                    sx={{ height: 8, borderRadius: 4 }}
                  />
                </Box>
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="caption" color="text.secondary">
                    {achievement.progress} / {achievement.maxProgress}
                  </Typography>
                  
                  {achievement.completed && achievement.dateCompleted && (
                    <Chip 
                      label={`${t('achievements.completed')}: ${new Date(achievement.dateCompleted).toLocaleDateString()}`} 
                      size="small" 
                      color="primary" 
                      variant="outlined" 
                    />
                  )}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    );
  };
  
  const renderSummaryCards = () => {
    return (
      <Grid container spacing={2} sx={{ mb: 4 }}>
        <Grid item xs={6} sm={3}>
          <Card elevation={2}>
            <CardContent>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                {t('statistics.totalWords')}
              </Typography>
              <Typography variant="h4">
                {loading ? <Skeleton width={60} /> : totalWords}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={6} sm={3}>
          <Card elevation={2}>
            <CardContent>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                {t('statistics.totalLists')}
              </Typography>
              <Typography variant="h4">
                {loading ? <Skeleton width={60} /> : totalLists}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={6} sm={3}>
          <Card elevation={2}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  {t('statistics.currentStreak')}
                </Typography>
                <Tooltip title={t('statistics.streakInfo')}>
                  <IconButton size="small">
                    <InfoIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <LocalFireDepartmentIcon color="error" sx={{ mr: 1 }} />
                <Typography variant="h4">
                  {loading ? <Skeleton width={60} /> : currentStreak}
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                  / {bestStreak} {t('statistics.days')}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={6} sm={3}>
          <Card elevation={2}>
            <CardContent>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                {t('statistics.accuracy')}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Typography variant="h4">
                  {loading ? <Skeleton width={60} /> : Math.round(accuracy)}%
                </Typography>
                <Box sx={{ ml: 1 }}>
                  {accuracy >= 90 ? (
                    <StarIcon color="primary" />
                  ) : accuracy >= 70 ? (
                    <StarHalfIcon color="primary" />
                  ) : (
                    <StarBorderIcon color="primary" />
                  )}
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  };
  
  const renderDailyGoalProgress = () => {
    const progress = (todayProgress / dailyGoal) * 100;
    
    return (
      <Card elevation={2} sx={{ mb: 4 }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Typography variant="h6">
              {t('statistics.dailyGoal')}
            </Typography>
            <Badge 
              badgeContent={todayProgress >= dailyGoal ? '✓' : undefined} 
              color="success"
              overlap="circular"
            >
              <Chip 
                label={`${todayProgress} / ${dailyGoal}`} 
                color={todayProgress >= dailyGoal ? "success" : "primary"} 
              />
            </Badge>
          </Box>
          
          <LinearProgress 
            variant="determinate" 
            value={Math.min(progress, 100)} 
            color={todayProgress >= dailyGoal ? "success" : "primary"}
            sx={{ height: 10, borderRadius: 5, mb: 1 }}
          />
          
          <Typography variant="body2" color="text.secondary">
            {todayProgress >= dailyGoal 
              ? t('statistics.dailyGoalReached') 
              : t('statistics.wordsToGoal', { count: dailyGoal - todayProgress })}
          </Typography>
        </CardContent>
      </Card>
    );
  };
  
  if (loading && stats.length === 0) {
    return (
      <Box sx={{ p: isMobile ? 2 : 3, textAlign: 'center' }}>
        <CircularProgress />
        <Typography variant="body1" sx={{ mt: 2 }}>
          {t('Loading statistics...')}
        </Typography>
      </Box>
    );
  }
  
  return (
    <Box sx={{ p: isMobile ? 2 : 3, maxWidth: '1200px', margin: '0 auto' }}>
      <Typography variant="h4" component="h1" gutterBottom>
        {t('statistics.title')}
      </Typography>
      
      {renderSummaryCards()}
      
      {renderDailyGoalProgress()}
      
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
        <Tabs 
          value={tabValue} 
          onChange={handleTabChange} 
          aria-label="statistics tabs"
          variant={isMobile ? "scrollable" : "standard"}
          scrollButtons={isMobile ? "auto" : undefined}
          centered={!isMobile}
        >
          <Tab label={t('statistics.progress')} id="stats-tab-0" aria-controls="stats-tabpanel-0" />
          <Tab label={t('statistics.achievements')} id="stats-tab-1" aria-controls="stats-tabpanel-1" />
        </Tabs>
      </Box>
      
      <TabPanel value={tabValue} index={0}>
        {renderHeatmap()}
        
        {stats.length > 0 ? (
          <>
            {renderProgressChart()}
            {renderAccuracyChart()}
            {renderMasteryChart()}
          </>
        ) : (
          <Paper elevation={2} sx={{ p: 3, textAlign: 'center', borderRadius: 2 }}>
            <Typography variant="h6" color="text.secondary">
              {t('statistics.noDataYet')}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              {t('statistics.startPracticing')}
            </Typography>
          </Paper>
        )}
      </TabPanel>
      
      <TabPanel value={tabValue} index={1}>
        {renderAchievements()}
      </TabPanel>
    </Box>
  );
};

export default StatisticsPage;