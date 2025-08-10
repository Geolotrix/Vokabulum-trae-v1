import { useEffect, useState } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import { useTheme } from '../../contexts/ThemeContext'
import { useAuth } from '../../contexts/AuthContext'
import { useI18n } from '../../contexts/I18nContext'

// MUI components
import { 
  Box, 
  Container, 
  Paper, 
  Typography, 
  IconButton,
  Menu,
  MenuItem,
  Tooltip
} from '@mui/material'

// MUI icons
import {
  Brightness4 as DarkModeIcon,
  Brightness7 as LightModeIcon,
  Language as LanguageIcon
} from '@mui/icons-material'

const AuthLayout = () => {
  const { theme, toggleTheme } = useTheme()
  const { user, loading } = useAuth()
  const { t, language, changeLanguage, languages } = useI18n()
  const navigate = useNavigate()
  
  const [languageMenuAnchor, setLanguageMenuAnchor] = useState<null | HTMLElement>(null)
  
  // Redirect if user is already logged in
  useEffect(() => {
    if (user && !loading) {
      navigate('/')
    }
  }, [user, loading, navigate])
  
  const handleLanguageMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setLanguageMenuAnchor(event.currentTarget)
  }
  
  const handleLanguageMenuClose = () => {
    setLanguageMenuAnchor(null)
  }
  
  const handleLanguageChange = (langCode: string) => {
    changeLanguage(langCode as keyof typeof languages)
    handleLanguageMenuClose()
  }
  
  if (loading) {
    return <div className="loading-screen">Loading...</div>
  }
  
  return (
    <Box 
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: theme === 'dark' ? 'background.default' : 'primary.light',
        backgroundImage: theme === 'dark' 
          ? 'linear-gradient(rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0.7)), url(/auth-bg-dark.svg)' 
          : 'linear-gradient(rgba(255, 255, 255, 0.9), rgba(255, 255, 255, 0.9)), url(/auth-bg-light.svg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <Box 
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          p: 2,
          width: '100%'
        }}
      >
        <Typography 
          variant="h5" 
          component="div" 
          sx={{ 
            fontWeight: 'bold',
            color: theme === 'dark' ? 'white' : 'primary.main'
          }}
        >
          Vocabulum
        </Typography>
        
        <Box>
          <Tooltip title={t('app.toggleTheme')}>
            <IconButton onClick={toggleTheme} sx={{ color: theme === 'dark' ? 'white' : 'primary.main' }}>
              {theme === 'dark' ? <LightModeIcon /> : <DarkModeIcon />}
            </IconButton>
          </Tooltip>
          
          <Tooltip title={t('app.changeLanguage')}>
            <IconButton 
              onClick={handleLanguageMenuOpen} 
              sx={{ color: theme === 'dark' ? 'white' : 'primary.main' }}
            >
              <LanguageIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>
      
      <Container 
        maxWidth="sm" 
        sx={{ 
          display: 'flex', 
          flexDirection: 'column', 
          justifyContent: 'center',
          flexGrow: 1,
          py: 4
        }}
      >
        <Paper 
          elevation={6} 
          sx={{ 
            p: { xs: 3, sm: 4 }, 
            borderRadius: 2,
            backgroundColor: theme === 'dark' ? 'background.paper' : 'white'
          }}
        >
          <Outlet />
        </Paper>
      </Container>
      
      <Box 
        component="footer" 
        sx={{ 
          p: 2, 
          textAlign: 'center',
          color: theme === 'dark' ? 'white' : 'text.secondary'
        }}
      >
        <Typography variant="body2">
          © {new Date().getFullYear()} Vocabulum. {t('app.allRightsReserved')}
        </Typography>
      </Box>
      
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
    </Box>
  )
}

export default AuthLayout