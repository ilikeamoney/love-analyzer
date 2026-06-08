# Result UI Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement the Result UI including a 2D Scatter Plot, Push-Pull Meter, and a comprehensive Result Screen for the Love Signal Analyzer.

**Architecture:** Functional components using React Native, Victory Native for charting, and Lucide Icons for visual elements. Data flows from props/mock data to specialized components.

**Tech Stack:** React Native, Expo, Victory Native, Lucide React Native, TypeScript.

---

### Task 1: AnalysisGraph Component

**Files:**
- Create: `love-analyzer/frontend/src/components/AnalysisGraph.tsx`

- [ ] **Step 1: Implement AnalysisGraph with Victory Native**

```tsx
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
              onPress: () => {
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
```

### Task 2: PushPullMeter Component

**Files:**
- Create: `love-analyzer/frontend/src/components/PushPullMeter.tsx`

- [ ] **Step 1: Implement PushPullMeter**

```tsx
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
```

### Task 3: ResultScreen Component

**Files:**
- Create: `love-analyzer/frontend/src/screens/ResultScreen.tsx`

- [ ] **Step 1: Implement ResultScreen**

```tsx
import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { AnalysisGraph } from '../components/AnalysisGraph';
import { PushPullMeter } from '../components/PushPullMeter';
import { theme } from '../styles/theme';
import { Heart, MessageCircle, Smile, Flame } from 'lucide-react-native';

const MOCK_DATA = {
  overallScore: 82,
  sentences: [
    { text: "나중에 영화 보러 갈래?", interest: 8, expression: 7, courage: 85, reasoning: "Direct proposal showing high interest." },
    { text: "오늘 옷 예쁘네.", interest: 6, expression: 9, courage: 40, reasoning: "Compliment on appearance, clear signal." },
    { text: "집에 잘 들어갔어?", interest: 7, expression: 5, courage: 30, reasoning: "Checking in, consistent interest." },
  ],
  pushPullValue: 7.5,
  vibeKeywords: ["설렘", "적극적", "진심"],
  replies: {
    humor: "영화? 팝콘은 내가 살게, 너는 리액션을 담당해!",
    sincere: "좋아! 사실 나도 너랑 영화 보고 싶었어.",
    flirty: "영화관 어두운데, 손 잡아도 놀라지 마?",
  }
};

export const ResultScreen: React.FC = () => {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Heart color={theme.colors.secondary} size={48} fill={theme.colors.secondary} />
        <Text style={styles.scoreTitle}>{MOCK_DATA.overallScore}% Signal</Text>
        <Text style={styles.scoreSubtitle}>Green light detected!</Text>
      </View>

      <AnalysisGraph data={MOCK_DATA.sentences} />
      
      <PushPullMeter value={MOCK_DATA.pushPullValue} />

      <View style={styles.keywordSection}>
        <Text style={styles.sectionTitle}>Vibe Keywords</Text>
        <View style={styles.chipRow}>
          {MOCK_DATA.vibeKeywords.map((kw, i) => (
            <View key={i} style={styles.chip}>
              <Text style={styles.chipText}>#{kw}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.replySection}>
        <Text style={styles.sectionTitle}>Reply Assistant</Text>
        
        <TouchableOpacity style={styles.replyCard}>
          <View style={styles.replyHeader}>
            <Smile color="#FFB84C" size={24} />
            <Text style={styles.replyType}>Humor</Text>
          </View>
          <Text style={styles.replyText}>{MOCK_DATA.replies.humor}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.replyCard}>
          <View style={styles.replyHeader}>
            <MessageCircle color="#4D96FF" size={24} />
            <Text style={styles.replyType}>Sincere</Text>
          </View>
          <Text style={styles.replyText}>{MOCK_DATA.replies.sincere}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.replyCard}>
          <View style={styles.replyHeader}>
            <Flame color="#FF6B6B" size={24} />
            <Text style={styles.replyType}>Flirty</Text>
          </View>
          <Text style={styles.replyText}>{MOCK_DATA.replies.flirty}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    padding: theme.spacing.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
  },
  scoreTitle: {
    fontSize: 36,
    fontWeight: 'bold',
    color: theme.colors.secondary,
    marginTop: theme.spacing.sm,
  },
  scoreSubtitle: {
    fontSize: 18,
    color: theme.colors.text,
    opacity: 0.7,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  keywordSection: {
    marginBottom: theme.spacing.xl,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  chip: {
    backgroundColor: theme.colors.gray,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.round,
    marginRight: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.primary,
  },
  chipText: {
    color: theme.colors.secondary,
    fontWeight: '600',
  },
  replySection: {
    marginBottom: theme.spacing.xl,
  },
  replyCard: {
    backgroundColor: '#fff',
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: '#eee',
    elevation: 2,
  },
  replyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  replyType: {
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: theme.spacing.sm,
    color: theme.colors.text,
  },
  replyText: {
    fontSize: 15,
    color: '#444',
    lineHeight: 22,
  },
});
```
