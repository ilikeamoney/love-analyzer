import React, { useRef, useEffect, useState } from 'react';
import Webcam from 'react-webcam';
import type { Hands as HandsType, Results } from '@mediapipe/hands';
import type { Camera as CameraType } from '@mediapipe/camera_utils';
import { CHORD_NAMES, initAudio, playChord } from '../utils/audioLogic';
import './ChordRing.css';

const ChordRing: React.FC = () => {
  const webcamRef = useRef<Webcam>(null);
  const [activeChords, setActiveChords] = useState<{ left: string | null; right: string | null }>({
    left: null,
    right: null,
  });
  const [pointers, setPointers] = useState<{ left: { x: number; y: number } | null; right: { x: number; y: number } | null }>({
    left: null,
    right: null,
  });
  const [isAudioStarted, setIsAudioStarted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let hands: HandsType | null = null;
    let camera: CameraType | null = null;
    let isCancelled = false;
    let lastPlayed = { left: "", right: "" };

    const setupMediaPipe = async () => {
      try {
        const HandsModule = await import('@mediapipe/hands');
        const CameraModule = await import('@mediapipe/camera_utils');

        if (isCancelled) return;

        const HandsClass = HandsModule.Hands || (window as any).Hands;
        const CameraClass = CameraModule.Camera || (window as any).Camera;

        hands = new HandsClass({
          locateFile: (file: string) => {
            return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
          },
        });

        hands!.setOptions({
          maxNumHands: 2,
          modelComplexity: 1,
          minDetectionConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });

        hands!.onResults((results: Results) => {
          if (isLoading) setIsLoading(false);

          let currentLeftPointer = null;
          let currentRightPointer = null;
          let currentLeftChord = null;
          let currentRightChord = null;

          if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
            results.multiHandLandmarks.forEach((landmarks, index) => {
              const indexTip = landmarks[8];
              const x = (1 - indexTip.x) * window.innerWidth;
              const y = indexTip.y * window.innerHeight;

              // Determine if it's left or right based on screen side
              const side = x < window.innerWidth / 2 ? 'left' : 'right';
              
              // Reference center for each ring
              const centerX = side === 'left' ? window.innerWidth * 0.25 : window.innerWidth * 0.75;
              const centerY = window.innerHeight / 2;

              if (side === 'left') {
                currentLeftPointer = { x, y };
                const angle = Math.atan2(y - centerY, x - centerX);
                const normalizedAngle = angle < 0 ? angle + 2 * Math.PI : angle;
                const chordIndex = Math.floor(normalizedAngle / ((2 * Math.PI) / CHORD_NAMES.length)) % CHORD_NAMES.length;
                currentLeftChord = CHORD_NAMES[chordIndex];
                
                if (currentLeftChord !== lastPlayed.left) {
                  playChord(currentLeftChord, 'left');
                  lastPlayed.left = currentLeftChord;
                }
              } else {
                currentRightPointer = { x, y };
                const angle = Math.atan2(y - centerY, x - centerX);
                const normalizedAngle = angle < 0 ? angle + 2 * Math.PI : angle;
                const chordIndex = Math.floor(normalizedAngle / ((2 * Math.PI) / CHORD_NAMES.length)) % CHORD_NAMES.length;
                currentRightChord = CHORD_NAMES[chordIndex];

                if (currentRightChord !== lastPlayed.right) {
                  playChord(currentRightChord, 'right');
                  lastPlayed.right = currentRightChord;
                }
              }
            });
          } else {
            lastPlayed = { left: "", right: "" };
          }

          setPointers({ left: currentLeftPointer, right: currentRightPointer });
          setActiveChords({ left: currentLeftChord, right: currentRightChord });
        });

        const startCamera = () => {
          if (webcamRef.current && webcamRef.current.video) {
            camera = new CameraClass(webcamRef.current.video, {
              onFrame: async () => {
                if (webcamRef.current && webcamRef.current.video && hands) {
                  await hands.send({ image: webcamRef.current.video });
                }
              },
              width: 1280,
              height: 720,
            });
            camera!.start();
          }
        };

        if (webcamRef.current && webcamRef.current.video && webcamRef.current.video.readyState >= 2) {
          startCamera();
        } else {
          const interval = setInterval(() => {
            if (webcamRef.current && webcamRef.current.video && webcamRef.current.video.readyState >= 2) {
              startCamera();
              clearInterval(interval);
            }
          }, 100);
          return () => clearInterval(interval);
        }
      } catch (err) {
        console.error("Failed to initialize:", err);
      }
    };

    if (isAudioStarted) {
        setupMediaPipe();
    }

    return () => {
      isCancelled = true;
      if (hands) hands.close();
      if (camera) camera.stop();
    };
  }, [isAudioStarted]);

  const handleStart = async () => {
    await initAudio();
    setIsAudioStarted(true);
  };

  const renderRing = (side: 'left' | 'right') => (
    <div className={`ring-ui ring-${side}`}>
      {CHORD_NAMES.map((name, index) => {
        const angle = (index * (360 / CHORD_NAMES.length)) * (Math.PI / 180);
        const radius = 150;
        const left = 200 + radius * Math.cos(angle);
        const top = 200 + radius * Math.sin(angle);

        return (
          <div
            key={`${side}-${name}`}
            className={`chord-slice ${activeChords[side] === name ? 'active' : ''}`}
            style={{
              left: `${left}px`,
              top: `${top}px`,
              transform: 'translate(-50%, -50%)',
            }}
          >
            {name}
          </div>
        );
      })}
      <div className="hand-label">{side === 'left' ? 'LEFT HAND' : 'RIGHT HAND'}</div>
    </div>
  );

  return (
    <div className="chord-ring-container">
      {!isAudioStarted && (
        <div className="audio-start-overlay">
          <button className="start-button" onClick={handleStart}>
            시작하기 (Click to Play)
          </button>
          <p className="loading-text">양손으로 연주하는 듀얼 코드 링</p>
        </div>
      )}

      {isAudioStarted && isLoading && (
        <div className="audio-start-overlay">
          <div className="loader"></div>
          <p>AI 모델 로딩 중...</p>
        </div>
      )}

      <Webcam
        ref={webcamRef}
        className="webcam-background"
        mirrored
        screenshotFormat="image/jpeg"
      />

      <div className="ring-ui-container">
        {renderRing('left')}
        {renderRing('right')}
      </div>

      {pointers.left && (
        <div 
          className="pointer-dot pointer-left"
          style={{ 
            left: `${pointers.left.x}px`, 
            top: `${pointers.left.y}px`,
            transform: 'translate(-50%, -50%)'
          }}
        />
      )}
      {pointers.right && (
        <div 
          className="pointer-dot pointer-right"
          style={{ 
            left: `${pointers.right.x}px`, 
            top: `${pointers.right.y}px`,
            transform: 'translate(-50%, -50%)'
          }}
        />
      )}
    </div>
  );
};

export default ChordRing;
