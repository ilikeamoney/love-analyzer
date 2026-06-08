import React, { useRef, useEffect, useState } from 'react';
import Webcam from 'react-webcam';
import type { Hands as HandsType, Results } from '@mediapipe/hands';
import type { Camera as CameraType } from '@mediapipe/camera_utils';
import { detectGesture } from '../utils/gestureLogic';
import type { Gesture } from '../utils/gestureLogic';
import confetti from 'canvas-confetti';
import './WebcamContainer.css';

const WebcamContainer: React.FC = () => {
  const webcamRef = useRef<Webcam>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gestures, setGestures] = useState<Gesture[]>([]);
  const [handLandmarks, setHandLandmarks] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let hands: HandsType | null = null;
    let camera: CameraType | null = null;
    let isCancelled = false;

    const setupMediaPipe = async () => {
      try {
        // Dynamic imports to bypass build-time export checks
        const HandsModule = await import('@mediapipe/hands');
        const CameraModule = await import('@mediapipe/camera_utils');

        if (isCancelled) return;

        // MediaPipe often exports to window or uses a specific naming convention in its JS
        const HandsClass = HandsModule.Hands || (window as any).Hands;
        const CameraClass = CameraModule.Camera || (window as any).Camera;

        if (!HandsClass || !CameraClass) {
          throw new Error("MediaPipe classes not found. Check if the library is loaded correctly.");
        }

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

        let lastConfettiTime = 0;
        const isFirstResults = { current: true };

        hands!.onResults((results: Results) => {
          if (isFirstResults.current) {
            setIsLoading(false);
            isFirstResults.current = false;
          }
          const detectedGestures = detectGesture(results);
          setGestures(detectedGestures);
          setHandLandmarks(results.multiHandLandmarks || []);

          if (detectedGestures.includes('V')) {
            const now = Date.now();
            if (now - lastConfettiTime > 3000) {
              confetti({
                particleCount: 150,
                spread: 70,
                origin: { y: 0.6 }
              });
              lastConfettiTime = now;
            }
          }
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

        // Check if video is already ready, otherwise wait for it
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
        console.error("Failed to initialize MediaPipe:", err);
        setIsLoading(false);
      }
    };

    setupMediaPipe();

    return () => {
      isCancelled = true;
      if (hands) hands.close();
      if (camera) camera.stop();
    };
  }, []);

  return (
    <div className="webcam-container">
      {isLoading && (
        <div className="loading-overlay">
          <div className="loader"></div>
          <p>AI 모델 불러오는 중...</p>
        </div>
      )}
      <Webcam
        ref={webcamRef}
        className="webcam-view"
        mirrored
        screenshotFormat="image/jpeg"
      />
      <canvas ref={canvasRef} className="overlay-canvas" />
      
      {/* HUD for detected gestures */}
      <div className="gesture-hud">
        {gestures.map((g, i) => (
          <span key={i} className={`gesture-tag ${g !== 'NONE' ? 'active' : ''}`}>
            {g !== 'NONE' ? g : ''}
          </span>
        ))}
      </div>

      {/* Animation Overlays */}
      {handLandmarks.map((landmarks, handIndex) => {
          const isThumbsUp = gestures.includes('THUMBS_UP');
          const isHorns = gestures.includes('HORNS');
          const isGlasses = gestures.includes('GLASSES');
          const isFist = gestures.includes('FIST');
          const isPalm = gestures.includes('PALM');

          // Reference points
          const thumbTip = landmarks[4];
          const indexTip = landmarks[8];
          const middleTip = landmarks[12];
          const pinkyTip = landmarks[20];
          const wrist = landmarks[0];

          return (
              <React.Fragment key={handIndex}>
                  {isThumbsUp && (
                      <div 
                        className="thumbs-up-effect"
                        style={{ 
                            left: `${(1 - thumbTip.x) * 100}%`, 
                            top: `${thumbTip.y * 100}%` 
                        }}
                      >
                          ❤️
                      </div>
                  )}
                  {isHorns && (
                      <>
                          <div 
                            className="horn-effect"
                            style={{ 
                                left: `${(1 - indexTip.x) * 100}%`, 
                                top: `${indexTip.y * 100}%` 
                            }}
                          />
                          <div 
                            className="horn-effect"
                            style={{ 
                                left: `${(1 - pinkyTip.x) * 100}%`, 
                                top: `${pinkyTip.y * 100}%` 
                            }}
                          />
                      </>
                  )}
                  {isGlasses && (
                      <div 
                        className="glasses-effect"
                        style={{ 
                            left: `${(1 - indexTip.x) * 100}%`, 
                            top: `${indexTip.y * 100}%` 
                        }}
                      />
                  )}
                  {isFist && (
                      <div 
                        className="fist-effect"
                        style={{ 
                            left: `${(1 - wrist.x) * 100}%`, 
                            top: `${wrist.y * 100}%` 
                        }}
                      />
                  )}
                  {isPalm && (
                      <div 
                        className="palm-effect"
                        style={{ 
                            left: `${(1 - middleTip.x) * 100}%`, 
                            top: `${middleTip.y * 100}%` 
                        }}
                      >
                        HIGH FIVE! ✋
                      </div>
                  )}
              </React.Fragment>
          );
      })}

      {gestures.includes('THUMBS_UP') && (
          <div className="great-text">GREAT!</div>
      )}
      {gestures.includes('FIST') && (
          <div className="boom-text">BOOM!!</div>
      )}
    </div>
  );
};

export default WebcamContainer;
