import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Typography, 
  Paper, 
  Button, 
  IconButton,
  Divider,
  Chip,
  CircularProgress,
  useTheme,
  useMediaQuery,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Menu,
  ListItemIcon,
  ListItemText,
  Snackbar,
  Alert,
  Tabs,
  Tab,
  InputAdornment,
  Fab,
  Skeleton
} from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../services/supabaseClient';
import { VocabularyList, VocabularyItem } from '../types/supabase';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import VolumeUpIcon from '@mui/icons-material/VolumeUp';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import FileUploadIcon from '@mui/icons-material/FileUpload';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import TranslateIcon from '@mui/icons-material/Translate';
import SearchIcon from '@mui/icons-material/Search';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

interface VocabularyItemDialogProps {
  open: boolean;
  onClose: () => void;
  onSave: (item: Partial<VocabularyItem>) => void;
  item?: VocabularyItem;
  loading: boolean;
  fromLanguage: string;
  toLanguage: string;
}

const VocabularyItemDialog: React.FC<VocabularyItemDialogProps> = ({ 
  open, 
  onClose, 
  onSave, 
  item, 
  loading,
  fromLanguage,
  toLanguage
 }) => {
  const { t } = useTranslation();
  const [term, setTerm] = useState('');
  const [definition, setDefinition] = useState('');
  const [example, setExample] = useState('');
  const [notes, setNotes] = useState('');
  const [partOfSpeech, setPartOfSpeech] = useState('');
  const [translating, setTranslating] = useState(false);
  
  useEffect(() => {
    if (item) {
      setTerm(item.term || '');
      setDefinition(item.definition || '');
      setExample(item.example || '');
      setNotes(item.notes || '');
      setPartOfSpeech(item.part_of_speech || '');
    } else {
      setTerm('');
      setDefinition('');
      setExample('');
      setNotes('');
      setPartOfSpeech('');
    }
  }, [item, open]);
  
  const handleSave = () => {
    onSave({
      term,
      definition,
      example,
      notes,
      part_of_speech: partOfSpeech
    });
  };
  
  const handleAutoTranslate = async () => {
    if (!term) return;
    
    setTranslating(true);
    try {
      // In a real app, this would call a translation API
      // For now, we'll simulate a translation with a timeout
      setTimeout(() => {
        // This is just a placeholder. In a real app, you would use a translation API
        const mockTranslations: Record<string, Record<string, string>> = {
          'de': {
            'en': {
              'Haus': 'house',
              'Auto': 'car',
              'Baum': 'tree'
            },
            'es': {
              'Haus': 'casa',
              'Auto': 'coche',
              'Baum': 'árbol'
            },
            'la': {
              'Haus': 'domus',
              'Auto': 'currus',
              'Baum': 'arbor'
            }
          },
          'en': {
            'de': {
              'house': 'Haus',
              'car': 'Auto',
              'tree': 'Baum'
            },
            'es': {
              'house': 'casa',
              'car': 'coche',
              'tree': 'árbol'
            },
            'la': {
              'house': 'domus',
              'car': 'currus',
              'tree': 'arbor'
            }
          }
        };
        
        const translation = mockTranslations[fromLanguage]?.[toLanguage]?.[term.toLowerCase()];
        if (translation) {
          setDefinition(translation);
        }
        
        setTranslating(false);
      }, 1000);
    } catch (error) {
      console.error('Translation error:', error);
      setTranslating(false);
    }
  };
  
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{item ? t('vocabulary.editWord') : t('vocabulary.addWord')}</DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, mt: 1 }}>
          <TextField
            autoFocus
            margin="dense"
            id="term"
            label={`${t('vocabulary.term')} (${fromLanguage.toUpperCase()})`}
            type="text"
            fullWidth
            variant="outlined"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            required
            sx={{ mr: 1 }}
          />
          <Tooltip title={t('vocabulary.autoTranslate')}>
            <span>
              <IconButton 
                onClick={handleAutoTranslate} 
                disabled={!term || translating}
                color="primary"
              >
                {translating ? <CircularProgress size={24} /> : <TranslateIcon />}
              </IconButton>
            </span>
          </Tooltip>
        </Box>
        
        <TextField
          margin="dense"
          id="definition"
          label={`${t('vocabulary.definition')} (${toLanguage.toUpperCase()})`}
          type="text"
          fullWidth
          variant="outlined"
          value={definition}
          onChange={(e) => setDefinition(e.target.value)}
          required
          sx={{ mb: 2 }}
        />
        
        <FormControl fullWidth margin="dense" sx={{ mb: 2 }}>
          <InputLabel id="part-of-speech-label">{t('vocabulary.partOfSpeech')}</InputLabel>
          <Select
            labelId="part-of-speech-label"
            id="part-of-speech"
            value={partOfSpeech}
            label={t('vocabulary.partOfSpeech')}
            onChange={(e) => setPartOfSpeech(e.target.value)}
          >
            <MenuItem value="">{t('None')}</MenuItem>
            <MenuItem value="noun">{t('vocabulary.noun')}</MenuItem>
            <MenuItem value="verb">{t('vocabulary.verb')}</MenuItem>
            <MenuItem value="adjective">{t('vocabulary.adjective')}</MenuItem>
            <MenuItem value="adverb">{t('vocabulary.adverb')}</MenuItem>
            <MenuItem value="pronoun">{t('vocabulary.pronoun')}</MenuItem>
            <MenuItem value="preposition">{t('vocabulary.preposition')}</MenuItem>
            <MenuItem value="conjunction">{t('vocabulary.conjunction')}</MenuItem>
            <MenuItem value="interjection">{t('vocabulary.interjection')}</MenuItem>
            <MenuItem value="article">{t('vocabulary.article')}</MenuItem>
            <MenuItem value="numeral">{t('vocabulary.numeral')}</MenuItem>
            <MenuItem value="other">{t('vocabulary.other')}</MenuItem>
          </Select>
        </FormControl>
        
        <TextField
          margin="dense"
          id="example"
          label={t('vocabulary.example')}
          type="text"
          fullWidth
          variant="outlined"
          value={example}
          onChange={(e) => setExample(e.target.value)}
          multiline
          rows={2}
          sx={{ mb: 2 }}
        />
        
        <TextField
          margin="dense"
          id="notes"
          label={t('vocabulary.notes')}
          type="text"
          fullWidth
          variant="outlined"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          multiline
          rows={2}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{t('app.cancel')}</Button>
        <Button 
          onClick={handleSave} 
          variant="contained" 
          disabled={!term.trim() || !definition.trim() || loading}
        >
          {loading ? <CircularProgress size={24} /> : t(item ? 'app.save' : 'app.create')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

interface DeleteConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  loading: boolean;
  itemType: 'list' | 'word';
}

