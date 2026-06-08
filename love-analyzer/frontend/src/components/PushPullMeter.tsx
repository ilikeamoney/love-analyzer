import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { theme } from '../styles/theme';

interface PushPullMeterProps {
  value: number; // 0 (Passive) to 10 (Aggressive)
}

export const PushPullMeter: React.FC<PushPullMeterProps> = ({ value }) => {
  const percentage = (value / 10) * 100;
  
  let label = "Balanced";
  if (value < 4) label = "Passive (밀)";
  if (value > 6) label = "Aggressive (당)";

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Push-Pull Balance (밀당 지수)</Text>
      <View style={styles.meterTrack}>
        <View style={[styles.meterFill, { width: `${percentage}%` }]} />
        <View style={[styles.needle, { left: `${percentage}%` }]} />
      </View>
      <View style={styles.labelRow}>
        <Text style={styles.label}>Passive</Text>
        <Text style={styles.currentLabel}>{label}</Text>
        <Text style={styles.label}>Aggressive</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginVertical: theme.spacing.md,
    width: '100%',
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
    textAlign: 'center',
  },
  meterTrack: {
    height: 12,
    backgroundColor: '#eee',
    borderRadius: 6,
    overflow: 'visible',
    position: 'relative',
    width: '100%',
  },
  meterFill: {
    height: '100%',
    backgroundColor: theme.colors.primary,
    borderRadius: 6,
  },
  needle: {
    position: 'absolute',
    top: -4,
    width: 20,
    height: 20,
    backgroundColor: theme.colors.secondary,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#fff',
    transform: [{ translateX: -10 }],
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: theme.spacing.sm,
  },
  label: {
    fontSize: 12,
    color: '#999',
  },
  currentLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.secondary,
  },
});
