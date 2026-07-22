import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import type { SupportRequestRow } from '../api/types';
import { getDomainVisual, getOrganizationTypeVisual } from '../theme/visuals';
import { EmptyResultsIllustration } from './illustrations';
import { IconBadge } from './IconBadge';
import { StatusChip } from './StatusChip';

const currencyFormatter = new Intl.NumberFormat('he-IL', {
  style: 'currency',
  currency: 'ILS',
  maximumFractionDigits: 0,
});

interface ResultsTableProps {
  rows: SupportRequestRow[];
  total: number;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
}

export function ResultsTable({ rows, total, page, pageSize, onPageChange, onPageSizeChange }: ResultsTableProps) {
  if (rows.length === 0) {
    return (
      <Stack spacing={1} sx={{ alignItems: 'center', py: 5 }}>
        <EmptyResultsIllustration size={140} />
        <Typography color="text.secondary">לא נמצאו בקשות תמיכה התואמות את הסינון שנבחר.</Typography>
      </Stack>
    );
  }

  return (
    <Box>
      <TableContainer sx={{ maxHeight: 520 }}>
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell>גוף מגיש</TableCell>
              <TableCell>סוג גוף</TableCell>
              <TableCell>מחוז</TableCell>
              <TableCell>תחום תמיכה</TableCell>
              <TableCell>כותרת הבקשה</TableCell>
              <TableCell>שנה</TableCell>
              <TableCell>סטטוס</TableCell>
              <TableCell align="left">סכום מבוקש</TableCell>
              <TableCell align="left">סכום מאושר</TableCell>
              <TableCell>תאריך הגשה</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row) => {
              const domainVisual = getDomainVisual(row.supportDomainCode);
              const orgTypeVisual = getOrganizationTypeVisual(row.organizationTypeCode);
              return (
                <TableRow key={row.id} hover>
                  <TableCell>{row.applicantName}</TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                      <IconBadge icon={orgTypeVisual.icon} color={orgTypeVisual.color} size={26} />
                      <span>{row.organizationTypeName}</span>
                    </Stack>
                  </TableCell>
                  <TableCell>{row.districtName}</TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                      <IconBadge icon={domainVisual.icon} color={domainVisual.color} size={26} />
                      <span>{row.supportDomainName}</span>
                    </Stack>
                  </TableCell>
                  <TableCell>{row.title}</TableCell>
                  <TableCell>{row.supportYear}</TableCell>
                  <TableCell>
                    <StatusChip code={row.statusCode} label={row.statusName} />
                  </TableCell>
                  <TableCell align="left" sx={{ fontVariantNumeric: 'tabular-nums' }}>
                    {currencyFormatter.format(row.requestedAmount)}
                  </TableCell>
                  <TableCell align="left" sx={{ fontVariantNumeric: 'tabular-nums' }}>
                    {row.approvedAmount != null ? currencyFormatter.format(row.approvedAmount) : '—'}
                  </TableCell>
                  <TableCell sx={{ fontVariantNumeric: 'tabular-nums' }}>{row.submittedDate}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        component="div"
        count={total}
        page={page - 1}
        onPageChange={(_, newPage) => onPageChange(newPage + 1)}
        rowsPerPage={pageSize}
        onRowsPerPageChange={(e) => onPageSizeChange(Number(e.target.value))}
        rowsPerPageOptions={[10, 25, 50, 100]}
        labelRowsPerPage="שורות בעמוד:"
        labelDisplayedRows={({ from, to, count }) => `${from}–${to} מתוך ${count}`}
      />
    </Box>
  );
}
