import { m } from 'framer-motion';
import { useBoolean } from 'minimal-shared/hooks';
import { useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Badge from '@mui/material/Badge';
import Stack from '@mui/material/Stack';
import Drawer from '@mui/material/Drawer';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';

import { paths } from 'src/routes/paths';

import {
  useClearAllAdminNotificationsMutation,
  useGetAdminNotificationCountQuery,
  useListAdminNotificationsQuery,
  useMarkAdminNotificationReadMutation,
  useMarkAllAdminNotificationsReadMutation,
} from 'src/redux/api/notifications-api';

import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';
import { EmptyContent } from 'src/components/empty-content';
import { ConfirmDialog } from 'src/components/custom-dialog';
import { varTap, varHover, transitionTap } from 'src/components/animate';

import { getErrorMessage } from 'src/auth/utils/error-message';
import { getAdminAccessToken } from 'src/auth/context/jwt/token';

import { NotificationItem } from './notification-item';

// ----------------------------------------------------------------------

const PAGE_SIZE = 10;

export function NotificationsDrawer({ sx, ...other }) {
  const { value: open, onFalse: onClose, onTrue: onOpen } = useBoolean();
  const confirmClear = useBoolean();
  const [pageNumber, setPageNumber] = useState(1);
  const [actionsReady, setActionsReady] = useState(false);
  const [dismissedNotificationIds, setDismissedNotificationIds] = useState(() => new Set());

  const hasToken = Boolean(getAdminAccessToken());

  const { data: unreadCount = 0 } = useGetAdminNotificationCountQuery(undefined, {
    skip: !hasToken,
    refetchOnFocus: true,
  });

  const { data, isLoading, isFetching } = useListAdminNotificationsQuery(
    { pageNumber, pageSize: PAGE_SIZE },
    { skip: !hasToken || !open }
  );

  const [markAllAsRead, { isLoading: isMarkingRead }] = useMarkAllAdminNotificationsReadMutation();
  const [markNotificationAsRead] = useMarkAdminNotificationReadMutation();
  const [clearAll, { isLoading: isClearing }] = useClearAllAdminNotificationsMutation();

  const notifications = (data?.notifications ?? [])
    .map(mapNotification)
    .filter(
      (notification) =>
        notification.isUnRead && !dismissedNotificationIds.has(notification.id)
    );
  const pagination = data?.pagination ?? {
    pageNumber,
    pageSize: PAGE_SIZE,
    totalCount: unreadCount,
    totalPages: 1,
  };
  const totalUnRead = unreadCount;
  const isBusy = isMarkingRead || isClearing;

  useEffect(() => {
    if (!open) {
      setActionsReady(false);
      return undefined;
    }

    const timer = window.setTimeout(() => setActionsReady(true), 350);
    return () => window.clearTimeout(timer);
  }, [open]);

  const handleOpen = useCallback(
    (event) => {
      event?.stopPropagation?.();
      event?.preventDefault?.();
      setPageNumber(1);
      onOpen();
    },
    [onOpen]
  );

  const handleMarkAllAsRead = async () => {
    try {
      const result = await markAllAsRead().unwrap();
      const count = result?.updatedCount ?? 0;
      toast.success(
        count ? `${count} notification${count === 1 ? '' : 's'} marked as read.` : 'No unread notifications.'
      );
      setPageNumber(1);
    } catch (error) {
      toast.error(getErrorMessage(error) || 'Failed to mark notifications as read.');
    }
  };

  const handleNotificationClick = useCallback(
    (notification) => {
      setDismissedNotificationIds((ids) => new Set(ids).add(notification.id));
      onClose();

      markNotificationAsRead(notification.id)
        .unwrap()
        .catch((error) => {
          setDismissedNotificationIds((ids) => {
            const updatedIds = new Set(ids);
            updatedIds.delete(notification.id);
            return updatedIds;
          });
          toast.error(getErrorMessage(error) || 'Failed to mark notification as read.');
        });
    },
    [markNotificationAsRead, onClose]
  );

  const handleClearAll = async () => {
    try {
      const result = await clearAll().unwrap();
      const count = result?.deletedCount ?? 0;
      toast.success(
        count ? `${count} notification${count === 1 ? '' : 's'} cleared.` : 'No unread notifications.'
      );
      confirmClear.onFalse();
      setPageNumber(1);
    } catch (error) {
      toast.error(getErrorMessage(error) || 'Failed to clear notifications.');
    }
  };

  const renderHead = () => (
    <Box
      sx={{
        py: 2,
        pr: 1,
        pl: 2.5,
        minHeight: 68,
        display: 'flex',
        alignItems: 'center',
      }}
    >
      <Typography variant="h6" sx={{ flexGrow: 1 }}>
        Notifications
      </Typography>

      {!!totalUnRead && actionsReady ? (
        <Tooltip title="Mark all as read">
          <IconButton
            type="button"
            color="primary"
            onClick={handleMarkAllAsRead}
            disabled={isBusy}
          >
            <Iconify icon="eva:done-all-fill" />
          </IconButton>
        </Tooltip>
      ) : null}

      <IconButton onClick={onClose} sx={{ display: { xs: 'inline-flex', sm: 'none' } }}>
        <Iconify icon="mingcute:close-line" />
      </IconButton>
    </Box>
  );

  const renderList = () => {
    if (isLoading) {
      return (
        <Stack spacing={2} sx={{ p: 2.5 }}>
          <Skeleton variant="rounded" height={72} />
          <Skeleton variant="rounded" height={72} />
          <Skeleton variant="rounded" height={72} />
        </Stack>
      );
    }

    if (!notifications.length) {
      return (
        <EmptyContent
          title="No unread notifications"
          description="New product and seller review alerts will show up here."
          sx={{ py: 10 }}
        />
      );
    }

    return (
      <Scrollbar>
        <Box component="ul" sx={{ opacity: isFetching ? 0.6 : 1 }}>
          {notifications.map((notification) => (
            <Box component="li" key={notification.id} sx={{ display: 'flex' }}>
              <NotificationItem
                notification={notification}
                onNavigate={() => handleNotificationClick(notification)}
              />
            </Box>
          ))}
        </Box>
      </Scrollbar>
    );
  };

  return (
    <>
      <IconButton
        component={m.button}
        whileTap={varTap(0.96)}
        whileHover={varHover(1.04)}
        transition={transitionTap()}
        aria-label="Notifications button"
        onClick={handleOpen}
        sx={sx}
        {...other}
      >
        <Badge badgeContent={totalUnRead} color="error">
          <Iconify width={24} icon="solar:bell-bing-bold-duotone" />
        </Badge>
      </IconButton>

      <Drawer
        open={open}
        onClose={onClose}
        anchor="right"
        slotProps={{
          root: { disableAutoFocus: true, disableEnforceFocus: true },
          backdrop: { invisible: true },
          paper: { sx: { width: 1, maxWidth: 420 } },
        }}
      >
        {renderHead()}
        {renderList()}

        <Box sx={{ p: 1, display: 'flex', gap: 1 }}>
          {pagination.totalPages > 1 ? (
            <>
              <Button
                fullWidth
                size="large"
                color="inherit"
                disabled={pageNumber <= 1 || isBusy}
                onClick={() => setPageNumber((page) => Math.max(1, page - 1))}
              >
                Previous
              </Button>
              <Button
                fullWidth
                size="large"
                color="inherit"
                disabled={pageNumber >= pagination.totalPages || isBusy}
                onClick={() => setPageNumber((page) => page + 1)}
              >
                Next
              </Button>
            </>
          ) : null}

          <Button
            fullWidth
            size="large"
            color="error"
            disabled={!totalUnRead || isBusy || !actionsReady}
            onClick={confirmClear.onTrue}
          >
            Clear all
          </Button>
        </Box>
      </Drawer>

      <ConfirmDialog
        open={confirmClear.value}
        onClose={confirmClear.onFalse}
        title="Clear notifications"
        content="Are you sure you want to delete all unread notifications?"
        action={
          <Button variant="contained" color="error" onClick={handleClearAll} disabled={isClearing}>
            Clear all
          </Button>
        }
      />
    </>
  );
}

function mapNotification(notification) {
  const isProduct = notification.type === 'PRODUCT_SUBMITTED' || notification.referenceType === 'listing';
  const isSubmittedProduct = notification.type === 'PRODUCT_SUBMITTED';
  const href = isProduct
    ? `${paths.dashboard.product.root}${isSubmittedProduct ? '?status=submitted' : ''}`
    : notification.referenceId
      ? paths.dashboard.sellers.detail(notification.referenceId)
      : paths.dashboard.sellers.list;

  return {
    id: notification.id,
    type: notification.type,
    title: notification.title || 'Notification',
    message: notification.message || '',
    category: isProduct ? 'Product' : 'Seller',
    href,
    createdAt: notification.createdAt,
    isUnRead: !notification.isRead && !notification.readAt,
    actorName: notification.actor?.fullName || '',
  };
}
