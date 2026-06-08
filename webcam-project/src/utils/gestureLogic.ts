import type { Results } from '@mediapipe/hands';

export type Gesture = 'V' | 'THUMBS_UP' | 'GLASSES' | 'HORNS' | 'PALM' | 'FIST' | 'NONE';

export const detectGesture = (results: Results): Gesture[] => {
  const gestures: Gesture[] = [];
  if (!results.multiHandLandmarks || results.multiHandLandmarks.length === 0) {
    return ['NONE'];
  }

  for (const landmarks of results.multiHandLandmarks) {
    const thumbTip = landmarks[4];
    const thumbIP = landmarks[3];
    const indexTip = landmarks[8];
    const indexMCP = landmarks[5];
    const middleTip = landmarks[12];
    const middleMCP = landmarks[9];
    const ringTip = landmarks[16];
    const ringMCP = landmarks[13];
    const pinkyTip = landmarks[20];
    const pinkyMCP = landmarks[17];

    const isThumbUp = thumbTip.y < thumbIP.y && thumbTip.y < indexMCP.y;
    const isIndexUp = indexTip.y < indexMCP.y;
    const isMiddleUp = middleTip.y < middleMCP.y;
    const isRingUp = ringTip.y < ringMCP.y;
    const isPinkyUp = pinkyTip.y < pinkyMCP.y;

    // 1. PALM (High Five): All fingers up
    if (isThumbUp && isIndexUp && isMiddleUp && isRingUp && isPinkyUp) {
      gestures.push('PALM');
      continue;
    }

    // 2. FIST: All fingers down
    if (!isIndexUp && !isMiddleUp && !isRingUp && !isPinkyUp) {
      // Thumb can be anywhere for a fist, but usually tucked
      gestures.push('FIST');
      continue;
    }

    // 3. V sign: Index and Middle up, others down
    if (isIndexUp && isMiddleUp && !isRingUp && !isPinkyUp) {
      gestures.push('V');
    }
    
    // 4. Thumbs up: Only thumb up, others folded
    if (isThumbUp && !isIndexUp && !isMiddleUp && !isRingUp && !isPinkyUp) {
      gestures.push('THUMBS_UP');
    }

    // 5. Horns (Rock on): Index and Pinky up, Middle and Ring down
    if (isIndexUp && isPinkyUp && !isMiddleUp && !isRingUp) {
        gestures.push('HORNS');
    }

    // 6. Glasses (OK sign): Thumb and Index tip are very close, others up
    const distThumbIndex = Math.sqrt(
        Math.pow(thumbTip.x - indexTip.x, 2) + Math.pow(thumbTip.y - indexTip.y, 2)
    );
    if (distThumbIndex < 0.05 && isMiddleUp && isRingUp && isPinkyUp) {
        gestures.push('GLASSES');
    }
  }

  return gestures.length > 0 ? gestures : ['NONE'];
};
