import { useBoolean } from 'minimal-shared/hooks';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Avatar from '@mui/material/Avatar';
import Tooltip from '@mui/material/Tooltip';
import TableRow from '@mui/material/TableRow';
import Checkbox from '@mui/material/Checkbox';
import TableCell from '@mui/material/TableCell';
import IconButton from '@mui/material/IconButton';

import { RouterLink } from 'src/routes/components';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { ConfirmDialog } from 'src/components/custom-dialog';

import { UserQuickEditForm } from './user-quick-edit-form';

// ----------------------------------------------------------------------

export function UserTableRow({
  row,
  selected,
  editHref,
  onSelectRow,
  onToggleStatus,
  showCompany = true,
  showRole = true,
  linkName = true,
}) {
  const confirmDialog = useBoolean();
  const quickEditForm = useBoolean();

  const isActive = row.status === 'active';

  const renderQuickEditForm = () => (
    <UserQuickEditForm
      currentUser={row}
      open={quickEditForm.value}
      onClose={quickEditForm.onFalse}
    />
  );

  const renderConfirmDialog = () => (
    <ConfirmDialog
      open={confirmDialog.value}
      onClose={confirmDialog.onFalse}
      title={isActive ? 'Deactivate' : 'Activate'}
      content={
        isActive
          ? 'Are you sure want to deactivate this user?'
          : 'Are you sure want to activate this user?'
      }
      action={
        <Button
          variant="contained"
          color={isActive ? 'error' : 'success'}
          onClick={() => {
            onToggleStatus(!isActive);
            confirmDialog.onFalse();
          }}
        >
          {isActive ? 'Deactivate' : 'Activate'}
        </Button>
      }
    />
  );

  return (
    <>
      <TableRow hover selected={selected} aria-checked={selected} tabIndex={-1}>
        <TableCell padding="checkbox">
          <Checkbox
            checked={selected}
            onClick={onSelectRow}
            slotProps={{
              input: {
                id: `${row.id}-checkbox`,
                'aria-label': `${row.id} checkbox`,
              },
            }}
          />
        </TableCell>

        <TableCell>
          <Box sx={{ gap: 2, display: 'flex', alignItems: 'center' }}>
            <Avatar alt={row.name} src={row.avatarUrl || undefined}>
              {getNameInitials(row.name)}
            </Avatar>

            <Stack sx={{ typography: 'body2', flex: '1 1 auto', alignItems: 'flex-start' }}>
              {linkName ? (
                <Link
                  component={RouterLink}
                  href={editHref}
                  color="inherit"
                  sx={{ cursor: 'pointer' }}
                >
                  {row.name}
                </Link>
              ) : (
                <Box component="span">{row.name}</Box>
              )}
              <Box component="span" sx={{ color: 'text.disabled' }}>
                {row.email}
              </Box>
            </Stack>
          </Box>
        </TableCell>

        <TableCell sx={{ whiteSpace: 'nowrap' }}>{row.phoneNumber}</TableCell>

        {showCompany && <TableCell sx={{ whiteSpace: 'nowrap' }}>{row.company}</TableCell>}

        {showRole && <TableCell sx={{ whiteSpace: 'nowrap' }}>{row.role}</TableCell>}

        <TableCell>
          <Label
            variant="soft"
            color={
              (row.status === 'active' && 'success') ||
              (row.status === 'inactive' && 'error') ||
              'default'
            }
          >
            {row.status}
          </Label>
        </TableCell>

        <TableCell>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Tooltip title="Quick edit" placement="top" arrow>
              <IconButton
                color={quickEditForm.value ? 'inherit' : 'default'}
                onClick={quickEditForm.onTrue}
              >
                <Iconify icon="solar:pen-bold" />
              </IconButton>
            </Tooltip>

            <Tooltip title={isActive ? 'Deactivate' : 'Activate'} placement="top" arrow>
              <IconButton
                color={isActive ? 'error' : 'success'}
                onClick={confirmDialog.onTrue}
              >
                <Iconify
                  icon={isActive ? 'solar:forbidden-circle-bold' : 'solar:check-circle-bold'}
                />
              </IconButton>
            </Tooltip>
          </Box>
        </TableCell>
      </TableRow>

      {renderQuickEditForm()}
      {renderConfirmDialog()}
    </>
  );
}

// ----------------------------------------------------------------------

function getNameInitials(name) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (!parts.length) {
    return '?';
  }

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return `${parts[0][0] || ''}${parts[1][0] || ''}`.toUpperCase();
}
