import React, { useState, useEffect, useCallback } from 'react';
import { 
  Box, 
  Typography, 
  Paper, 
  Button, 
  IconButton,
  CircularProgress,
  useTheme,
  useMediaQuery,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  FormControlLabel,
  RadioGroup,
  Radio,
  Switch,
  Slider,
  Chip,
  Card,
  CardContent,
  CardActions,
  LinearProgress,
  Divider,
  Tabs,
  Tab,
  Tooltip,
  Snackbar,
  Alert,
  Grid,
  Checkbox,
  Select,
  MenuItem,
  InputLabel
} from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../services/supabaseClient';
import { VocabularyList, VocabularyItem, LearningProgress } from '../types/supabase';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import VolumeUpIcon from '@mui/icons-material/VolumeUp';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import ShuffleIcon from '@mui/icons-material/Shuffle';
import SettingsIcon from '@mui/icons-material/Settings';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import SkipNextIcon from '@mui/icons-material/SkipNext';
import ReplayIcon from '@mui/icons-material/Replay';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';

// Practice modes
enum PracticeMode {
  FLASHCARD = 'flashcard',
  MULTIPLE_CHOICE = 'multiple_choice',
  DIRECT_INPUT = 'direct_input',
  WRITING = 'writing',
  MIXED = 'mixed'
}

// Difficulty levels
enum DifficultyLevel {
  NEW = 'new',
  MIXED = 'mixed',
  DIFFICULT = 'difficult'
}

// Learning direction
enum LearningDirection {
  NORMAL = 'normal', // from_language -> to_language
  REVERSED = 'reversed' // to_language -> from_language
}

interface PracticeSettings {
  mode: PracticeMode;
  difficulty: DifficultyLevel;
  direction: LearningDirection;
  showPronunciation: boolean;
  limitWords: number | null; // null means all words
  onlyFavorites: boolean;
}

interface PracticeStats {
  correct: number;
  incorrect: number;
  skipped: number;
  totalItems: number;
  currentIndex: number;
  startTime: Date;
  endTime: Date | null;
}

interface SettingsDialogProps {
  open: boolean;
  onClose: () => void;
  settings: PracticeSettings;
  onSave: (settings: PracticeSettings) => void;
  totalWords: number;
  favoriteWordsCount: number;
}

