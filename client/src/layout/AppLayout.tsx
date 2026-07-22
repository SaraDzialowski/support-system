import AccountBalanceRoundedIcon from '@mui/icons-material/AccountBalanceRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import BookmarksRoundedIcon from '@mui/icons-material/BookmarksRounded';
import HomeRoundedIcon from '@mui/icons-material/HomeRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import { useQueryClient } from '@tanstack/react-query';
import { useLocation, useNavigate, Outlet } from 'react-router-dom';
import { getCurrentRole, setCurrentRole, USER_ROLES } from '../api/client';
import { useState } from 'react';
import { IconBadge } from '../components/IconBadge';
import { BRAND } from '../theme/palette';

const NAV_ITEMS = [
  { path: '/', label: 'דף הבית', icon: HomeRoundedIcon },
  { path: '/search', label: 'חיפוש בקשות תמיכה', icon: SearchRoundedIcon },
  { path: '/saved-queries', label: 'שאילתות שמורות', icon: BookmarksRoundedIcon },
  { path: '/nl-query', label: 'שאילתה בשפה חופשית', icon: AutoAwesomeRoundedIcon },
];

export function AppLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [role, setRole] = useState(getCurrentRole());

  const activeTab =
    NAV_ITEMS.find((item) => item.path !== '/' && location.pathname.startsWith(item.path))?.path ?? '/';

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <AppBar
        position="sticky"
        color="inherit"
        sx={{
          bgcolor: 'background.paper',
          borderTop: '3px solid',
          borderTopColor: BRAND.blue.main,
        }}
      >
        <Toolbar sx={{ gap: 2 }}>
          <Box
            onClick={() => navigate('/')}
            sx={{ display: 'flex', alignItems: 'center', gap: 2, flexGrow: 1, cursor: 'pointer' }}
          >
            <IconBadge icon={AccountBalanceRoundedIcon} color={BRAND.blue.main} size={42} />
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1.1 }}>
                מערכת תמיכות רוחבית
              </Typography>
              <Typography variant="caption" color="text.secondary">
                משרד התרבות והספורט &middot; אבטיפוס (POC)
              </Typography>
            </Box>
          </Box>
          <Select
            size="small"
            value={role}
            onChange={(e) => {
              const next = e.target.value as typeof role;
              setRole(next);
              setCurrentRole(next);
              queryClient.invalidateQueries();
            }}
            sx={{ minWidth: 160, bgcolor: 'background.paper', borderRadius: 2 }}
          >
            {USER_ROLES.map((r) => (
              <MenuItem key={r.value} value={r.value}>
                {r.label}
              </MenuItem>
            ))}
          </Select>
        </Toolbar>
        <Tabs
          value={activeTab}
          onChange={(_, value) => navigate(value)}
          centered
          textColor="primary"
          indicatorColor="primary"
          sx={{
            px: 2,
            minHeight: 52,
            '& .MuiTab-root': {
              borderRadius: '10px 10px 0 0',
              minHeight: 52,
              mx: 0.5,
              fontSize: '0.95rem',
              transition: 'background-color 0.15s',
            },
            '& .MuiTab-root.Mui-selected': {
              bgcolor: alpha(BRAND.blue.main, 0.08),
              color: BRAND.blue.main,
            },
            '& .MuiTab-root:hover': {
              bgcolor: alpha(BRAND.blue.main, 0.05),
            },
            '& .MuiTab-iconWrapper': {
              fontSize: 24,
            },
          }}
        >
          {NAV_ITEMS.map((item) => (
            <Tab key={item.path} value={item.path} label={item.label} icon={<item.icon />} iconPosition="start" />
          ))}
        </Tabs>
      </AppBar>

      <Container maxWidth="xl" sx={{ flexGrow: 1, py: 4 }}>
        <Outlet />
      </Container>

      <Box component="footer" sx={{ py: 2, textAlign: 'center', color: 'text.secondary' }}>
        <Typography variant="caption">
          מערכת תמיכות רוחבית — אבטיפוס לצרכי הדגמה בלבד. אין להזין מידע אמיתי.
        </Typography>
      </Box>
    </Box>
  );
}
