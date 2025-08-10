import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Typography, 
  Paper, 
  Grid, 
  Card, 
  CardContent, 
  CardActionArea,
  Divider,
  Tabs,
  Tab,
  TextField,
  InputAdornment,
  IconButton,
  Button,
  Menu,
  MenuItem,
  Chip,
  CircularProgress,
  useTheme,
  useMediaQuery,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControlLabel,
  Switch,
  Select,
  FormControl,
  InputLabel,
  SelectChangeEvent
} from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../services/supabaseClient';
import { VocabularyList } from '../types/supabase';
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import SortIcon from '@mui/icons-material/Sort';
import FilterListIcon from '@mui/icons-material/FilterList';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import FolderIcon from '@mui/icons-material/Folder';
import PublicIcon from '@mui/icons-material/Public';
import PersonIcon from '@mui/icons-material/Person';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`lists-tabpanel-${index}`}
      aria-labelledby={`lists-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ pt: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

interface CreateListDialogProps {
  open: boolean;
  onClose: () => void;
  onSave: (list: Partial<VocabularyList>) => void;
  loading: boolean;
}

const CreateListDialog: React.FC<CreateListDialogProps> = ({ open, onClose, onSave, loading }) => {
  const { t } = useTranslation();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  
  const handleSave = () => {
    onSave({
      name,
      description,
      category,
      is_public: isPublic
    });
  };
  
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{t('lists.createList')}</DialogTitle>
      <DialogContent>
        <TextField
          autoFocus
          margin="dense"
          id="name"
          label={t('lists.listName')}
          type="text"
          fullWidth
          variant="outlined"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          sx={{ mb: 2, mt: 1 }}
        />
        <TextField
          margin="dense"
          id="description"
          label={t('lists.listDescription')}
          type="text"
          fullWidth
          variant="outlined"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          multiline
          rows={3}
          sx={{ mb: 2 }}
        />
        <TextField
          margin="dense"
          id="category"
          label={t('lists.category')}
          type="text"
          fullWidth
          variant="outlined"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          sx={{ mb: 2 }}
        />
        <FormControlLabel
          control={
            <Switch
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
              color="primary"
            />
          }
          label={t('lists.isPublic')}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{t('app.cancel')}</Button>
        <Button 
          onClick={handleSave} 
          variant="contained" 
          disabled={!name.trim() || loading}
        >
          {loading ? <CircularProgress size={24} /> : t('app.create')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const ListsPage: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  
  // Get from and to languages from URL params
  const searchParams = new URLSearchParams(location.search);
  const fromLang = searchParams.get('from') || 'de';
  const toLang = searchParams.get('to') || 'en';
  
  const [tabValue, setTabValue] = useState(0);
  const [lists, setLists] = useState<VocabularyList[]>([]);
  const [filteredLists, setFilteredLists] = useState<VocabularyList[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('nameAZ');
  const [categories, setCategories] = useState<string[]>([]);
  
  // Dialog states
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  
  // Menu states
  const [sortMenuAnchor, setSortMenuAnchor] = useState<null | HTMLElement>(null);
  const [filterMenuAnchor, setFilterMenuAnchor] = useState<null | HTMLElement>(null);
  
  useEffect(() => {
    fetchLists();
  }, [fromLang, toLang]);
  
  useEffect(() => {
    filterAndSortLists();
  }, [lists, searchQuery, categoryFilter, sortBy, tabValue]);
  
  const fetchLists = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('vocabulary_lists')
        .select('*')
        .eq('from_language', fromLang)
        .eq('to_language', toLang);
      
      const { data, error } = await query;
      
      if (error) throw error;
      
      if (data) {
        setLists(data);
        
        // Extract unique categories
        const uniqueCategories = Array.from(new Set(data.map(list => list.category).filter(Boolean)));
        setCategories(uniqueCategories as string[]);
      }
    } catch (error) {
      console.error('Error fetching lists:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const filterAndSortLists = () => {
    let filtered = [...lists];
    
    // Filter by tab (My Lists, Public Lists, System Lists)
    if (tabValue === 0 && user) { // My Lists
      filtered = filtered.filter(list => list.user_id === user.id);
    } else if (tabValue === 1) { // Public Lists
      filtered = filtered.filter(list => list.is_public && (!user || list.user_id !== user.id));
    } else if (tabValue === 2) { // System Lists
      filtered = filtered.filter(list => list.is_system);
    }
    
    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(list => 
        list.name.toLowerCase().includes(query) || 
        (list.description && list.description.toLowerCase().includes(query)) ||
        (list.category && list.category.toLowerCase().includes(query))
      );
    }
    
    // Filter by category
    if (categoryFilter && categoryFilter !== 'all') {
      filtered = filtered.filter(list => list.category === categoryFilter);
    }
    
    // Sort lists
    switch (sortBy) {
      case 'nameAZ':
        filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'nameZA':
        filtered.sort((a, b) => b.name.localeCompare(a.name));
        break;
      case 'newest':
        filtered.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        break;
      case 'oldest':
        filtered.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
        break;
      case 'mostItems':
        filtered.sort((a, b) => (b.item_count || 0) - (a.item_count || 0));
        break;
      case 'leastItems':
        filtered.sort((a, b) => (a.item_count || 0) - (b.item_count || 0));
        break;
      default:
        break;
    }
    
    setFilteredLists(filtered);
  };
  
  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };
  
  const handleListClick = (listId: string) => {
    navigate(`/lists/${listId}`);
  };
  
  const handleCreateList = async (list: Partial<VocabularyList>) => {
    if (!user) {
      navigate('/login');
      return;
    }
    
    setCreateLoading(true);
    try {
      const newList = {
        ...list,
        user_id: user.id,
        from_language: fromLang,
        to_language: toLang,
        item_count: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        is_system: false
      };
      
      const { data, error } = await supabase
        .from('vocabulary_lists')
        .insert([newList])
        .select();
      
      if (error) throw error;
      
      if (data && data[0]) {
        setLists(prev => [...prev, data[0]]);
        setCreateDialogOpen(false);
        // Navigate to the new list
        navigate(`/lists/${data[0].id}`);
      }
    } catch (error) {
      console.error('Error creating list:', error);
    } finally {
      setCreateLoading(false);
    }
  };
  
  const handleSortMenuOpen = (event: React.MouseEvent<HTMLButtonElement>) => {
    setSortMenuAnchor(event.currentTarget);
  };
  
  const handleSortMenuClose = () => {
    setSortMenuAnchor(null);
  };
  
  const handleFilterMenuOpen = (event: React.MouseEvent<HTMLButtonElement>) => {
    setFilterMenuAnchor(event.currentTarget);
  };
  
  const handleFilterMenuClose = () => {
    setFilterMenuAnchor(null);
  };
  
  const handleSortChange = (value: string) => {
    setSortBy(value);
    handleSortMenuClose();
  };
  
  const handleCategoryChange = (event: SelectChangeEvent) => {
    setCategoryFilter(event.target.value);
  };
  
  if (loading && lists.length === 0) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }
  
  return (
    <Box sx={{ p: isMobile ? 2 : 3, maxWidth: '1200px', margin: '0 auto' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h4" component="h1">
          {t('lists.myLists')}
        </Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={() => setCreateDialogOpen(true)}
        >
          {t('lists.createList')}
        </Button>
      </Box>
      
      <Paper elevation={2} sx={{ borderRadius: 2 }}>
        <Box sx={{ p: 2 }}>
          <Box sx={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: 2 }}>
            <TextField
              placeholder={t('lists.searchLists')}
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
            
            <Box sx={{ display: 'flex', gap: 1 }}>
              <FormControl size="small" sx={{ minWidth: 120 }}>
                <InputLabel id="category-filter-label">{t('lists.filterByCategory')}</InputLabel>
                <Select
                  labelId="category-filter-label"
                  id="category-filter"
                  value={categoryFilter}
                  label={t('lists.filterByCategory')}
                  onChange={handleCategoryChange}
                >
                  <MenuItem value="all">{t('All Categories')}</MenuItem>
                  {categories.map((category) => (
                    <MenuItem key={category} value={category}>{category}</MenuItem>
                  ))}
                </Select>
              </FormControl>
              
              <Button
                variant="outlined"
                startIcon={<SortIcon />}
                onClick={handleSortMenuOpen}
                size="small"
              >
                {t('lists.sortBy')}
              </Button>
              <Menu
                anchorEl={sortMenuAnchor}
                open={Boolean(sortMenuAnchor)}
                onClose={handleSortMenuClose}
              >
                <MenuItem onClick={() => handleSortChange('nameAZ')}>{t('lists.nameAZ')}</MenuItem>
                <MenuItem onClick={() => handleSortChange('nameZA')}>{t('lists.nameZA')}</MenuItem>
                <MenuItem onClick={() => handleSortChange('newest')}>{t('lists.newest')}</MenuItem>
                <MenuItem onClick={() => handleSortChange('oldest')}>{t('lists.oldest')}</MenuItem>
                <MenuItem onClick={() => handleSortChange('mostItems')}>{t('lists.mostItems')}</MenuItem>
                <MenuItem onClick={() => handleSortChange('leastItems')}>{t('lists.leastItems')}</MenuItem>
              </Menu>
            </Box>
          </Box>
        </Box>
        
        <Divider />
        
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs 
            value={tabValue} 
            onChange={handleTabChange} 
            aria-label="list tabs"
            variant={isMobile ? "scrollable" : "standard"}
            scrollButtons={isMobile ? "auto" : undefined}
            centered={!isMobile}
          >
            <Tab 
              icon={<PersonIcon />} 
              label={t('lists.myLists')} 
              id="lists-tab-0" 
              aria-controls="lists-tabpanel-0" 
              iconPosition="start"
            />
            <Tab 
              icon={<PublicIcon />} 
              label={t('lists.publicLists')} 
              id="lists-tab-1" 
              aria-controls="lists-tabpanel-1" 
              iconPosition="start"
            />
            <Tab 
              icon={<FolderIcon />} 
              label={t('lists.systemLists')} 
              id="lists-tab-2" 
              aria-controls="lists-tabpanel-2" 
              iconPosition="start"
            />
          </Tabs>
        </Box>
        
        <TabPanel value={tabValue} index={0}>
          {filteredLists.length === 0 ? (
            <Box sx={{ p: 3, textAlign: 'center' }}>
              <Typography variant="body1" color="text.secondary">
                {searchQuery || categoryFilter !== 'all' 
                  ? t('lists.noResults') 
                  : t('No lists yet. Create your first vocabulary list!')}
              </Typography>
              {!searchQuery && categoryFilter === 'all' && (
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={<AddIcon />}
                  onClick={() => setCreateDialogOpen(true)}
                  sx={{ mt: 2 }}
                >
                  {t('lists.createList')}
                </Button>
              )}
            </Box>
          ) : (
            <Grid container spacing={2} sx={{ p: 2 }}>
              {filteredLists.map((list) => (
                <Grid item xs={12} sm={6} md={4} key={list.id}>
                  <Card 
                    elevation={2}
                    sx={{ 
                      height: '100%',
                      transition: 'all 0.2s',
                      '&:hover': { transform: 'translateY(-4px)', boxShadow: 4 }
                    }}
                  >
                    <CardActionArea 
                      onClick={() => handleListClick(list.id)}
                      sx={{ height: '100%' }}
                    >
                      <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <Typography variant="h6" component="div" noWrap sx={{ mb: 1 }}>
                            {list.name}
                          </Typography>
                          {list.is_public && (
                            <Chip 
                              icon={<PublicIcon />} 
                              label={t('lists.isPublic')} 
                              size="small" 
                              color="primary" 
                              variant="outlined" 
                            />
                          )}
                        </Box>
                        
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2, minHeight: '40px' }}>
                          {list.description || t('No description')}
                        </Typography>
                        
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          {list.category && (
                            <Chip 
                              label={list.category} 
                              size="small" 
                              variant="outlined" 
                            />
                          )}
                          <Typography variant="caption" color="text.secondary">
                            {t('lists.itemCount', { count: list.item_count || 0 })}
                          </Typography>
                        </Box>
                      </CardContent>
                    </CardActionArea>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </TabPanel>
        
        <TabPanel value={tabValue} index={1}>
          {filteredLists.length === 0 ? (
            <Box sx={{ p: 3, textAlign: 'center' }}>
              <Typography variant="body1" color="text.secondary">
                {searchQuery || categoryFilter !== 'all' 
                  ? t('lists.noResults') 
                  : t('No public lists available')}
              </Typography>
            </Box>
          ) : (
            <Grid container spacing={2} sx={{ p: 2 }}>
              {filteredLists.map((list) => (
                <Grid item xs={12} sm={6} md={4} key={list.id}>
                  <Card 
                    elevation={2}
                    sx={{ 
                      height: '100%',
                      transition: 'all 0.2s',
                      '&:hover': { transform: 'translateY(-4px)', boxShadow: 4 }
                    }}
                  >
                    <CardActionArea 
                      onClick={() => handleListClick(list.id)}
                      sx={{ height: '100%' }}
                    >
                      <CardContent>
                        <Typography variant="h6" component="div" noWrap sx={{ mb: 1 }}>
                          {list.name}
                        </Typography>
                        
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2, minHeight: '40px' }}>
                          {list.description || t('No description')}
                        </Typography>
                        
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          {list.category && (
                            <Chip 
                              label={list.category} 
                              size="small" 
                              variant="outlined" 
                            />
                          )}
                          <Typography variant="caption" color="text.secondary">
                            {t('lists.itemCount', { count: list.item_count || 0 })}
                          </Typography>
                        </Box>
                      </CardContent>
                    </CardActionArea>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </TabPanel>
        
        <TabPanel value={tabValue} index={2}>
          {filteredLists.length === 0 ? (
            <Box sx={{ p: 3, textAlign: 'center' }}>
              <Typography variant="body1" color="text.secondary">
                {searchQuery || categoryFilter !== 'all' 
                  ? t('lists.noResults') 
                  : t('No system lists available')}
              </Typography>
            </Box>
          ) : (
            <Grid container spacing={2} sx={{ p: 2 }}>
              {filteredLists.map((list) => (
                <Grid item xs={12} sm={6} md={4} key={list.id}>
                  <Card 
                    elevation={2}
                    sx={{ 
                      height: '100%',
                      transition: 'all 0.2s',
                      '&:hover': { transform: 'translateY(-4px)', boxShadow: 4 }
                    }}
                  >
                    <CardActionArea 
                      onClick={() => handleListClick(list.id)}
                      sx={{ height: '100%' }}
                    >
                      <CardContent>
                        <Typography variant="h6" component="div" noWrap sx={{ mb: 1 }}>
                          {list.name}
                        </Typography>
                        
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2, minHeight: '40px' }}>
                          {list.description || t('No description')}
                        </Typography>
                        
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          {list.category && (
                            <Chip 
                              label={list.category} 
                              size="small" 
                              variant="outlined" 
                            />
                          )}
                          <Typography variant="caption" color="text.secondary">
                            {t('lists.itemCount', { count: list.item_count || 0 })}
                          </Typography>
                        </Box>
                      </CardContent>
                    </CardActionArea>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </TabPanel>
      </Paper>
      
      <CreateListDialog 
        open={createDialogOpen} 
        onClose={() => setCreateDialogOpen(false)} 
        onSave={handleCreateList}
        loading={createLoading}
      />
    </Box>
  );
};

export default ListsPage;