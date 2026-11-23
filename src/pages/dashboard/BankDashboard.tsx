import { useState } from 'react';
import {
  Box,
  Button,
  MenuItem,
  Paper,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import NotificationsNoneOutlinedIcon from '@mui/icons-material/NotificationsNoneOutlined';
import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined';
import SmartphoneOutlinedIcon from '@mui/icons-material/SmartphoneOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import AccountBalanceOutlinedIcon from '@mui/icons-material/AccountBalanceOutlined';
import RequestQuoteOutlinedIcon from '@mui/icons-material/RequestQuoteOutlined';
import { Link as RouterLink } from 'react-router-dom';
import BarListCard from '@/components/common/BarListCard';
import ErrorState from '@/components/common/ErrorState';
import FullPageLoader from '@/components/common/FullPageLoader';
import PageHeader from '@/components/common/PageHeader';
import QuickActionsCard, { type QuickAction } from '@/components/common/QuickActionsCard';
import StatCard from '@/components/common/StatCard';
import StatusChip from '@/components/common/StatusChip';
import { useAsyncData } from '@/hooks/useAsyncData';
import { useAppSelector } from '@/redux/hooks';
import { selectUser } from '@/redux/slices/authSlice';
import { PATHS } from '@/routes/paths';
import { dashboardService } from '@/services/dashboard.service';
import type { StatCardData } from '@/types/dashboard';

const ADMIN_ACTIONS: QuickAction[] = [
  { label: 'Send push notification', to: PATHS.pushNotifications, icon: NotificationsNoneOutlinedIcon },
  { label: 'Upload banner', to: PATHS.banners, icon: ImageOutlinedIcon },
  { label: 'Reset customer device', to: PATHS.deviceReset, icon: SmartphoneOutlinedIcon },
  { label: 'Add branch user', to: PATHS.MASTERS.BRANCH_MASTER, icon: AddOutlinedIcon },
];

const USER_ACTIONS: QuickAction[] = [
  { label: 'Review service requests', to: PATHS.serviceRequests, icon: DescriptionOutlinedIcon },
  { label: 'Find a customer', to: PATHS.customers, icon: PeopleAltOutlinedIcon },
];

/** Dashboard for Bank Admin and Bank User. All analytics come from the API. */
export default function BankDashboard() {
  const user = useAppSelector(selectUser);
  const isAdmin = String(user?.userRole ?? user?.role ?? '').toUpperCase().includes('ADMIN');
  const [branch, setBranch] = useState('');
  const { data, loading, error, reload } = useAsyncData(
    () => dashboardService.getBankDashboard(branch || undefined),
    [branch],
  );

  if (!data && loading) return <FullPageLoader />;
  if (!data) return <ErrorState message={error ?? 'Unable to load the dashboard.'} onRetry={reload} />;

  const statsByKey = new Map(data.stats.map((item) => [item.key, item]));
  const dashboardStats: StatCardData[] = [
    { key: 'branches', label: 'Branches', value: statsByKey.get('branches')?.value ?? '0', helper: branch ? 'Selected branch' : 'Bank branches', icon: 'branches' },
    { key: 'users', label: 'Portal users', value: statsByKey.get('users')?.value ?? '0', helper: 'Bank portal users', icon: 'users' },
    { key: 'mobile-users', label: 'Mobile users', value: statsByKey.get('mobile-users')?.value ?? '0', helper: 'Registered mobile users', icon: 'users' },
    { key: 'pending', label: 'Pending requests', value: statsByKey.get('pending')?.value ?? '0', helper: 'Across request modules', helperTone: 'warning', icon: 'requests' },
    { key: 'requests', label: 'Total requests', value: statsByKey.get('requests')?.value ?? '0', helper: 'Across request modules', icon: 'requests' },
  ];
  const branches = data.branches ?? [];
  const leadEnquiries = data.leadEnquiries ?? [];
  const maxRequestCount = Math.max(...leadEnquiries.map((item) => item.count), 1);

  return (
    <Box sx={{ opacity: loading ? 0.6 : 1, transition: 'opacity .2s' }}>
      <PageHeader title="Dashboard" subtitle="Customers, requests and branches for your bank" actions={
        <>
          <Select size="small" displayEmpty value={branch} onChange={(e) => setBranch(e.target.value)} inputProps={{ 'aria-label': 'Filter by branch' }} sx={{ minWidth: 180, fontWeight: 600 }}>
            <MenuItem value="">All branches</MenuItem>
            {branches.map((name) => <MenuItem key={name} value={name}>{name}</MenuItem>)}
          </Select>
          {isAdmin && <Button component={RouterLink} to={PATHS.pushNotifications} variant="contained" startIcon={<NotificationsNoneOutlinedIcon />}>Send notification</Button>}
        </>
      } />
      {error && <Box sx={{ mb: 2 }}><ErrorState message={error} onRetry={reload} /></Box>}
      <Box sx={{ display: 'grid', gap: 2.5, mb: 3, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(5, minmax(0, 1fr))' } }}>
        {dashboardStats.map((stat) => <StatCard key={stat.key} data={stat} />)}
      </Box>
      <Box sx={{ display: 'grid', gap: 2.5, mb: 3, gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 2fr) minmax(0, 1fr)' } }}>
        <Paper variant="outlined" className="app-card" sx={{ p: 2.5, borderRadius: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2.5 }}>
            <Box><Typography variant="subtitle1">Branches</Typography><Typography variant="body2" color="text.secondary">Branches returned by the dashboard API</Typography></Box>
            <Box sx={{ width: 42, height: 42, borderRadius: 2.5, display: 'grid', placeItems: 'center', bgcolor: 'primary.light', color: 'primary.main' }}><AccountBalanceOutlinedIcon fontSize="small" /></Box>
          </Box>
          {branches.length ? <Box sx={{ display: 'grid', gap: 1.25 }}>{branches.map((name) => <Box key={name} sx={{ p: 1.5, borderRadius: 2, bgcolor: 'action.hover' }}><Typography variant="body2" fontWeight={700}>{name}</Typography></Box>)}</Box> : <Typography color="text.secondary">Record not found.</Typography>}
        </Paper>
        <Paper variant="outlined" className="app-card" sx={{ p: 2.5, borderRadius: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2 }}><Box><Typography variant="subtitle1">Request type breakdown</Typography><Typography variant="body2" color="text.secondary">Counts returned by the API</Typography></Box><Box sx={{ width: 42, height: 42, borderRadius: 2.5, display: 'grid', placeItems: 'center', bgcolor: 'primary.light', color: 'primary.main' }}><RequestQuoteOutlinedIcon fontSize="small" /></Box></Box>
          {leadEnquiries.length ? <Box sx={{ display: 'grid', gap: 1.05 }}>{leadEnquiries.map((item) => <Box key={item.label} sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', gap: 1.5, alignItems: 'center' }}><Box sx={{ minWidth: 0 }}><Typography variant="caption" noWrap>{item.label}</Typography><Box sx={{ height: 7, mt: 0.45, borderRadius: 99, bgcolor: 'action.hover', overflow: 'hidden' }}><Box sx={{ width: `${(item.count / maxRequestCount) * 100}%`, height: '100%', bgcolor: 'primary.main', borderRadius: 99 }} /></Box></Box><Typography variant="caption" fontWeight={800}>{item.count}</Typography></Box>)}</Box> : <Typography color="text.secondary">Record not found.</Typography>}
        </Paper>
      </Box>
      <Box sx={{ display: 'grid', gap: 2.5, alignItems: 'start', gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 2fr) minmax(0, 1fr)' } }}>
        <Paper variant="outlined" className="app-card" sx={{ borderRadius: 3, overflow: 'hidden' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 2.5 }}><Typography variant="subtitle1">Recent service requests</Typography><Button component={RouterLink} to={PATHS.serviceRequests} size="small" sx={{ fontWeight: 700 }}>View all requests</Button></Box>
          <TableContainer><Table size="medium"><TableHead><TableRow><TableCell>Request</TableCell><TableCell>Customer</TableCell><TableCell>Type</TableCell><TableCell>Branch</TableCell><TableCell>Submitted</TableCell><TableCell>Status</TableCell><TableCell /></TableRow></TableHead><TableBody>
            {data.recentRequests.map((row) => <TableRow key={row.id} hover><TableCell sx={{ fontWeight: 700 }}>{row.id}</TableCell><TableCell>{row.customer || '—'}</TableCell><TableCell>{row.type}</TableCell><TableCell>{row.branch || '—'}</TableCell><TableCell>{row.submitted || '—'}</TableCell><TableCell><StatusChip status={row.status} /></TableCell><TableCell align="right"><Button component={RouterLink} to={PATHS.serviceRequests} size="small" sx={{ fontWeight: 700 }}>Review</Button></TableCell></TableRow>)}
            {!data.recentRequests.length && <TableRow><TableCell colSpan={7} align="center" sx={{ py: 5, color: 'text.secondary' }}>Record not found.</TableCell></TableRow>}
          </TableBody></Table></TableContainer>
        </Paper>
        <Box sx={{ display: 'grid', gap: 2.5 }}><QuickActionsCard actions={isAdmin ? ADMIN_ACTIONS : USER_ACTIONS} /><BarListCard title="Request counts" items={leadEnquiries} /></Box>
      </Box>
    </Box>
  );
}
