import { useBoolean, usePopover } from 'minimal-shared/hooks';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Button from '@mui/material/Button';
import MenuList from '@mui/material/MenuList';
import MenuItem from '@mui/material/MenuItem';
import TableRow from '@mui/material/TableRow';
import Checkbox from '@mui/material/Checkbox';
import TableCell from '@mui/material/TableCell';
import IconButton from '@mui/material/IconButton';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { ConfirmDialog } from 'src/components/custom-dialog';
import { CustomPopover } from 'src/components/custom-popover';

// ----------------------------------------------------------------------

export function CategoryTableRow({
  row,
  selected,
  onSelectRow,
  onEditRow,
  onDeleteRow,
  onToggleStatus,
}) {
  const menuActions = usePopover();
  const confirmDialog = useBoolean();

  const detailsHref = paths.dashboard.catalog.categories.detail(row.id);
  const isActive = row.status === 'active';

  const renderMenuActions = () => (
    <CustomPopover
      open={menuActions.open}
      anchorEl={menuActions.anchorEl}
      onClose={menuActions.onClose}
      slotProps={{ arrow: { placement: 'right-top' } }}
    >
      <MenuList>
        <MenuItem
          onClick={() => {
            onEditRow();
            menuActions.onClose();
          }}
        >
          <Iconify icon="solar:pen-bold" />
          Edit
        </MenuItem>

        <MenuItem
          component={RouterLink}
          href={detailsHref}
          onClick={menuActions.onClose}
        >
          <Iconify icon="mingcute:add-line" />
          Add subcategory
        </MenuItem>

        <MenuItem
          component={RouterLink}
          href={detailsHref}
          onClick={menuActions.onClose}
        >
          <Iconify icon="solar:tag-bold" />
          Add tag
        </MenuItem>

        <MenuItem
          onClick={() => {
            onToggleStatus?.();
            menuActions.onClose();
          }}
          sx={{ color: isActive ? 'warning.main' : 'success.main' }}
        >
          <Iconify icon={isActive ? 'solar:close-circle-bold' : 'solar:check-circle-bold'} />
          {isActive ? 'Set inactive' : 'Set active'}
        </MenuItem>

        <MenuItem
          onClick={() => {
            confirmDialog.onTrue();
            menuActions.onClose();
          }}
          sx={{ color: 'error.main' }}
        >
          <Iconify icon="solar:trash-bin-trash-bold" />
          Delete
        </MenuItem>
      </MenuList>
    </CustomPopover>
  );

  const renderConfirmDialog = () => (
    <ConfirmDialog
      open={confirmDialog.value}
      onClose={confirmDialog.onFalse}
      title="Delete"
      content="Are you sure want to delete?"
      action={
        <Button
          variant="contained"
          color="error"
          onClick={() => {
            onDeleteRow();
            confirmDialog.onFalse();
          }}
        >
          Delete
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
        <TableCell sx={{ whiteSpace: 'nowrap' }}>
          <Link
            component={RouterLink}
            href={detailsHref}
            color="inherit"
            sx={{ cursor: 'pointer' }}
          >
            {row.name}
          </Link>
        </TableCell>
        <TableCell sx={{ whiteSpace: 'nowrap' }}>{row.slug}</TableCell>
        <TableCell>
          <Label variant="soft" color={row.status === 'active' ? 'success' : 'default'}>
            {row.status}
          </Label>
        </TableCell>
        <TableCell>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <IconButton
              color={menuActions.open ? 'inherit' : 'default'}
              onClick={menuActions.onOpen}
            >
              <Iconify icon="eva:more-vertical-fill" />
            </IconButton>
          </Box>
        </TableCell>
      </TableRow>

      {renderMenuActions()}
      {renderConfirmDialog()}
    </>
  );
}
