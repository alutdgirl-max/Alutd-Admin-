import { useMemo, useState } from 'react';
import { useBoolean } from 'minimal-shared/hooks';

import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Card from '@mui/material/Card';
import Tabs from '@mui/material/Tabs';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import Tooltip from '@mui/material/Tooltip';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import DialogContent from '@mui/material/DialogContent';

import { Label } from 'src/components/label';
import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

const DOCUMENT_TAB_DEFS = {
  profilePhoto: { id: 'profilePhoto', label: 'Profile Photo' },
  license: { id: 'license', label: 'License' },
  govIdFront: { id: 'govIdFront', label: 'Government ID Front' },
  govIdBack: { id: 'govIdBack', label: 'Government ID Back' },
  businessRegistration: { id: 'businessRegistration', label: 'Business Registration' },
  additional: { id: 'additional', label: 'Additional Documents', isList: true },
};

const TAB_ORDER_BY_TYPE = {
  private_seller: ['profilePhoto', 'license', 'govIdFront', 'govIdBack', 'additional'],
  influencer: ['profilePhoto', 'additional'],
  retailer_boutique: [
    'profilePhoto',
    'license',
    'businessRegistration',
    'govIdFront',
    'additional',
  ],
  consignment_store: [
    'profilePhoto',
    'license',
    'businessRegistration',
    'govIdFront',
    'additional',
  ],
};

// ----------------------------------------------------------------------

export function SellerVerificationDocumentViewer({ sellerType, documents }) {
  const tabs = useMemo(() => {
    const order = TAB_ORDER_BY_TYPE[sellerType] ?? Object.keys(DOCUMENT_TAB_DEFS);
    return order.map((id) => DOCUMENT_TAB_DEFS[id]).filter(Boolean);
  }, [sellerType]);

  const [activeTabId, setActiveTabId] = useState(tabs[0]?.id ?? 'profilePhoto');
  const [docStatuses, setDocStatuses] = useState({});
  const zoomDialog = useBoolean();
  const [zoomedSrc, setZoomedSrc] = useState(null);

  const activeTab = tabs.find((tab) => tab.id === activeTabId) ?? tabs[0];

  const handleMarkVerified = (key) => {
    setDocStatuses((prev) => ({ ...prev, [key]: 'verified' }));
    toast.success('Document marked as verified');
  };

  const handleFlag = (key) => {
    setDocStatuses((prev) => ({ ...prev, [key]: 'flagged' }));
    toast.error('Document flagged for review');
  };

  const handleDownload = (src) => {
    const link = document.createElement('a');
    link.href = src;
    link.download = src.split('/').pop() ?? 'document';
    link.target = '_blank';
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleZoom = (src) => {
    setZoomedSrc(src);
    zoomDialog.onTrue();
  };

  const renderContent = () => {
    if (!activeTab) return null;

    if (activeTab.isList) {
      const list = documents?.additional ?? [];
      if (!list.length) {
        return (
          <Typography variant="body2" sx={{ color: 'text.disabled', p: 3 }}>
            No additional documents uploaded.
          </Typography>
        );
      }
      return (
        <Box
          sx={{
            p: 3,
            display: 'grid',
            gap: 2,
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
          }}
        >
          {list.map((src, index) => {
            const key = `additional_${index}`;
            return (
              <DocumentPanel
                key={key}
                src={src}
                title={`Document ${index + 1}`}
                status={docStatuses[key]}
                onZoom={() => handleZoom(src)}
                onDownload={() => handleDownload(src)}
                onMarkVerified={() => handleMarkVerified(key)}
                onFlag={() => handleFlag(key)}
              />
            );
          })}
        </Box>
      );
    }

    const src = documents?.[activeTab.id];
    if (!src) {
      return (
        <Typography variant="body2" sx={{ color: 'text.disabled', p: 3 }}>
          No document uploaded for this slot.
        </Typography>
      );
    }

    return (
      <Box sx={{ p: 3 }}>
        <DocumentPanel
          src={src}
          title={activeTab.label}
          status={docStatuses[activeTab.id]}
          onZoom={() => handleZoom(src)}
          onDownload={() => handleDownload(src)}
          onMarkVerified={() => handleMarkVerified(activeTab.id)}
          onFlag={() => handleFlag(activeTab.id)}
        />
      </Box>
    );
  };

  return (
    <>
      <Card>
        <CardHeader title="Document Viewer" subheader="Review uploaded documents" />

        <Tabs
          value={activeTabId}
          onChange={(_, value) => setActiveTabId(value)}
          variant="scrollable"
          allowScrollButtonsMobile
          sx={{ px: 3, borderBottom: 1, borderColor: 'divider' }}
        >
          {tabs.map((tab) => (
            <Tab key={tab.id} value={tab.id} label={tab.label} />
          ))}
        </Tabs>

        {renderContent()}
      </Card>

      <Dialog open={zoomDialog.value} onClose={zoomDialog.onFalse} maxWidth="lg" fullWidth>
        <DialogContent sx={{ p: 0, bgcolor: 'common.black' }}>
          {zoomedSrc ? (
            <Box
              component="img"
              src={zoomedSrc}
              alt="Zoomed document"
              sx={{ width: '100%', height: 'auto', display: 'block' }}
            />
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}

// ----------------------------------------------------------------------

function DocumentPanel({ src, title, status, onZoom, onDownload, onMarkVerified, onFlag }) {
  return (
    <Stack spacing={1.5}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="subtitle2">{title}</Typography>
        {status ? (
          <Label
            variant="soft"
            color={status === 'verified' ? 'success' : status === 'flagged' ? 'error' : 'default'}
          >
            {status === 'verified' ? 'Verified' : status === 'flagged' ? 'Flagged' : status}
          </Label>
        ) : null}
      </Box>

      <Box
        sx={{
          position: 'relative',
          borderRadius: 1.5,
          overflow: 'hidden',
          bgcolor: 'background.neutral',
          aspectRatio: '4 / 3',
        }}
      >
        <Box
          component="img"
          src={src}
          alt={title}
          sx={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            cursor: 'zoom-in',
          }}
          onClick={onZoom}
        />

        <Box
          sx={{
            position: 'absolute',
            top: 8,
            right: 8,
            display: 'flex',
            gap: 0.5,
            bgcolor: 'rgba(0,0,0,0.5)',
            borderRadius: 1,
            p: 0.5,
          }}
        >
          <Tooltip title="Zoom">
            <IconButton size="small" onClick={onZoom} sx={{ color: 'common.white' }}>
              <Iconify icon="solar:magnifer-zoom-in-bold" width={18} />
            </IconButton>
          </Tooltip>
          <Tooltip title="Download">
            <IconButton size="small" onClick={onDownload} sx={{ color: 'common.white' }}>
              <Iconify icon="eva:download-outline" width={18} />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      <Stack direction="row" spacing={1}>
        <Button
          size="small"
          variant="outlined"
          color="success"
          startIcon={<Iconify icon="solar:check-circle-bold" />}
          onClick={onMarkVerified}
        >
          Mark Verified
        </Button>
        <Button
          size="small"
          variant="outlined"
          color="error"
          startIcon={<Iconify icon="solar:flag-bold" />}
          onClick={onFlag}
        >
          Flag Document
        </Button>
      </Stack>
    </Stack>
  );
}
