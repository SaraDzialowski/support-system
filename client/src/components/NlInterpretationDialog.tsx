import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import ReplayRoundedIcon from '@mui/icons-material/ReplayRounded';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { IconBadge } from './IconBadge';
import { QuestionCard } from './QuestionCard';
import { BRAND } from '../theme/palette';
import { tonalChipSx } from '../theme/tonalStyles';

const CHIP_COLORS = [BRAND.blue.main, BRAND.purple.main, BRAND.turquoise.dark, BRAND.orange.dark, BRAND.pink.dark];

interface NlInterpretationDialogProps {
  open: boolean;
  question: string;
  matchedTerms: string[];
  running: boolean;
  error?: boolean;
  onTryAgain: () => void;
  onConfirm: () => void;
}

/** Shown right after "פרש שאלה" so the user can judge the interpretation before spending a real search on it — confirm to run it, or go back and rephrase if the parser got it wrong. */
export function NlInterpretationDialog({
  open,
  question,
  matchedTerms,
  running,
  error,
  onTryAgain,
  onConfirm,
}: NlInterpretationDialogProps) {
  return (
    <Dialog open={open} onClose={onTryAgain} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <IconBadge icon={AutoAwesomeRoundedIcon} color={BRAND.purple.main} size={36} />
        הפרשנות של המערכת
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2}>
          <QuestionCard question={question} />

          {matchedTerms.length > 0 && (
            <Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 0.75 }}>
                ביטויים שזוהו בטקסט:
              </Typography>
              <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
                {matchedTerms.map((term, i) => (
                  <Chip
                    key={`${term}-${i}`}
                    label={term}
                    variant="outlined"
                    sx={{ ...tonalChipSx(CHIP_COLORS[i % CHIP_COLORS.length]), borderRadius: 999 }}
                  />
                ))}
              </Stack>
            </Box>
          )}

          <Typography variant="body2" color="text.secondary">
            אם הפרשנות לא מדויקת, אפשר לחזור ולנסח את השאלה מחדש.
          </Typography>

          {error && <Alert severity="error">הרצת השאילתה נכשלה. נסו שוב.</Alert>}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button startIcon={<ReplayRoundedIcon />} onClick={onTryAgain}>
          לא מדויק, לנסח מחדש
        </Button>
        <Button variant="contained" color="secondary" onClick={onConfirm} loading={running}>
          הרצת השאילתה
        </Button>
      </DialogActions>
    </Dialog>
  );
}
