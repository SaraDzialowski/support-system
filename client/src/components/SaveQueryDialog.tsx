import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';

interface SaveQueryDialogProps {
  open: boolean;
  question: string;
  onClose: () => void;
  onSave: (name: string, description: string) => void;
  saving: boolean;
  error?: string;
}

export function SaveQueryDialog({ open, question, onClose, onSave, saving, error }: SaveQueryDialogProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const handleClose = () => {
    setName('');
    setDescription('');
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>שמירת שאילתה</DialogTitle>
      <DialogContent>
        <DialogContentText sx={{ mb: 2 }}>{question}</DialogContentText>
        <Stack spacing={2}>
          <TextField
            autoFocus
            label="שם השאילתה"
            value={name}
            onChange={(e) => setName(e.target.value)}
            fullWidth
            required
          />
          <TextField
            label="תיאור (אופציונלי)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            fullWidth
            multiline
            minRows={2}
          />
          {error && <Alert severity="error">{error}</Alert>}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>ביטול</Button>
        <Button
          variant="contained"
          disabled={!name.trim()}
          loading={saving}
          onClick={() => onSave(name.trim(), description.trim())}
        >
          שמירה
        </Button>
      </DialogActions>
    </Dialog>
  );
}