const SettingsDialog: React.FC<SettingsDialogProps> = ({ 
  open, 
  onClose, 
  settings, 
  onSave,
  totalWords,
  favoriteWordsCount
 }) => {
  const { t } = useTranslation();
  const [localSettings, setLocalSettings] = useState<PracticeSettings>({ ...settings });
  
  useEffect(() => {
    setLocalSettings({ ...settings });
  }, [settings, open]);
  
  const handleSave = () => {
    onSave(localSettings);
    onClose();
  };
  
  const handleModeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setLocalSettings({
      ...localSettings,
      mode: event.target.value as PracticeMode
    });
  };
  
  const handleDifficultyChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setLocalSettings({
      ...localSettings,
      difficulty: event.target.value as DifficultyLevel
    });
  };
  
  const handleDirectionChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setLocalSettings({
      ...localSettings,
      direction: event.target.value as LearningDirection
    });
  };
  
  const handlePronunciationChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setLocalSettings({
      ...localSettings,
      showPronunciation: event.target.checked
    });
  };
  
  const handleFavoritesChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setLocalSettings({
      ...localSettings,
      onlyFavorites: event.target.checked
    });
  };
  
  const handleLimitChange = (_event: Event, value: number | number[]) => {
    const numValue = Array.isArray(value) ? value[0] : value;
    setLocalSettings({
      ...localSettings,
      limitWords: numValue === totalWords ? null : numValue
    });
  };
  
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{t('practice.settings')}</DialogTitle>
      <DialogContent>
        <Box sx={{ mt: 1 }}>
          <Typography variant="subtitle1" gutterBottom>
            {t('practice.mode')}
          </Typography>
          <FormControl component="fieldset">
            <RadioGroup
              aria-label="practice-mode"
              name="practice-mode"
              value={localSettings.mode}
              onChange={handleModeChange}
            >
              <FormControlLabel 
                value={PracticeMode.FLASHCARD} 
                control={<Radio />} 
                label={t('practice.flashcardMode')} 
              />
              <FormControlLabel 
                value={PracticeMode.MULTIPLE_CHOICE} 
                control={<Radio />} 
                label={t('practice.multipleChoiceMode')} 
              />
              <FormControlLabel 
                value={PracticeMode.DIRECT_INPUT} 
                control={<Radio />} 
                label={t('practice.directInputMode')} 
              />
              <FormControlLabel 
                value={PracticeMode.WRITING} 
                control={<Radio />} 
                label={t('practice.writingMode')} 
              />
              <FormControlLabel 
                value={PracticeMode.MIXED} 
                control={<Radio />} 
                label={t('practice.mixedMode')} 
              />
            </RadioGroup>
          </FormControl>
          
          <Typography variant="subtitle1" gutterBottom sx={{ mt: 2 }}>
            {t('practice.difficulty')}
          </Typography>
          <FormControl component="fieldset">
            <RadioGroup
              aria-label="difficulty-level"
              name="difficulty-level"
              value={localSettings.difficulty}
              onChange={handleDifficultyChange}
            >
              <FormControlLabel 
                value={DifficultyLevel.NEW} 
                control={<Radio />} 
                label={t('practice.newWords')} 
              />
              <FormControlLabel 
                value={DifficultyLevel.MIXED} 
                control={<Radio />} 
                label={t('practice.mixedWords')} 
              />
              <FormControlLabel 
                value={DifficultyLevel.DIFFICULT} 
                control={<Radio />} 
                label={t('practice.difficultWords')} 
              />
            </RadioGroup>
          </FormControl>
          
          <Typography variant="subtitle1" gutterBottom sx={{ mt: 2 }}>
            {t('practice.direction')}
          </Typography>
          <FormControl component="fieldset">
            <RadioGroup
              aria-label="learning-direction"
              name="learning-direction"
              value={localSettings.direction}
              onChange={handleDirectionChange}
            >
              <FormControlLabel 
                value={LearningDirection.NORMAL} 
                control={<Radio />} 
                label={t('practice.normalDirection')} 
              />
              <FormControlLabel 
                value={LearningDirection.REVERSED} 
                control={<Radio />} 
                label={t('practice.reversedDirection')} 
              />
            </RadioGroup>
          </FormControl>
          
          <Typography variant="subtitle1" gutterBottom sx={{ mt: 2 }}>
            {t('practice.wordLimit')}
          </Typography>
          <Box sx={{ px: 2 }}>
            <Slider
              value={localSettings.limitWords || totalWords}
              onChange={handleLimitChange}
              aria-labelledby="word-limit-slider"
              valueLabelDisplay="auto"
              step={5}
              marks
              min={5}
              max={totalWords}
              disabled={totalWords < 5}
            />
            <Typography variant="caption" color="text.secondary">
              {localSettings.limitWords 
                ? t('practice.limitWordsValue', { count: localSettings.limitWords }) 
                : t('practice.allWords')}
            </Typography>
          </Box>
          
          <Box sx={{ mt: 2 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={localSettings.showPronunciation}
                  onChange={handlePronunciationChange}
                  name="show-pronunciation"
                  color="primary"
                />
              }
              label={t('practice.showPronunciation')}
            />
          </Box>
          
          <Box sx={{ mt: 1 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={localSettings.onlyFavorites}
                  onChange={handleFavoritesChange}
                  name="only-favorites"
                  color="primary"
                  disabled={favoriteWordsCount === 0}
                />
              }
              label={t('practice.onlyFavorites')}
            />
            {favoriteWordsCount === 0 && (
              <Typography variant="caption" color="text.secondary" display="block">
                {t('practice.noFavorites')}
              </Typography>
            )}
          </Box>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{t('app.cancel')}</Button>
        <Button onClick={handleSave} variant="contained">
          {t('app.save')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

interface ResultsDialogProps {
  open: boolean;
  onClose: () => void;
  stats: PracticeStats;
  onRestart: () => void;
  listName: string;
}

const ResultsDialog: React.FC<ResultsDialogProps> = ({ 
  open, 
  onClose, 
  stats, 
  onRestart,
  listName
 }) => {
  const { t } = useTranslation();
  const theme = useTheme();
  
  const calculateScore = () => {
    const total = stats.correct + stats.incorrect;
    return total > 0 ? Math.round((stats.correct / total) * 100) : 0;
  };
  
  const calculateDuration = () => {
    if (!stats.endTime) return 0;
    return Math.round((stats.endTime.getTime() - stats.startTime.getTime()) / 1000);
  };
  
  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };
  
  const score = calculateScore();
  const duration = calculateDuration();
  
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{t('practice.results')}</DialogTitle>
      <DialogContent>
        <Box sx={{ textAlign: 'center', py: 2 }}>
          <Typography variant="h4" gutterBottom>
            {listName}
          </Typography>
          
          <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
            <EmojiEventsIcon 
              sx={{ 
                fontSize: 80, 
                color: score >= 90 ? 'gold' : score >= 70 ? 'silver' : 'bronze' 
              }} 
            />
          </Box>
          
          <Typography variant="h3" gutterBottom color="primary">
            {score}%
          </Typography>
          
          <Typography variant="subtitle1" color="text.secondary" gutterBottom>
            {t('practice.completedIn')}: {formatDuration(duration)}
          </Typography>
          
          <Box sx={{ display: 'flex', justifyContent: 'space-around', mt: 4 }}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h5" color="success.main">
                {stats.correct}
              </Typography>
              <Typography variant="body2">{t('practice.correct')}</Typography>
            </Box>
            
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h5" color="error.main">
                {stats.incorrect}
              </Typography>
              <Typography variant="body2">{t('practice.incorrect')}</Typography>
            </Box>
            
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h5" color="text.secondary">
                {stats.skipped}
              </Typography>
              <Typography variant="body2">{t('practice.skipped')}</Typography>
            </Box>
          </Box>
          
          <Box sx={{ mt: 4, p: 2, bgcolor: theme.palette.background.default, borderRadius: 1 }}>
            <Typography variant="body2" color="text.secondary">
              {score >= 90
                ? t('practice.excellentPerformance')
                : score >= 70
                ? t('practice.goodPerformance')
                : t('practice.keepPracticing')}
            </Typography>
          </Box>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{t('practice.backToList')}</Button>
        <Button onClick={onRestart} variant="contained" startIcon={<ReplayIcon />}>
          {t('practice.practiceAgain')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const PracticePage: React.FC = () => {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  
  // List and items state
  const [list, setList] = useState<VocabularyList | null>(null);
  const [allItems, setAllItems] = useState<VocabularyItem[]>([]);
  const [practiceItems, setPracticeItems] = useState<VocabularyItem[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Practice state
  const [currentItemIndex, setCurrentItemIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [userAnswer, setUserAnswer] = useState('');
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [multipleChoiceOptions, setMultipleChoiceOptions] = useState<string[]>([]);
  const [currentMode, setCurrentMode] = useState<PracticeMode | null>(null);
  
  // Settings state
  const [settings, setSettings] = useState<PracticeSettings>({
    mode: PracticeMode.FLASHCARD,
    difficulty: DifficultyLevel.MIXED,
    direction: LearningDirection.NORMAL,
    showPronunciation: false,
    limitWords: null,
    onlyFavorites: false
  });
  const [settingsDialogOpen, setSettingsDialogOpen] = useState(false);
  
  // Stats state
  const [stats, setStats] = useState<PracticeStats>({
    correct: 0,
    incorrect: 0,
    skipped: 0,
    totalItems: 0,
    currentIndex: 0,
    startTime: new Date(),
    endTime: null
  });
  const [resultsDialogOpen, setResultsDialogOpen] = useState(false);
  
  // Snackbar state
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({ 
    open: false, 
    message: '', 
    severity: 'success' 
  });
  
  // Load list and items
  useEffect(() => {
    if (id) {
      fetchListAndItems();
    }
  }, [id]);
  
  // Initialize practice when items are loaded
  useEffect(() => {
    if (allItems.length > 0 && !loading) {
      initializePractice();
    }
  }, [allItems, loading]);
  
  // Update current mode when settings change or at start of new item
  useEffect(() => {
    if (settings.mode === PracticeMode.MIXED && practiceItems.length > 0) {
      // For mixed mode, randomly select a mode for each item
      const modes = [
        PracticeMode.FLASHCARD,
        PracticeMode.MULTIPLE_CHOICE,
        PracticeMode.DIRECT_INPUT,
        PracticeMode.WRITING
      ];
      setCurrentMode(modes[Math.floor(Math.random() * modes.length)]);
    } else {
      setCurrentMode(settings.mode);
    }
  }, [settings.mode, currentItemIndex, practiceItems.length]);
  
  // Generate multiple choice options when needed
  useEffect(() => {
    if (
      (currentMode === PracticeMode.MULTIPLE_CHOICE) && 
      practiceItems.length > 0 && 
      currentItemIndex < practiceItems.length
    ) {
      generateMultipleChoiceOptions();
    }
  }, [currentMode, currentItemIndex, practiceItems]);
  
  const fetchListAndItems = async () => {
    setLoading(true);
    try {
      // Fetch list details
      const { data: listData, error: listError } = await supabase
        .from('vocabulary_lists')
        .select('*')
        .eq('id', id)
        .single();
      
      if (listError) throw listError;
      
      if (listData) {
        setList(listData);
        
        // Fetch vocabulary items
        const { data: itemsData, error: itemsError } = await supabase
          .from('vocabulary_items')
          .select('*')
          .eq('list_id', id);
        
        if (itemsError) throw itemsError;
        
        if (itemsData) {
          setAllItems(itemsData);
        }
      }
    } catch (error) {
      console.error('Error fetching list details:', error);
      showSnackbar(t('Error loading list details'), 'error');
    } finally {
      setLoading(false);
    }
  };
  
  const initializePractice = () => {
    // Filter and prepare items based on settings
    let items = [...allItems];
    
    // Filter by favorites if needed
    if (settings.onlyFavorites) {
      items = items.filter(item => item.is_favorite);
    }
    
    // Filter by difficulty
    if (settings.difficulty === DifficultyLevel.NEW) {
      items = items.filter(item => item.mastery_level === 0 || item.mastery_level === null);
    } else if (settings.difficulty === DifficultyLevel.DIFFICULT) {
      items = items.filter(item => item.mastery_level !== null && item.mastery_level < 3);
    }
    
    // Shuffle items
    items = shuffleArray(items);
    
    // Limit number of items if needed
    if (settings.limitWords && settings.limitWords < items.length) {
      items = items.slice(0, settings.limitWords);
    }
    
    // Reset practice state
    setPracticeItems(items);
    setCurrentItemIndex(0);
    setShowAnswer(false);
    setUserAnswer('');
    setIsCorrect(null);
    
    // Reset stats
    setStats({
      correct: 0,
      incorrect: 0,
      skipped: 0,
      totalItems: items.length,
      currentIndex: 0,
      startTime: new Date(),
      endTime: null
    });
  };
  
  const shuffleArray = <T,>(array: T[]): T[] => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
  };
  
  const generateMultipleChoiceOptions = () => {
    if (practiceItems.length < 4) {
      // Not enough items for good multiple choice
      setMultipleChoiceOptions([getCurrentItemAnswer()]);
      return;
    }
    
    const correctAnswer = getCurrentItemAnswer();
    const options = [correctAnswer];
    
    // Get other items to use as distractors
    const otherItems = [...allItems].filter(item => {
      const itemAnswer = settings.direction === LearningDirection.NORMAL 
        ? item.definition 
        : item.term;
      return itemAnswer !== correctAnswer;
    });
    
    // Shuffle and take 3 distractors
    const shuffledItems = shuffleArray(otherItems);
    for (let i = 0; i < Math.min(3, shuffledItems.length); i++) {
      const distractor = settings.direction === LearningDirection.NORMAL 
        ? shuffledItems[i].definition 
        : shuffledItems[i].term;
      if (!options.includes(distractor)) {
        options.push(distractor);
      }
    }
    
    // Shuffle options
    setMultipleChoiceOptions(shuffleArray(options));
  };
  
  const getCurrentItem = (): VocabularyItem | null => {
    if (practiceItems.length === 0 || currentItemIndex >= practiceItems.length) {
      return null;
    }
    return practiceItems[currentItemIndex];
  };
  
  const getCurrentItemPrompt = (): string => {
    const item = getCurrentItem();
    if (!item) return '';
    
    return settings.direction === LearningDirection.NORMAL 
      ? item.term 
      : item.definition;
  };
  
  const getCurrentItemAnswer = (): string => {
    const item = getCurrentItem();
    if (!item) return '';
    
    return settings.direction === LearningDirection.NORMAL 
      ? item.definition 
      : item.term;
  };
  
  const getCurrentItemLanguage = (isPrompt: boolean): string => {
    if (!list) return '';
    
    if (isPrompt) {
      return settings.direction === LearningDirection.NORMAL 
        ? list.from_language 
        : list.to_language;
    } else {
      return settings.direction === LearningDirection.NORMAL 
        ? list.to_language 
        : list.from_language;
    }
  };
  
  const handleShowAnswer = () => {
    setShowAnswer(true);
  };
  
  const handleNextItem = () => {
    // Update stats if needed
    if (!showAnswer) {
      // If skipping without showing answer
      setStats(prev => ({
        ...prev,
        skipped: prev.skipped + 1,
        currentIndex: prev.currentIndex + 1
      }));
    }
    
    // Move to next item
    if (currentItemIndex < practiceItems.length - 1) {
      setCurrentItemIndex(prev => prev + 1);
      setShowAnswer(false);
      setUserAnswer('');
      setIsCorrect(null);
    } else {
      // End of practice
      finishPractice();
    }
  };
  
  const handleCheckAnswer = () => {
    const currentAnswer = getCurrentItemAnswer();
    const isAnswerCorrect = checkAnswerCorrectness(userAnswer, currentAnswer);
    
    setIsCorrect(isAnswerCorrect);
    setShowAnswer(true);
    
    // Update stats
    setStats(prev => ({
      ...prev,
      correct: isAnswerCorrect ? prev.correct + 1 : prev.correct,
      incorrect: isAnswerCorrect ? prev.incorrect : prev.incorrect + 1,
      currentIndex: prev.currentIndex + 1
    }));
    
    // Update learning progress in database
    updateLearningProgress(isAnswerCorrect);
  };
  
  const checkAnswerCorrectness = (userInput: string, correctAnswer: string): boolean => {
    if (!userInput) return false;
    
    // For writing mode, be more lenient
    if (currentMode === PracticeMode.WRITING) {
      // Remove punctuation, extra spaces, and make case insensitive
      const normalizeText = (text: string) => {
        return text
          .toLowerCase()
          .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, '')
          .replace(/\s+/g, ' ')
          .trim();
      };
      
      const normalizedUser = normalizeText(userInput);
      const normalizedCorrect = normalizeText(correctAnswer);
      
      // Check if the normalized strings are similar enough
      return normalizedUser === normalizedCorrect;
    }
    
    // For direct input, exact match but case insensitive
    return userInput.toLowerCase().trim() === correctAnswer.toLowerCase().trim();
  };
  
  const handleMultipleChoiceSelect = (option: string) => {
    setUserAnswer(option);
    const isAnswerCorrect = option === getCurrentItemAnswer();
    
    setIsCorrect(isAnswerCorrect);
    setShowAnswer(true);
    
    // Update stats
    setStats(prev => ({
      ...prev,
      correct: isAnswerCorrect ? prev.correct + 1 : prev.correct,
      incorrect: isAnswerCorrect ? prev.incorrect : prev.incorrect + 1,
      currentIndex: prev.currentIndex + 1
    }));
    
    // Update learning progress in database
    updateLearningProgress(isAnswerCorrect);
  };
  
  const updateLearningProgress = async (isCorrect: boolean) => {
    if (!user || !getCurrentItem()) return;
    
    const currentItem = getCurrentItem();
    if (!currentItem) return;
    
    try {
      // First check if a progress record exists
      const { data: existingProgress, error: fetchError } = await supabase
        .from('learning_progress')
        .select('*')
        .eq('user_id', user.id)
        .eq('vocabulary_item_id', currentItem.id)
        .single();
      
      if (fetchError && fetchError.code !== 'PGRST116') { // PGRST116 is "not found"
        throw fetchError;
      }
      
      const now = new Date().toISOString();
      let newMasteryLevel = currentItem.mastery_level || 0;
      
      if (isCorrect) {
        // Increase mastery level (max 5)
        newMasteryLevel = Math.min((newMasteryLevel || 0) + 1, 5);
      } else {
        // Decrease mastery level (min 0)
        newMasteryLevel = Math.max((newMasteryLevel || 0) - 1, 0);
      }
      
      // Update the item's mastery level
      await supabase
        .from('vocabulary_items')
        .update({ 
          mastery_level: newMasteryLevel,
          last_practiced: now
        })
        .eq('id', currentItem.id);
      
      // Update or create learning progress
      if (existingProgress) {
        await supabase
          .from('learning_progress')
          .update({
            last_practiced: now,
            correct_count: isCorrect ? existingProgress.correct_count + 1 : existingProgress.correct_count,
            incorrect_count: isCorrect ? existingProgress.incorrect_count : existingProgress.incorrect_count + 1,
            mastery_level: newMasteryLevel
          })
          .eq('id', existingProgress.id);
      } else {
        await supabase
          .from('learning_progress')
          .insert({
            user_id: user.id,
            vocabulary_item_id: currentItem.id,
            last_practiced: now,
            correct_count: isCorrect ? 1 : 0,
            incorrect_count: isCorrect ? 0 : 1,
            mastery_level: newMasteryLevel
          });
      }
      
      // Update statistics
      const today = new Date().toISOString().split('T')[0];
      
      const { data: existingStat, error: statFetchError } = await supabase
        .from('statistics')
        .select('*')
        .eq('user_id', user.id)
        .eq('date', today)
        .single();
      
      if (statFetchError && statFetchError.code !== 'PGRST116') {
        throw statFetchError;
      }
      
      if (existingStat) {
        await supabase
          .from('statistics')
          .update({
            words_practiced: existingStat.words_practiced + 1,
            correct_answers: isCorrect ? existingStat.correct_answers + 1 : existingStat.correct_answers,
            incorrect_answers: isCorrect ? existingStat.incorrect_answers : existingStat.incorrect_answers + 1
          })
          .eq('id', existingStat.id);
      } else {
        await supabase
          .from('statistics')
          .insert({
            user_id: user.id,
            date: today,
            words_practiced: 1,
            correct_answers: isCorrect ? 1 : 0,
            incorrect_answers: isCorrect ? 0 : 1,
            streak: 1 // This would need more logic to properly calculate streaks
          });
      }
    } catch (error) {
      console.error('Error updating learning progress:', error);
    }
  };
  
  const finishPractice = () => {
    // Update stats with end time
    setStats(prev => ({
      ...prev,
      endTime: new Date()
    }));
    
    // Show results dialog
    setResultsDialogOpen(true);
  };
  
  const handleRestartPractice = () => {
    setResultsDialogOpen(false);
    initializePractice();
  };
  
  const handleToggleFavorite = async () => {
    const currentItem = getCurrentItem();
    if (!currentItem) return;
    
    try {
      const updatedItem = {
        is_favorite: !currentItem.is_favorite,
        updated_at: new Date().toISOString()
      };
      
      const { data, error } = await supabase
        .from('vocabulary_items')
        .update(updatedItem)
        .eq('id', currentItem.id)
        .select();
      
      if (error) throw error;
      
      if (data && data[0]) {
        // Update the item in both arrays
        setAllItems(prev => prev.map(item => item.id === currentItem.id ? data[0] : item));
        setPracticeItems(prev => prev.map(item => item.id === currentItem.id ? data[0] : item));
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
      showSnackbar(t('Error updating favorite status'), 'error');
    }
  };
  
  const handlePlayAudio = (text: string, language: string) => {
    // In a real app, this would use a text-to-speech API
    // For now, we'll just show a message
    showSnackbar(t('Playing pronunciation for: ') + text, 'success');
  };
  
  const handleSaveSettings = (newSettings: PracticeSettings) => {
    setSettings(newSettings);
    initializePractice();
  };
  
  const showSnackbar = (message: string, severity: 'success' | 'error') => {
    setSnackbar({ open: true, message, severity });
  };
  
  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };
  
  const renderPracticeContent = () => {
    const currentItem = getCurrentItem();
    if (!currentItem) {
      return (
        <Box sx={{ textAlign: 'center', p: 3 }}>
          <Typography variant="h6" color="text.secondary">
            {t('practice.noItemsAvailable')}
          </Typography>
          <Button 
            variant="contained" 
            onClick={() => navigate(`/list/${id}`)} 
            sx={{ mt: 2 }}
            startIcon={<ArrowBackIcon />}
          >
            {t('Back to List')}
          </Button>
        </Box>
      );
    }
    
    const prompt = getCurrentItemPrompt();
    const answer = getCurrentItemAnswer();
    const promptLanguage = getCurrentItemLanguage(true);
    const answerLanguage = getCurrentItemLanguage(false);
    
    return (
      <Box>
        {/* Progress bar */}
        <LinearProgress 
          variant="determinate" 
          value={(currentItemIndex / practiceItems.length) * 100} 
          sx={{ mb: 2, height: 8, borderRadius: 4 }}
        />
        
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant="body2" color="text.secondary">
            {t('practice.progress', { current: currentItemIndex + 1, total: practiceItems.length })}
          </Typography>
          <Box>
            <Chip 
              label={`${t('practice.correct')}: ${stats.correct}`} 
              color="success" 
              size="small" 
              sx={{ mr: 1 }} 
            />
            <Chip 
              label={`${t('practice.incorrect')}: ${stats.incorrect}`} 
              color="error" 
              size="small" 
            />
          </Box>
        </Box>
        
        {/* Prompt card */}
        <Card elevation={3} sx={{ mb: 3, borderRadius: 2 }}>
          <CardContent sx={{ textAlign: 'center', py: 4 }}>
            <Typography variant="caption" color="text.secondary" gutterBottom>
              {promptLanguage.toUpperCase()}
            </Typography>
            <Typography variant="h4" component="div" gutterBottom>
              {prompt}
            </Typography>
            
            {settings.showPronunciation && (
              <IconButton 
                onClick={() => handlePlayAudio(prompt, promptLanguage)}
                color="primary"
              >
                <VolumeUpIcon />
              </IconButton>
            )}
            
            {currentItem.part_of_speech && (
              <Chip 
                label={t(`vocabulary.${currentItem.part_of_speech}`)} 
                size="small" 
                sx={{ mt: 1 }} 
                variant="outlined" 
              />
            )}
          </CardContent>
        </Card>
        
        {/* Practice interface based on mode */}
        {currentMode === PracticeMode.FLASHCARD && (
          <Box sx={{ textAlign: 'center' }}>
            {showAnswer ? (
              <Card elevation={3} sx={{ mb: 3, borderRadius: 2, bgcolor: 'background.paper' }}>
                <CardContent sx={{ textAlign: 'center', py: 4 }}>
                  <Typography variant="caption" color="text.secondary" gutterBottom>
                    {answerLanguage.toUpperCase()}
                  </Typography>
                  <Typography variant="h4" component="div" gutterBottom>
                    {answer}
                  </Typography>
                  
                  {settings.showPronunciation && (
                    <IconButton 
                      onClick={() => handlePlayAudio(answer, answerLanguage)}
                      color="primary"
                    >
                      <VolumeUpIcon />
                    </IconButton>
                  )}
                  
                  {currentItem.example && (
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                      {t('vocabulary.example')}: {currentItem.example}
                    </Typography>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Button 
                variant="contained" 
                color="primary" 
                size="large" 
                onClick={handleShowAnswer}
                fullWidth
                sx={{ py: 2, mb: 3 }}
              >
                {t('practice.showAnswer')}
              </Button>
            )}
          </Box>
        )}
        
        {currentMode === PracticeMode.MULTIPLE_CHOICE && (
          <Box sx={{ mb: 3 }}>
            <Grid container spacing={2}>
              {multipleChoiceOptions.map((option, index) => (
                <Grid item xs={12} sm={6} key={index}>
                  <Button
                    variant="outlined"
                    fullWidth
                    onClick={() => handleMultipleChoiceSelect(option)}
                    disabled={showAnswer}
                    sx={{
                      py: 2,
                      justifyContent: 'flex-start',
                      textAlign: 'left',
                      ...(showAnswer && option === answer && {
                        bgcolor: 'success.light',
                        borderColor: 'success.main',
                        color: 'success.contrastText',
                      }),
                      ...(showAnswer && option === userAnswer && option !== answer && {
                        bgcolor: 'error.light',
                        borderColor: 'error.main',
                        color: 'error.contrastText',
                      }),
                    }}
                  >
                    {option}
                    {showAnswer && option === answer && (
                      <CheckIcon color="success" sx={{ ml: 'auto' }} />
                    )}
                    {showAnswer && option === userAnswer && option !== answer && (
                      <CloseIcon color="error" sx={{ ml: 'auto' }} />
                    )}
                  </Button>
                </Grid>
              ))}
            </Grid>
            
            {showAnswer && (
              <Box sx={{ mt: 2 }}>
                {settings.showPronunciation && (
                  <Button 
                    startIcon={<VolumeUpIcon />}
                    onClick={() => handlePlayAudio(answer, answerLanguage)}
                    sx={{ mr: 1 }}
                  >
                    {t('vocabulary.playPronunciation')}
                  </Button>
                )}
                
                {currentItem.example && (
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    {t('vocabulary.example')}: {currentItem.example}
                  </Typography>
                )}
              </Box>
            )}
          </Box>
        )}
        
        {(currentMode === PracticeMode.DIRECT_INPUT || currentMode === PracticeMode.WRITING) && (
          <Box sx={{ mb: 3 }}>
            <TextField
              label={t('practice.yourAnswer')}
              variant="outlined"
              fullWidth
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              disabled={showAnswer}
              multiline={currentMode === PracticeMode.WRITING}
              rows={currentMode === PracticeMode.WRITING ? 3 : 1}
              sx={{ mb: 2 }}
              autoFocus
              onKeyPress={(e) => {
                if (e.key === 'Enter' && !showAnswer && userAnswer.trim()) {
                  handleCheckAnswer();
                }
              }}
            />
            
            {!showAnswer ? (
              <Button
                variant="contained"
                color="primary"
                onClick={handleCheckAnswer}
                disabled={!userAnswer.trim()}
                fullWidth
                sx={{ py: 2 }}
              >
                {t('practice.checkAnswer')}
              </Button>
            ) : (
              <Box>
                <Box sx={{ 
                  p: 2, 
                  mb: 2, 
                  bgcolor: isCorrect ? 'success.light' : 'error.light',
                  borderRadius: 1,
                  display: 'flex',
                  alignItems: 'center'
                }}>
                  {isCorrect ? (
                    <CheckIcon color="success" sx={{ mr: 1 }} />
                  ) : (
                    <CloseIcon color="error" sx={{ mr: 1 }} />
                  )}
                  <Typography color={isCorrect ? 'success.dark' : 'error.dark'}>
                    {isCorrect 
                      ? t('practice.correctAnswer') 
                      : t('practice.incorrectAnswer')}
                  </Typography>
                </Box>
                
                <Typography variant="body1" gutterBottom>
                  {t('practice.correctAnswerIs')}: <strong>{answer}</strong>
                </Typography>
                
                {settings.showPronunciation && (
                  <Button 
                    startIcon={<VolumeUpIcon />}
                    onClick={() => handlePlayAudio(answer, answerLanguage)}
                    sx={{ mb: 1 }}
                  >
                    {t('vocabulary.playPronunciation')}
                  </Button>
                )}
                
                {currentItem.example && (
                  <Typography variant="body2" color="text.secondary">
                    {t('vocabulary.example')}: {currentItem.example}
                  </Typography>
                )}
              </Box>
            )}
          </Box>
        )}
        
        {/* Action buttons */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
          <Button
            startIcon={showAnswer ? <SkipNextIcon /> : <CloseIcon />}
            variant="outlined"
            onClick={handleNextItem}
            color={showAnswer ? 'primary' : 'error'}
          >
            {showAnswer ? t('practice.nextWord') : t('practice.skipWord')}
          </Button>
          
          <Box>
            <Tooltip title={currentItem.is_favorite ? t('vocabulary.removeFromFavorites') : t('vocabulary.addToFavorites')}>
              <IconButton onClick={handleToggleFavorite} sx={{ mr: 1 }}>
                {currentItem.is_favorite ? 
                  <FavoriteIcon color="error" /> : 
                  <FavoriteBorderIcon />}
              </IconButton>
            </Tooltip>
            
            <Tooltip title={t('practice.settings')}>
              <IconButton onClick={() => setSettingsDialogOpen(true)}>
                <SettingsIcon />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
      </Box>
    );
  };
  
  if (loading) {
    return (
      <Box sx={{ p: isMobile ? 2 : 3, textAlign: 'center' }}>
        <CircularProgress />
        <Typography variant="body1" sx={{ mt: 2 }}>
          {t('Loading practice session...')}
        </Typography>
      </Box>
    );
  }
  
  if (!list) {
    return (
      <Box sx={{ p: isMobile ? 2 : 3, textAlign: 'center' }}>
        <Typography variant="h5" color="error">
          {t('List not found')}
        </Typography>
        <Button 
          variant="contained" 
          onClick={() => navigate('/lists')} 
          sx={{ mt: 2 }}
          startIcon={<ArrowBackIcon />}
        >
          {t('Back to Lists')}
        </Button>
      </Box>
    );
  }
  
  return (
    <Box sx={{ p: isMobile ? 2 : 3, maxWidth: '800px', margin: '0 auto' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <IconButton onClick={() => navigate(`/list/${id}`)} sx={{ mr: 1 }}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h5" component="h1" sx={{ flexGrow: 1 }}>
          {t('practice.practiceTitle', { name: list.name })}
        </Typography>
        <Tooltip title={t('practice.swapDirection')}>
          <IconButton 
            onClick={() => {
              setSettings(prev => ({
                ...prev,
                direction: prev.direction === LearningDirection.NORMAL 
                  ? LearningDirection.REVERSED 
                  : LearningDirection.NORMAL
              }));
              initializePractice();
            }}
          >
            <SwapHorizIcon />
          </IconButton>
        </Tooltip>
        <Tooltip title={t('practice.shuffle')}>
          <IconButton onClick={initializePractice}>
            <ShuffleIcon />
          </IconButton>
        </Tooltip>
      </Box>
      
      {/* Practice content */}
      <Paper elevation={2} sx={{ p: 3, borderRadius: 2 }}>
        {renderPracticeContent()}
      </Paper>
      
      {/* Dialogs */}
      <SettingsDialog 
        open={settingsDialogOpen} 
        onClose={() => setSettingsDialogOpen(false)} 
        settings={settings}
        onSave={handleSaveSettings}
        totalWords={allItems.length}
        favoriteWordsCount={allItems.filter(item => item.is_favorite).length}
      />
      
      <ResultsDialog 
        open={resultsDialogOpen} 
        onClose={() => {
          setResultsDialogOpen(false);
          navigate(`/list/${id}`);
        }} 
        stats={stats}
        onRestart={handleRestartPractice}
        listName={list.name}
      />
      
      {/* Snackbar for notifications */}
      <Snackbar 
        open={snackbar.open} 
        autoHideDuration={6000} 
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity={snackbar.severity} 
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default PracticePage;