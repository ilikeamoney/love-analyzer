# Love Signal Analyzer - Task 5 Design Spec

## Goal
Implement the Result UI components and screen to visualize the AI analysis of conversation signals.

## Components

### 1. AnalysisGraph (`components/AnalysisGraph.tsx`)
- **Technology**: `victory-native` for the scatter plot.
- **Axes**:
  - X-axis: Interest Weight (0-10)
  - Y-axis: Expression Weight (0-10)
- **Data Representation**: Each point represents a sentence.
- **Interaction**:
  - Tapping a point opens a `Modal`.
  - Modal content:
    - Sentence text.
    - Interest & Expression scores.
    - Courage Percentage: "상대방이 이 말을 하기 위해 X%의 용기를 냈습니다!"
    - AI Reasoning.
- **Styling**: Pink dots, gray grid lines, clear axis labels.

### 2. PushPullMeter (`components/PushPullMeter.tsx`)
- **Visual**: A semi-circular gauge or a linear bar representing the "Push-Pull" balance.
- **Scale**: Passive (0) to Aggressive (10), with 5 being Balanced.
- **Indicators**: A needle or a highlight showing the current value.
- **Styling**: Gradient from soft pink to deep pink.

### 3. ResultScreen (`screens/ResultScreen.tsx`)
- **Overall Score**: Large percentage display (e.g., "85% Signal Detected").
- **Integrated Components**: Embeds `AnalysisGraph` and `PushPullMeter`.
- **Vibe Keywords**: A row of chips displaying keywords (e.g., "설렘", "진지함", "조심스러움").
- **Reply Assistant**: 
  - Section title: "추천 답장 (Reply Assistant)"
  - 3 Cards:
    - **Humor**: Witty and funny response.
    - **Sincere**: Heartfelt and honest response.
    - **Flirty**: Playful and romantic response.
  - Use `lucide-react-native` icons for each category.

## Data Structure (Expected Props)
```typescript
interface AnalysisData {
  overallScore: number;
  sentences: Array<{
    text: string;
    interest: number;
    expression: number;
    courage: number;
    reasoning: string;
  }>;
  pushPullValue: number; // 0-10
  vibeKeywords: string[];
  replies: {
    humor: string;
    sincere: string;
    flirty: string;
  };
}
```

## Styling
- Background: `#FFFFFF`
- Primary: `#FFD1DC`
- Secondary: `#D63384`
- Text: `#333333`
- Border Radius: 16px for cards.
- Padding: 16px standard.

## File Structure
- `love-analyzer/frontend/src/components/AnalysisGraph.tsx`
- `love-analyzer/frontend/src/components/PushPullMeter.tsx`
- `love-analyzer/frontend/src/screens/ResultScreen.tsx`