const DeleteConfirmDialog: React.FC<DeleteConfirmDialogProps> = ({ 
  open, 
  onClose, 
  onConfirm, 
  loading,
  itemType
 }) => {
  const { t } = useTranslation();
  
  return (
    <Dialog open={open} onClose={onClose}>
      <DialogTitle>{t(itemType === 'list' ? 'lists.confirmDeleteList' : 'vocabulary.confirmDeleteWord')}</DialogTitle>
      <DialogActions>
        <Button onClick={onClose}>{t('app.no')}</Button>
        <Button 
          onClick={onConfirm} 
          color="error" 
          variant="contained" 
          disabled={loading}
        >
          {loading ? <CircularProgress size={24} /> : t('app.yes')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const ListDetailPage: React.FC = () => {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  
  const [list, setList] = useState<VocabularyList | null>(null);
  const [items, setItems] = useState<VocabularyItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<VocabularyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [tabValue, setTabValue] = useState(0); // 0: All, 1: Favorites
  
  // Dialog states
  const [itemDialogOpen, setItemDialogOpen] = useState(false);
  const [editListDialogOpen, setEditListDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteItemDialogOpen, setDeleteItemDialogOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState<VocabularyItem | undefined>(undefined);
  const [dialogLoading, setDialogLoading] = useState(false);
  
  // Menu states
  const [menuAnchorEl, setMenuAnchorEl] = useState<null | HTMLElement>(null);
  const [itemMenuAnchorEl, setItemMenuAnchorEl] = useState<null | HTMLElement>(null);
  const [currentItemId, setCurrentItemId] = useState<string | null>(null);
  
  // Snackbar state
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({ 
    open: false, 
    message: '', 
    severity: 'success' 
  });
  
  useEffect(() => {
    if (id) {
      fetchListDetails();
    }
  }, [id]);
  
  useEffect(() => {
    filterItems();
  }, [items, searchQuery, tabValue]);
  
  const fetchListDetails = async () => {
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
        
        // Update last accessed timestamp
        if (user && listData.user_id === user.id) {
          await supabase
            .from('vocabulary_lists')
            .update({ last_accessed: new Date().toISOString() })
            .eq('id', id);
        }
        
        // Fetch vocabulary items
        const { data: itemsData, error: itemsError } = await supabase
          .from('vocabulary_items')
          .select('*')
          .eq('list_id', id)
          .order('created_at', { ascending: true });
        
        if (itemsError) throw itemsError;
        
        if (itemsData) {
          setItems(itemsData);
        }
      }
    } catch (error) {
      console.error('Error fetching list details:', error);
      showSnackbar(t('Error loading list details'), 'error');
    } finally {
      setLoading(false);
    }
  };
  
  const filterItems = () => {
    let filtered = [...items];
    
    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(item => 
        item.term.toLowerCase().includes(query) || 
        item.definition.toLowerCase().includes(query) ||
        (item.example && item.example.toLowerCase().includes(query)) ||
        (item.notes && item.notes.toLowerCase().includes(query))
      );
    }
    
    // Filter by tab
    if (tabValue === 1) { // Favorites
      filtered = filtered.filter(item => item.is_favorite);
    }
    
    setFilteredItems(filtered);
  };
  
  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };
  
  const handleAddItem = async (itemData: Partial<VocabularyItem>) => {
    if (!list) return;
    
    setDialogLoading(true);
    try {
      const newItem = {
        ...itemData,
        list_id: list.id,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        is_favorite: false,
        mastery_level: 0,
        last_practiced: null
      };
      
      const { data, error } = await supabase
        .from('vocabulary_items')
        .insert([newItem])
        .select();
      
      if (error) throw error;
      
      if (data && data[0]) {
        setItems(prev => [...prev, data[0]]);
        setItemDialogOpen(false);
        
        // Update item count in list
        await supabase
          .from('vocabulary_lists')
          .update({ 
            item_count: (list.item_count || 0) + 1,
            updated_at: new Date().toISOString() 
          })
          .eq('id', list.id);
        
        // Update local list state
        setList(prev => prev ? { ...prev, item_count: (prev.item_count || 0) + 1 } : null);
        
        showSnackbar(t('vocabulary.wordAdded'), 'success');
      }
    } catch (error) {
      console.error('Error adding item:', error);
      showSnackbar(t('Error adding word'), 'error');
    } finally {
      setDialogLoading(false);
    }
  };
  
  const handleEditItem = async (itemData: Partial<VocabularyItem>) => {
    if (!currentItem) return;
    
    setDialogLoading(true);
    try {
      const updatedItem = {
        ...itemData,
        updated_at: new Date().toISOString()
      };
      
      const { data, error } = await supabase
        .from('vocabulary_items')
        .update(updatedItem)
        .eq('id', currentItem.id)
        .select();
      
      if (error) throw error;
      
      if (data && data[0]) {
        setItems(prev => prev.map(item => item.id === currentItem.id ? data[0] : item));
        setItemDialogOpen(false);
        setCurrentItem(undefined);
        
        showSnackbar(t('vocabulary.wordUpdated'), 'success');
      }
    } catch (error) {
      console.error('Error updating item:', error);
      showSnackbar(t('Error updating word'), 'error');
    } finally {
      setDialogLoading(false);
    }
  };
  
  const handleDeleteItem = async () => {
    if (!currentItemId || !list) return;
    
    setDialogLoading(true);
    try {
      const { error } = await supabase
        .from('vocabulary_items')
        .delete()
        .eq('id', currentItemId);
      
      if (error) throw error;
      
      setItems(prev => prev.filter(item => item.id !== currentItemId));
      setDeleteItemDialogOpen(false);
      setCurrentItemId(null);
      
      // Update item count in list
      await supabase
        .from('vocabulary_lists')
        .update({ 
          item_count: Math.max((list.item_count || 0) - 1, 0),
          updated_at: new Date().toISOString() 
        })
        .eq('id', list.id);
      
      // Update local list state
      setList(prev => prev ? { ...prev, item_count: Math.max((prev.item_count || 0) - 1, 0) } : null);
      
      showSnackbar(t('vocabulary.wordDeleted'), 'success');
    } catch (error) {
      console.error('Error deleting item:', error);
      showSnackbar(t('Error deleting word'), 'error');
    } finally {
      setDialogLoading(false);
    }
  };
  
  const handleDeleteList = async () => {
    if (!list || !id) return;
    
    setDialogLoading(true);
    try {
      // First delete all vocabulary items
      const { error: itemsError } = await supabase
        .from('vocabulary_items')
        .delete()
        .eq('list_id', id);
      
      if (itemsError) throw itemsError;
      
      // Then delete the list
      const { error: listError } = await supabase
        .from('vocabulary_lists')
        .delete()
        .eq('id', id);
      
      if (listError) throw listError;
      
      setDeleteDialogOpen(false);
      navigate('/lists');
      
      showSnackbar(t('lists.listDeleted'), 'success');
    } catch (error) {
      console.error('Error deleting list:', error);
      showSnackbar(t('Error deleting list'), 'error');
    } finally {
      setDialogLoading(false);
    }
  };
  
  const handleToggleFavorite = async (item: VocabularyItem) => {
    try {
      const updatedItem = {
        is_favorite: !item.is_favorite,
        updated_at: new Date().toISOString()
      };
      
      const { data, error } = await supabase
        .from('vocabulary_items')
        .update(updatedItem)
        .eq('id', item.id)
        .select();
      
      if (error) throw error;
      
      if (data && data[0]) {
        setItems(prev => prev.map(i => i.id === item.id ? data[0] : i));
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
  
  const handleMenuOpen = (event: React.MouseEvent<HTMLButtonElement>) => {
    setMenuAnchorEl(event.currentTarget);
  };
  
  const handleMenuClose = () => {
    setMenuAnchorEl(null);
  };
  
  const handleItemMenuOpen = (event: React.MouseEvent<HTMLButtonElement>, itemId: string) => {
    setItemMenuAnchorEl(event.currentTarget);
    setCurrentItemId(itemId);
  };
  
  const handleItemMenuClose = () => {
    setItemMenuAnchorEl(null);
    setCurrentItemId(null);
  };
  
  const handleEditItemClick = () => {
    const item = items.find(i => i.id === currentItemId);
    if (item) {
      setCurrentItem(item);
      setItemDialogOpen(true);
    }
    handleItemMenuClose();
  };
  
  const handleDeleteItemClick = () => {
    setDeleteItemDialogOpen(true);
    handleItemMenuClose();
  };
  
  const showSnackbar = (message: string, severity: 'success' | 'error') => {
    setSnackbar({ open: true, message, severity });
  };
  
  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };
  
  const handleStartPractice = () => {
    if (id && filteredItems.length > 0) {
      navigate(`/practice/${id}`);
    } else {
      showSnackbar(t('No words to practice'), 'error');
    }
  };
  
  if (loading && !list) {
    return (
      <Box sx={{ p: isMobile ? 2 : 3, maxWidth: '1200px', margin: '0 auto' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <IconButton onClick={() => navigate('/lists')} sx={{ mr: 1 }}>
            <ArrowBackIcon />
          </IconButton>
          <Skeleton variant="text" width={300} height={40} />
        </Box>
        <Paper elevation={2} sx={{ p: 3, mb: 3, borderRadius: 2 }}>
          <Skeleton variant="text" width="60%" height={30} />
          <Skeleton variant="text" width="80%" height={20} sx={{ mb: 2 }} />
          <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
            <Skeleton variant="rounded" width={80} height={30} />
            <Skeleton variant="rounded" width={80} height={30} />
          </Box>
        </Paper>
        <Paper elevation={2} sx={{ p: 3, borderRadius: 2 }}>
          <Skeleton variant="text" width={200} height={30} sx={{ mb: 2 }} />
          <Skeleton variant="rectangular" height={200} />
        </Paper>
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
  
  const canEdit = user && (list.user_id === user.id || list.is_system === false);
  
  return (
    <Box sx={{ p: isMobile ? 2 : 3, maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header with back button and list title */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <IconButton onClick={() => navigate('/lists')} sx={{ mr: 1 }}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h4" component="h1" sx={{ flexGrow: 1 }}>
          {list.name}
        </Typography>
        {canEdit && (
          <IconButton onClick={handleMenuOpen}>
            <MoreVertIcon />
          </IconButton>
        )}
        <Menu
          anchorEl={menuAnchorEl}
          open={Boolean(menuAnchorEl)}
          onClose={handleMenuClose}
        >
          <MenuItem onClick={() => {
            setEditListDialogOpen(true);
            handleMenuClose();
          }}>
            <ListItemIcon>
              <EditIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>{t('lists.editList')}</ListItemText>
          </MenuItem>
          <MenuItem onClick={() => {
            // Handle export list
            handleMenuClose();
          }}>
            <ListItemIcon>
              <FileDownloadIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>{t('lists.exportList')}</ListItemText>
          </MenuItem>
          <MenuItem onClick={() => {
            // Handle import list
            handleMenuClose();
          }}>
            <ListItemIcon>
              <FileUploadIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>{t('lists.importList')}</ListItemText>
          </MenuItem>
          <Divider />
          <MenuItem onClick={() => {
            setDeleteDialogOpen(true);
            handleMenuClose();
          }} sx={{ color: 'error.main' }}>
            <ListItemIcon>
              <DeleteIcon fontSize="small" color="error" />
            </ListItemIcon>
            <ListItemText>{t('lists.deleteList')}</ListItemText>
          </MenuItem>
        </Menu>
      </Box>
      
      {/* List details card */}
      <Paper elevation={2} sx={{ p: 3, mb: 3, borderRadius: 2 }}>
        <Typography variant="body1" sx={{ mb: 2 }}>
          {list.description || t('No description provided')}
        </Typography>
        
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
          {list.category && (
            <Chip label={list.category} variant="outlined" />
          )}
          {list.is_public && (
            <Chip icon={<PublicIcon />} label={t('lists.isPublic')} color="primary" variant="outlined" />
          )}
          <Chip 
            label={t('lists.itemCount', { count: list.item_count || 0 })} 
            variant="outlined" 
            color="secondary" 
          />
        </Box>
        
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="caption" color="text.secondary" display="block">
              {t('lists.createdAt')}: {new Date(list.created_at).toLocaleDateString()}
            </Typography>
            <Typography variant="caption" color="text.secondary" display="block">
              {t('lists.updatedAt')}: {new Date(list.updated_at).toLocaleDateString()}
            </Typography>
          </Box>
          
          <Button
            variant="contained"
            color="primary"
            startIcon={<PlayArrowIcon />}
            onClick={handleStartPractice}
            disabled={filteredItems.length === 0}
          >
            {t('practice.startPractice')}
          </Button>
        </Box>
      </Paper>
      
      {/* Vocabulary items section */}
      <Paper elevation={2} sx={{ p: 3, borderRadius: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">{t('Vocabulary Words')}</Typography>
          {canEdit && (
            <Button
              variant="outlined"
              startIcon={<AddIcon />}
              onClick={() => {
                setCurrentItem(undefined);
                setItemDialogOpen(true);
              }}
            >
              {t('vocabulary.addWord')}
            </Button>
          )}
        </Box>
        
        <Box sx={{ mb: 2 }}>
          <TextField
            placeholder={t('vocabulary.searchWords')}
            variant="outlined"
            fullWidth
            size="small"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />
        </Box>
        
        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
          <Tabs 
            value={tabValue} 
            onChange={handleTabChange} 
            aria-label="vocabulary tabs"
            variant={isMobile ? "scrollable" : "standard"}
            scrollButtons={isMobile ? "auto" : undefined}
            centered={!isMobile}
          >
            <Tab label={t('All Words')} id="vocab-tab-0" aria-controls="vocab-tabpanel-0" />
            <Tab 
              icon={<FavoriteIcon />} 
              label={t('vocabulary.favorites')} 
              id="vocab-tab-1" 
              aria-controls="vocab-tabpanel-1" 
              iconPosition="start"
            />
          </Tabs>
        </Box>
        
        {filteredItems.length === 0 ? (
          <Box sx={{ p: 3, textAlign: 'center' }}>
            <Typography variant="body1" color="text.secondary">
              {searchQuery 
                ? t('lists.noResults') 
                : tabValue === 1 
                  ? t('No favorite words yet') 
                  : t('lists.emptyList')}
            </Typography>
            {!searchQuery && tabValue === 0 && canEdit && (
              <Button
                variant="contained"
                color="primary"
                startIcon={<AddIcon />}
                onClick={() => {
                  setCurrentItem(undefined);
                  setItemDialogOpen(true);
                }}
                sx={{ mt: 2 }}
              >
                {t('vocabulary.addWord')}
              </Button>
            )}
          </Box>
        ) : (
          <TableContainer>
            <Table sx={{ minWidth: 650 }}>
              <TableHead>
                <TableRow>
                  <TableCell>{t('vocabulary.term')}</TableCell>
                  <TableCell>{t('vocabulary.definition')}</TableCell>
                  {!isMobile && (
                    <>
                      <TableCell>{t('vocabulary.partOfSpeech')}</TableCell>
                      <TableCell>{t('vocabulary.example')}</TableCell>
                    </>
                  )}
                  <TableCell align="right">{t('Actions')}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredItems.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell component="th" scope="row">
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Typography variant="body1">{item.term}</Typography>
                        <Tooltip title={t('vocabulary.playAudio')}>
                          <IconButton 
                            size="small" 
                            onClick={() => handlePlayAudio(item.term, list.from_language)}
                            sx={{ ml: 1 }}
                          >
                            <VolumeUpIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Typography variant="body1">{item.definition}</Typography>
                        <Tooltip title={t('vocabulary.playAudio')}>
                          <IconButton 
                            size="small" 
                            onClick={() => handlePlayAudio(item.definition, list.to_language)}
                            sx={{ ml: 1 }}
                          >
                            <VolumeUpIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                    {!isMobile && (
                      <>
                        <TableCell>
                          {item.part_of_speech ? t(`vocabulary.${item.part_of_speech}`) : '-'}
                        </TableCell>
                        <TableCell>
                          {item.example || '-'}
                        </TableCell>
                      </>
                    )}
                    <TableCell align="right">
                      <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <Tooltip title={item.is_favorite ? t('vocabulary.removeFromFavorites') : t('vocabulary.addToFavorites')}>
                          <IconButton onClick={() => handleToggleFavorite(item)}>
                            {item.is_favorite ? 
                              <FavoriteIcon color="error" /> : 
                              <FavoriteBorderIcon />}
                          </IconButton>
                        </Tooltip>
                        {canEdit && (
                          <IconButton onClick={(e) => handleItemMenuOpen(e, item.id)}>
                            <MoreVertIcon />
                          </IconButton>
                        )}
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>
      
      {/* Floating action button for mobile */}
      {isMobile && canEdit && (
        <Fab 
          color="primary" 
          aria-label="add" 
          sx={{ position: 'fixed', bottom: 16, right: 16 }}
          onClick={() => {
            setCurrentItem(undefined);
            setItemDialogOpen(true);
          }}
        >
          <AddIcon />
        </Fab>
      )}
      
      {/* Dialogs */}
      <VocabularyItemDialog 
        open={itemDialogOpen} 
        onClose={() => {
          setItemDialogOpen(false);
          setCurrentItem(undefined);
        }} 
        onSave={currentItem ? handleEditItem : handleAddItem}
        item={currentItem}
        loading={dialogLoading}
        fromLanguage={list.from_language}
        toLanguage={list.to_language}
      />
      
      <DeleteConfirmDialog 
        open={deleteDialogOpen} 
        onClose={() => setDeleteDialogOpen(false)} 
        onConfirm={handleDeleteList}
        loading={dialogLoading}
        itemType="list"
      />
      
      <DeleteConfirmDialog 
        open={deleteItemDialogOpen} 
        onClose={() => setDeleteItemDialogOpen(false)} 
        onConfirm={handleDeleteItem}
        loading={dialogLoading}
        itemType="word"
      />
      
      {/* Item menu */}
      <Menu
        anchorEl={itemMenuAnchorEl}
        open={Boolean(itemMenuAnchorEl)}
        onClose={handleItemMenuClose}
      >
        <MenuItem onClick={handleEditItemClick}>
          <ListItemIcon>
            <EditIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>{t('vocabulary.editWord')}</ListItemText>
        </MenuItem>
        <MenuItem onClick={handleDeleteItemClick} sx={{ color: 'error.main' }}>
          <ListItemIcon>
            <DeleteIcon fontSize="small" color="error" />
          </ListItemIcon>
          <ListItemText>{t('vocabulary.deleteWord')}</ListItemText>
        </MenuItem>
      </Menu>
      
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

export default ListDetailPage;