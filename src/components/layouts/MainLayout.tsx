import { useState, useEffect } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useTheme } from '../../contexts/ThemeContext'
import { useAuth } from '../../contexts/AuthContext'
import { useI18n } from '../../contexts/I18nContext'

// MUI components
import { 
  AppBar, 
  Box, 
  Toolbar, 
  IconButton, 
  Typography, 
  Drawer, 
  List, 
  ListItem, 
  ListItemIcon, 
  ListItemText, 
  Divider, 
  Avatar, 
  Menu, 
  MenuItem, 
  BottomNavigation, 
  BottomNavigationAction,
  useMediaQuery,
  Tooltip
} from '@mui/material'

// MUI icons
import {
  Menu as MenuIcon,
  Home as HomeIcon,
  Translate as TranslateIcon,
  List as ListIcon,
  BarChart as StatsIcon,
  Settings as SettingsIcon,
  Brightness4 as DarkModeIcon,
  Brightness7 as LightModeIcon,
  AccountCircle,
  Close as CloseIcon,
  Language as LanguageIcon
} from '@mui/icons-material'

const MainLayout = () => {
  const { theme, toggleTheme } = useTheme()
  const { user, signOut } = useAuth()
  const { t, language, changeLanguage, languages } = useI18n()
  const location = useLocation()
  const navigate = useNavigate()
  const isMobile = useMediaQuery('(max-width:768px)')
  
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [profileMenuAnchor, setProfileMenuAnchor] = useState<null | HTMLElement>(null)
  const [languageMenuAnchor, setLanguageMenuAnchor] = useState<null | HTMLElement>(null)
  
  // Close drawer when route changes on mobile
  useEffect(() => {
    if (isMobile) {
      setDrawerOpen(false)
    }
  }, [location.pathname, isMobile])
  
  const handleDrawerToggle = () => {
    setDrawerOpen(!drawerOpen)
  }
  
  const handleProfileMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setProfileMenuAnchor(event.currentTarget)
  }
  
  const handleProfileMenuClose = () => {
    setProfileMenuAnchor(null)
  }
  
  const handleLanguageMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setLanguageMenuAnchor(event.currentTarget)
  }
  
  const handleLanguageMenuClose = () => {
    setLanguageMenuAnchor(null)
  }
  
  const handleSignOut = async () => {
    await signOut()
    handleProfileMenuClose()
    navigate('/login')
  }
  
  const handleLanguageChange = (langCode: string) => {
    changeLanguage(langCode as keyof typeof languages)
    handleLanguageMenuClose()
  }
  
  const navItems = [
    { text: t('nav.home'), icon: <HomeIcon />, path: '/' },
    { text: t('nav.languages'), icon: <TranslateIcon />, path: '/languages' },
    { text: t('nav.statistics'), icon: <StatsIcon />, path: '/statistics' },
    { text: t('nav.settings'), icon: <SettingsIcon />, path: '/settings' },
  ]
  
  const drawer = (
    <Box sx={{ width: 250 }} role="presentation">
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 2 }}>
        <Typography variant="h6" component="div">
          Vocabulum
        </Typography>
        <IconButton onClick={handleDrawerToggle} edge="end">
          <CloseIcon />
        </IconButton>
      </Box>
      <Divider />
      <List>
        {navItems.map((item) => (
          <ListItem 
            button 
            key={item.text} 
            onClick={() => navigate(item.path)}
            selected={location.pathname === item.path}
          >
            <ListItemIcon>
              {item.icon}
            </ListItemIcon>
            <ListItemText primary={item.text} />
          </ListItem>
        ))}
      </List>
      <Divider />
      <Box sx={{ p: 2, mt: 'auto' }}>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          {t('app.version')} 0.1.0
        </Typography>
      </Box>
    </Box>
  )
  
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <AppBar position="fixed" color="primary" elevation={1}>
        <Toolbar>
          <IconButton
            color="inherit"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2 }}
          >
            <MenuIcon />
          </IconButton>
          
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Vocabulum
          </Typography>
          
          <Tooltip title={t('app.toggleTheme')}>
            <IconButton color="inherit" onClick={toggleTheme}>
              {theme === 'dark' ? <LightModeIcon /> : <DarkModeIcon />}
            </IconButton>
          </Tooltip>
          
          <Tooltip title={t('app.changeLanguage')}>
            <IconButton color="inherit" onClick={handleLanguageMenuOpen}>
              <LanguageIcon />
            </IconButton>
          </Tooltip>
          
          <IconButton
            color="inherit"
            onClick={handleProfileMenuOpen}
            edge="end"
          >
            {user?.user_metadata?.avatar_url ? (
              <Avatar 
                src={user.user_metadata.avatar_url} 
                alt={user.email || ''} 
                sx={{ width: 32, height: 32 }}
              />
            ) : (
              <AccountCircle />
            )}
          </IconButton>
        </Toolbar>
      </AppBar>
      
      <Drawer
        anchor="left"
        open={drawerOpen}
        onClose={handleDrawerToggle}
        ModalProps={{ keepMounted: true }}
      >
        {drawer}
      </Drawer>
      
      <Menu
        anchorEl={profileMenuAnchor}
        open={Boolean(profileMenuAnchor)}
        onClose={handleProfileMenuClose}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <MenuItem onClick={() => { navigate('/profile'); handleProfileMenuClose(); }}>
          {t('nav.profile')}
        </MenuItem>
        <MenuItem onClick={handleSignOut}>
          {t('auth.signOut')}
        </MenuItem>
      </Menu>
      
      <Menu
        anchorEl={languageMenuAnchor}
        open={Boolean(languageMenuAnchor)}
        onClose={handleLanguageMenuClose}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        {Object.entries(languages).map(([code, { name, nativeName, flag }]) => (
          <MenuItem 
            key={code} 
            onClick={() => handleLanguageChange(code)}
            selected={language === code}
          >
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Box sx={{ mr: 1 }}>{flag}</Box>
              <Typography variant="body1">{nativeName}</Typography>
            </Box>
          </MenuItem>
        ))}
      </Menu>
      
      {/* Main content */}
      <Box 
        component="main" 
        sx={{ 
          flexGrow: 1, 
          p: 3, 
          mt: { xs: 7, sm: 8 }, 
          mb: { xs: 7, sm: 0 },
          width: '100%',
          maxWidth: '1200px',
          mx: 'auto'
        }}
      >
        <Outlet />
      </Box>
      
      {/* Bottom navigation for mobile */}
      {isMobile && (
        <BottomNavigation
          value={navItems.findIndex(item => item.path === location.pathname)}
          onChange={(_, newValue) => {
            navigate(navItems[newValue].path)
          }}
          showLabels
          sx={{ 
            width: '100%', 
            position: 'fixed', 
            bottom: 0,
            borderTop: 1,
            borderColor: 'divider',
            zIndex: 1100
          }}
        >
          {navItems.map((item) => (
            <BottomNavigationAction 
              key={item.text} 
              label={item.text} 
              icon={item.icon} 
            />
          ))}
        </BottomNavigation>
      )}
    </Box>
  )
}

export default MainLayout