import { useState } from 'react';
import { useBoolean } from 'minimal-shared/hooks';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import TextField from '@mui/material/TextField';
import CardHeader from '@mui/material/CardHeader';
import DialogTitle from '@mui/material/DialogTitle';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';

import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

export function SellerVerificationDecisionCard({ sellerType, onApprove, onReject }) {
  const requestDialog = useBoolean();
  const [requestMessage, setRequestMessage] = useState('');

  const isInfluencer = sellerType === 'influencer';
  const requestLabel = isInfluencer ? 'Request Audit' : 'Request More Information';
  const requestTitle = isInfluencer ? 'Request audit from team' : 'Request more information';

  const handleSendRequest = () => {
    const subject = encodeURIComponent(
      isInfluencer ? 'Influencer Audit Request' : 'Seller Verification - More Info Needed'
    );
    const body = encodeURIComponent(requestMessage);
    window.location.href = `mailto:team@alutd.com?subject=${subject}&body=${body}`;
    toast.success('Request drafted in your mail client');
    requestDialog.onFalse();
    setRequestMessage('');
  };

  return (
    <>
      <Card>
        <CardHeader title="Admin Decision" subheader="Finalize verification" />

        <Box sx={{ p: 3 }}>
          <Stack spacing={1.5}>
            <Button
              fullWidth
              size="large"
              variant="contained"
              color="success"
              startIcon={<Iconify icon="solar:check-circle-bold" />}
              onClick={onApprove}
            >
              Approve
            </Button>

            <Button
              fullWidth
              size="large"
              variant="contained"
              color="error"
              startIcon={<Iconify icon="solar:close-circle-bold" />}
              onClick={onReject}
            >
              Reject
            </Button>

            <Button
              fullWidth
              size="large"
              variant="outlined"
              color="warning"
              startIcon={<Iconify icon="solar:letter-bold" />}
              onClick={requestDialog.onTrue}
            >
              {requestLabel}
            </Button>
          </Stack>
        </Box>
      </Card>

      <Dialog open={requestDialog.value} onClose={requestDialog.onFalse} fullWidth maxWidth="sm">
        <DialogTitle>{requestTitle}</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            multiline
            minRows={4}
            label="Message"
            placeholder="Describe what you need from the team..."
            value={requestMessage}
            onChange={(event) => setRequestMessage(event.target.value)}
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={requestDialog.onFalse} color="inherit">
            Cancel
          </Button>
          <Button
            variant="contained"
            color="warning"
            onClick={handleSendRequest}
            disabled={!requestMessage.trim()}
          >
            Send to team
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
