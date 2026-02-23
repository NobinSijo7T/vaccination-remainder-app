import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BorderRadius, Colors, Spacing, Typography } from '../../theme';
import { VaccineStatus } from '../../types';
import { getStatusColor, getStatusLabel } from '../../utils';

interface StatusBadgeProps {
  status: VaccineStatus | 'approved' | 'pending' | 'rejected' | 'suspended';
  size?: 'sm' | 'md';
}

const STATUS_MAP: Record<string, { bg: string; text: string; label: string }> = {
  completed:  { bg: Colors.successLight, text: Colors.success,  label: 'Completed'  },
  pending:    { bg: Colors.warningLight, text: Colors.warning,  label: 'Upcoming'   },
  missed:     { bg: Colors.errorLight,   text: Colors.error,    label: 'Missed'     },
  approved:   { bg: Colors.successLight, text: Colors.success,  label: 'Approved'   },
  rejected:   { bg: Colors.errorLight,   text: Colors.error,    label: 'Rejected'   },
  suspended:  { bg: '#FEE2E2',           text: '#EF4444',       label: 'Suspended'  },
  scheduled:  { bg: Colors.infoLight,    text: Colors.info,     label: 'Scheduled'  },
  cancelled:  { bg: Colors.gray100,      text: Colors.gray500,  label: 'Cancelled'  },
};

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  const map = STATUS_MAP[status] ?? { bg: Colors.gray100, text: Colors.gray600, label: status };
  const pad = size === 'sm' ? { paddingHorizontal: 8, paddingVertical: 3 } : { paddingHorizontal: 12, paddingVertical: 5 };
  const fs = size === 'sm' ? Typography.fontSize.xs : Typography.fontSize.sm;

  return (
    <View style={[styles.badge, { backgroundColor: map.bg }, pad]}>
      <Text style={[styles.text, { color: map.text, fontSize: fs }]}>{map.label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    borderRadius: BorderRadius.full,
    alignSelf: 'flex-start',
  },
  text: {
    fontWeight: '600',
    textTransform: 'capitalize',
  },
});

export default StatusBadge;
