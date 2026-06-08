import React, { useState } from 'react';
import { View, Text, Modal, StyleSheet, TouchableOpacity } from 'react-native';
import { VictoryChart, VictoryScatter, VictoryAxis, VictoryTheme } from 'victory-native';
import { theme } from '../styles/theme';

interface SentenceData {
  text: string;
  interest: number;
  expression: number;
  courage: number;
  reasoning: string;
}

interface AnalysisGraphProps {
  data: SentenceData[];
}

export const AnalysisGraph: React.FC<AnalysisGraphProps> = ({ data }) => {
  const [selectedPoint, setSelectedPoint] = useState<SentenceData | null>(null);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Signal Analysis Graph</Text>
      <VictoryChart
        theme={VictoryTheme.material}
        domain={{ x: [0, 10], y: [0, 10] }}
        padding={{ top: 20, bottom: 50, left: 50, right: 20 }}
      >
        <VictoryAxis
          label="Interest Weight"
          style={{ axisLabel: { padding: 30 } }}
        />
        <VictoryAxis
          dependentAxis
          label="Expression Weight"
          style={{ axisLabel: { padding: 35 } }}
        />
        <VictoryScatter
          data={data}
          x="interest"
          y="expression"
          size={7}
          style={{ data: { fill: theme.colors.secondary } }}
          events={[{
            target: "data",
            eventHandlers: {
              onPressIn: () => {
                return [
                  {
                    target: "data",
                    mutation: (props) => {
                      setSelectedPoint(props.datum);
                      return null;
                    }
                  }
                ];
              }
            }
          }]}
        />
      </VictoryChart>

      <Modal
        visible={!!selectedPoint}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedPoint(null)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay} 
          activeOpacity={1} 
          onPress={() => setSelectedPoint(null)}
        >
          <View style={styles.modalContent}>
            {selectedPoint && (
              <>
                <Text style={styles.modalSentence}>"{selectedPoint.text}"</Text>
                <View style={styles.scoreRow}>
                  <Text style={styles.scoreText}>Interest: {selectedPoint.interest}</Text>
                  <Text style={styles.scoreText}>Expression: {selectedPoint.expression}</Text>
                </View>
                <Text style={styles.courageText}>
                  상대방이 이 말을 하기 위해 {selectedPoint.courage}%의 용기를 냈습니다!
                </Text>
                <Text style={styles.reasoningText}>{selectedPoint.reasoning}</Text>
                <TouchableOpacity 
                  style={styles.closeButton} 
                  onPress={() => setSelectedPoint(null)}
                >
                  <Text style={styles.closeButtonText}>Close</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    alignItems: 'center',
    marginVertical: theme.spacing.md,
    width: '100%',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.lg,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.xl,
    width: '100%',
    elevation: 5,
  },
  modalSentence: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.secondary,
    marginBottom: theme.spacing.md,
    fontStyle: 'italic',
  },
  scoreRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: theme.spacing.md,
  },
  scoreText: {
    fontSize: 14,
    color: theme.colors.text,
  },
  courageText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FF6B6B',
    textAlign: 'center',
    marginBottom: theme.spacing.md,
  },
  reasoningText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: theme.spacing.lg,
  },
  closeButton: {
    backgroundColor: theme.colors.primary,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
  },
  closeButtonText: {
    color: theme.colors.secondary,
    fontWeight: 'bold',
  },
});
