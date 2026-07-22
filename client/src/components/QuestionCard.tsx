import FormatQuoteRoundedIcon from '@mui/icons-material/FormatQuoteRounded';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import { BRAND } from '../theme/palette';

interface QuestionCardProps {
  question: string | undefined;
  loading?: boolean;
}

/** The Hebrew "שאלה קריאה" the system phrased from the current filters — shown before running, so the user confirms the question before seeing results. Turquoise accent (not the primary blue) so it reads as its own distinct element rather than blending into the buttons/header. */
export function QuestionCard({ question, loading }: QuestionCardProps) {
  return (
    <Paper
      variant="outlined"
      sx={{
        p: 2.5,
        display: 'flex',
        gap: 1.5,
        alignItems: 'flex-start',
        borderInlineStart: '4px solid',
        borderInlineStartColor: BRAND.turquoise.main,
        bgcolor: BRAND.turquoise.tint,
      }}
    >
      <FormatQuoteRoundedIcon sx={{ color: BRAND.turquoise.dark, mt: 0.25 }} />
      {loading ? (
        <Skeleton variant="text" width="70%" height={28} />
      ) : (
        <Box>
          <Typography variant="overline" color="text.secondary" sx={{ display: 'block', lineHeight: 1 }}>
            השאלה שנוסחה
          </Typography>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            {question || 'הצג את כלל בקשות התמיכה.'}
          </Typography>
        </Box>
      )}
    </Paper>
  );
}
