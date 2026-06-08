import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, SafeAreaView, ActivityIndicator } from 'react-native';
import { AnalysisGraph } from '../components/AnalysisGraph';
import { PushPullMeter } from '../components/PushPullMeter';
import { theme } from '../styles/theme';
import { Heart, MessageCircle, Smile, Flame, AlertCircle } from 'lucide-react-native';

interface AnalysisData {
  overallScore: number;
  sentences: any[];
  pushPullValue: number;
  vibeKeywords: string[];
  replies: {
    humor: string;
    sincere: string;
    flirty: string;
  };
  advice: string;
}

export const ResultScreen: React.FC = () => {
  const [data, setData] = useState<AnalysisData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAnalysis();
  }, []);

  const fetchAnalysis = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // In a real app, these would come from user input/auth context
      const response = await fetch('http://localhost:3000/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          member_id: 1, // Assuming user 1 exists
          communication: "나중에 영화 보러 갈래?\n오늘 옷 예쁘네.\n집에 잘 들어갔어?"
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch analysis');
      }

      const result = await response.json();
      const analysis = result.analysis;

      // Map backend fields to frontend format
      const mappedData: AnalysisData = {
        overallScore: analysis.overall.overall_chance,
        sentences: analysis.sentences.map((s: any) => ({
          text: s.text,
          interest: s.interest_weight,
          expression: s.expression_weight,
          courage: s.courage_percentage,
          reasoning: s.reasoning
        })),
        pushPullValue: analysis.overall.push_pull_score,
        vibeKeywords: analysis.overall.vibe_keywords,
        replies: analysis.overall.replies,
        advice: analysis.overall.advice
      };

      setData(mappedData);
    } catch (err) {
      console.error(err);
      setError('Failed to load analysis. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={theme.colors.secondary} />
        <Text style={styles.loadingText}>Analyzing your signals...</Text>
      </View>
    );
  }

  if (error || !data) {
    return (
      <View style={styles.centerContainer}>
        <AlertCircle color={theme.colors.error} size={48} />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchAnalysis}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Heart color={theme.colors.secondary} size={48} fill={theme.colors.secondary} />
          <Text style={styles.scoreTitle}>{data.overallScore}% Signal</Text>
          <Text style={styles.scoreSubtitle}>
            {data.overallScore > 70 ? 'Green light detected!' : 
             data.overallScore > 40 ? 'Yellow light... keep trying!' : 
             'Red light. Be careful.'}
          </Text>
        </View>

        <AnalysisGraph data={data.sentences} />
        
        <PushPullMeter value={data.pushPullValue} />

        <View style={styles.keywordSection}>
          <Text style={styles.sectionTitle}>Vibe Keywords</Text>
          <View style={styles.chipRow}>
            {data.vibeKeywords.map((kw, i) => (
              <View key={i} style={styles.chip}>
                <Text style={styles.chipText}>#{kw}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.adviceSection}>
          <Text style={styles.sectionTitle}>AI Advice</Text>
          <View style={styles.adviceCard}>
            <Text style={styles.adviceText}>{data.advice}</Text>
          </View>
        </View>

        <View style={styles.replySection}>
          <Text style={styles.sectionTitle}>Reply Assistant</Text>
          
          <TouchableOpacity style={styles.replyCard}>
            <View style={styles.replyHeader}>
              <Smile color="#FFB84C" size={24} />
              <Text style={styles.replyType}>Humor</Text>
            </View>
            <Text style={styles.replyText}>{data.replies.humor}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.replyCard}>
            <View style={styles.replyHeader}>
              <MessageCircle color="#4D96FF" size={24} />
              <Text style={styles.replyType}>Sincere</Text>
            </View>
            <Text style={styles.replyText}>{data.replies.sincere}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.replyCard}>
            <View style={styles.replyHeader}>
              <Flame color="#FF6B6B" size={24} />
              <Text style={styles.replyType}>Flirty</Text>
            </View>
            <Text style={styles.replyText}>{data.replies.flirty}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  container: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
    padding: 20,
  },
  content: {
    padding: theme.spacing.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
    marginTop: theme.spacing.md,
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
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: theme.colors.secondary,
    fontWeight: '600',
  },
  errorText: {
    marginTop: 15,
    fontSize: 16,
    color: theme.colors.text,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 20,
    backgroundColor: theme.colors.secondary,
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
  },
  retryText: {
    color: '#fff',
    fontWeight: 'bold',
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
  adviceSection: {
    marginBottom: theme.spacing.xl,
  },
  adviceCard: {
    backgroundColor: '#fff',
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    borderLeftWidth: 5,
    borderLeftColor: theme.colors.secondary,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  adviceText: {
    fontSize: 16,
    color: '#444',
    lineHeight: 24,
    fontStyle: 'italic',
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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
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
