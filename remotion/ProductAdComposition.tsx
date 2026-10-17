import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { Audio } from "@remotion/media";

export type AdScene = {
  title: string;
  caption: string;
  imageUrl: string;
  audioUrl?: string;
};

export type ProductAdCompositionProps = {
  brandName: string;
  headline: string;
  callToAction: string;
  scenes: AdScene[];
  fps: number;
};

const SCENE_DURATION = 120;
const TRANSITION_DURATION = 8;

const durationForScene = (index: number, sceneCount: number) =>
  sceneCount === 8 && index === sceneCount - 1 ? 116 : SCENE_DURATION;

export const productAdDurationInFrames = (sceneCount: number) =>
  Array.from({ length: sceneCount }, (_, index) => durationForScene(index, sceneCount)).reduce((sum, duration) => sum + duration, 0)
  - Math.max(0, sceneCount - 1) * TRANSITION_DURATION;

export const ProductAdComposition = ({ brandName, headline, callToAction, scenes, fps }: ProductAdCompositionProps) => (
  <AbsoluteFill style={{ backgroundColor: "#120b12" }}>
    <TransitionSeries>
      {scenes.map((scene, index) => (
        <React.Fragment key={`${scene.title}-${index}`}>
          <TransitionSeries.Sequence durationInFrames={durationForScene(index, scenes.length)} premountFor={fps}>
            <AdSceneFrame
              scene={scene}
              sceneIndex={index}
              brandName={brandName}
              headline={headline}
              callToAction={callToAction}
              isFinal={index === scenes.length - 1}
              fps={fps}
            />
            {scene.audioUrl && (
              <Audio
                src={scene.audioUrl}
                volume={(audioFrame) => interpolate(audioFrame, [0, 12], [0, 0.95], { extrapolateRight: "clamp" })}
              />
            )}
          </TransitionSeries.Sequence>
          {index < scenes.length - 1 && (
            <TransitionSeries.Transition
              presentation={fade()}
              timing={linearTiming({ durationInFrames: TRANSITION_DURATION })}
            />
          )}
        </React.Fragment>
      ))}
    </TransitionSeries>
  </AbsoluteFill>
);

const AdSceneFrame = ({
  scene,
  sceneIndex,
  brandName,
  headline,
  callToAction,
  isFinal,
  fps,
}: {
  scene: AdScene;
  sceneIndex: number;
  brandName: string;
  headline: string;
  callToAction: string;
  isFinal: boolean;
  fps: number;
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 200 } });
  const zoom = interpolate(frame, [0, durationInFrames], [1, 1.09]);
  const overlayOpacity = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ overflow: "hidden", color: "white", fontFamily: "Arial, sans-serif" }}>
      <Img
        src={scene.imageUrl}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})` }}
      />
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(11, 5, 12, 0.78), rgba(11, 5, 12, 0.18) 72%), linear-gradient(0deg, rgba(11, 5, 12, 0.62), transparent 52%)" }} />
      <div style={{ position: "absolute", top: 48, left: 58, fontSize: 20, fontWeight: 700, letterSpacing: 3, opacity: overlayOpacity }}>
        {brandName.toUpperCase()}
      </div>
      <div style={{ position: "absolute", left: 58, bottom: 64, width: "68%", transform: `translateY(${interpolate(enter, [0, 1], [28, 0])}px)`, opacity: enter }}>
        {sceneIndex === 0 && <div style={{ fontSize: 22, letterSpacing: 2, marginBottom: 14, color: "#f9d5e5" }}>{headline.toUpperCase()}</div>}
        <div style={{ fontSize: isFinal ? 58 : 46, lineHeight: 1.05, fontWeight: 700 }}>{isFinal ? callToAction : scene.title}</div>
        {!isFinal && <div style={{ marginTop: 16, fontSize: 24, lineHeight: 1.28, color: "#f4e8ef" }}>{scene.caption}</div>}
      </div>
    </AbsoluteFill>
  );
};
