import React from "react";
import {
  AbsoluteFill,
  Img,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  Easing,
  random,
  interpolateColors,
} from "remotion";
import { Audio } from "@remotion/media";
import { TransitionSeries, linearTiming, springTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide as slideTransition } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { loadFont } from "@remotion/google-fonts/Inter";

// Load Google Font
const { fontFamily } = loadFont("normal", {
  weights: ["400", "600", "700"],
  subsets: ["latin"],
});

export interface SlideProps {
  title: string;
  subtitle?: string;
  audioFileName?: string;
  interactiveCode?: string;
  backgroundImageUrl?: string;
  imageAttribution?: {
    provider?: "unsplash" | "flux";
    photoPageUrl?: string;
    photographerName: string;
    photographerUrl?: string;
    unsplashUrl?: string;
  };
  narration: string;
  durationInFrames: number;
}

type SlideCompositionProps = {
  slides: SlideProps[];
  fps: number;
};

export const SlideComposition = ({ slides, fps }: SlideCompositionProps) => {
  // Calculate transition duration
  const transitionDuration = 15; // 0.5 seconds at 30fps

  return (
    <AbsoluteFill>
      <TransitionSeries>
        {slides.map((slide, index) => {
          const isLast = index === slides.length - 1;
          
          return (
            <React.Fragment key={index}>
              <TransitionSeries.Sequence
                durationInFrames={slide.durationInFrames}
              >
                <SlideContent slide={slide} fps={fps} />
              </TransitionSeries.Sequence>
              
              {!isLast && (
                index % 3 === 0 ? (
                  <TransitionSeries.Transition
                    presentation={fade()}
                    timing={springTiming({
                      config: { damping: 200 },
                      durationInFrames: transitionDuration,
                      durationRestThreshold: 0.001,
                    })}
                  />
                ) : index % 3 === 1 ? (
                  <TransitionSeries.Transition
                    presentation={slideTransition({ direction: "from-right" })}
                    timing={linearTiming({ durationInFrames: transitionDuration })}
                  />
                ) : (
                  <TransitionSeries.Transition
                    presentation={wipe({ direction: "from-top" })}
                    timing={linearTiming({ durationInFrames: transitionDuration })}
                  />
                )
              )}
            </React.Fragment>
          );
        })}
      </TransitionSeries>
    </AbsoluteFill>
  );
};

type SlideContentProps = {
  slide: SlideProps;
  fps: number;
};

const SlideContent = ({ slide, fps }: SlideContentProps) => {
  const frame = useCurrentFrame();
  const { durationInFrames, width, height } = useVideoConfig();

  // Entrance animations with spring
  const titleSpring = spring({
    frame,
    fps,
    config: { damping: 200 },
  });

  const subtitleSpring = spring({
    frame: frame - 10,
    fps,
    config: { damping: 200 },
  });

  const narrationSpring = spring({
    frame: frame - 20,
    fps,
    config: { damping: 200 },
  });

  // Exit animation (fade out in last second)
  const exitStart = Math.max(0, durationInFrames - fps);
  const opacity = interpolate(
    frame,
    [exitStart, durationInFrames],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  // Title animation - slide up and fade in
  const titleY = interpolate(titleSpring, [0, 1], [50, 0]);
  const titleOpacity = interpolate(titleSpring, [0, 1], [0, 1]);

  // Subtitle animation - slide up and fade in
  const subtitleY = interpolate(subtitleSpring, [0, 1], [30, 0]);
  const subtitleOpacity = interpolate(subtitleSpring, [0, 1], [0, 1]);

  // Narration animation - fade in
  const narrationOpacity = interpolate(narrationSpring, [0, 1], [0, 1]);

  // Typewriter effect for narration
  const totalChars = slide.narration.length;
  const charsToShow = Math.floor(
    interpolate(
      frame,
      [20, Math.min(durationInFrames - fps, 20 + fps * 2)],
      [0, totalChars],
      {
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.ease),
      }
    )
  );
  const displayedNarration = slide.narration.slice(0, charsToShow);

  // Background gradient animation
  const gradientRotation = interpolate(
    frame,
    [0, durationInFrames],
    [120, 165],
    {
      extrapolateRight: "clamp",
    }
  );

  const bgA = interpolateColors(
    frame,
    [0, durationInFrames],
    ["#0f172a", "#1d4ed8"]
  );
  const bgB = interpolateColors(
    frame,
    [0, durationInFrames],
    ["#0f766e", "#7c3aed"]
  );

  const floatSeed = random(slide.title.length);
  const accentTranslateY = interpolate(
    Math.sin(frame / (22 + floatSeed * 8)),
    [-1, 1],
    [-16, 16]
  );

  const codeSpring = spring({
    frame: frame - 28,
    fps,
    config: { damping: 160 },
  });

  const codeOpacity = interpolate(codeSpring, [0, 1], [0, 1]);
  const codeY = interpolate(codeSpring, [0, 1], [18, 0]);

  const codeLines = slide.interactiveCode
    ? slide.interactiveCode
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .slice(0, 5)
    : [];

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(${gradientRotation}deg, ${bgA} 0%, #0b1120 45%, ${bgB} 100%)`,
        padding: 60,
        opacity,
        fontFamily,
      }}
    >
      {slide.backgroundImageUrl && (
        <>
          <Img
            src={slide.backgroundImageUrl}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              opacity: 0.28,
              transform: `scale(${interpolate(frame, [0, durationInFrames], [1.04, 1.09], {
                extrapolateRight: "clamp",
              })})`,
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "linear-gradient(180deg, rgba(2,6,23,0.45) 0%, rgba(2,6,23,0.78) 80%)",
            }}
          />
        </>
      )}

      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 15% 20%, rgba(255,255,255,0.12), transparent 40%), radial-gradient(circle at 85% 80%, rgba(16,185,129,0.22), transparent 35%)",
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          position: "absolute",
          right: width * 0.08,
          top: height * 0.12,
          width: 180,
          height: 180,
          borderRadius: 999,
          background: "linear-gradient(145deg, rgba(250,204,21,0.32), rgba(14,165,233,0.18))",
          filter: "blur(2px)",
          transform: `translateY(${accentTranslateY}px) rotate(${frame * 0.3}deg)`,
          opacity: 0.8,
        }}
      />

      {/* Audio with fade in/out */}
      {slide.audioFileName && (
        <Audio
          src={slide.audioFileName}
          volume={(f) => {
            // Fade in over 0.3 seconds
            const fadeInDuration = 0.3 * fps;
            const fadeOutStart = durationInFrames - 0.5 * fps;
            
            if (f < fadeInDuration) {
              return interpolate(f, [0, fadeInDuration], [0, 1]);
            }
            if (f > fadeOutStart) {
              return interpolate(f, [fadeOutStart, durationInFrames], [1, 0]);
            }
            return 1;
          }}
        />
      )}

      <div style={{ color: "white", height: "100%", display: "flex", flexDirection: "column" }}>
        {/* Title with gradient text */}
        <h1
          style={{
            fontSize: 68,
            fontWeight: 700,
            marginBottom: 20,
            background: "linear-gradient(90deg, #f8fafc 0%, #93c5fd 35%, #f0abfc 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            transform: `translateY(${titleY}px)`,
            opacity: titleOpacity,
            lineHeight: 1.2,
          }}
        >
          {slide.title}
        </h1>

        {/* Subtitle */}
        {slide.subtitle && (
          <p
            style={{
              fontSize: 36,
              color: "#a0aec0",
              marginBottom: 50,
              fontWeight: 400,
              transform: `translateY(${subtitleY}px)`,
              opacity: subtitleOpacity,
            }}
          >
            {slide.subtitle}
          </p>
        )}

        {/* Narration with typewriter effect */}
        <div
          style={{
            fontSize: 28,
            lineHeight: 1.8,
            color: "#e2e8f0",
            opacity: narrationOpacity,
            flex: 1,
            fontWeight: 400,
            maxWidth: "90%",
          }}
        >
          {displayedNarration}
          {/* Blinking cursor */}
          {charsToShow < totalChars && (
            <span
              style={{
                opacity: Math.floor(frame / 15) % 2 === 0 ? 1 : 0,
                marginLeft: 2,
              }}
            >
              |
            </span>
          )}
        </div>

        {codeLines.length > 0 && (
          <div
            style={{
              marginTop: 20,
              width: "88%",
              borderRadius: 14,
              border: "1px solid rgba(148, 163, 184, 0.35)",
              background: "rgba(2, 6, 23, 0.5)",
              padding: "14px 16px",
              transform: `translateY(${codeY}px)`,
              opacity: codeOpacity,
            }}
          >
            <div
              style={{
                fontSize: 14,
                letterSpacing: 0.4,
                textTransform: "uppercase",
                color: "#93c5fd",
                marginBottom: 8,
                fontWeight: 600,
              }}
            >
              Code Highlight
            </div>
            <pre
              style={{
                margin: 0,
                fontSize: 18,
                lineHeight: 1.45,
                color: "#e2e8f0",
                fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                whiteSpace: "pre-wrap",
              }}
            >
              {codeLines.join("\n")}
            </pre>
          </div>
        )}

        {slide.imageAttribution && (
          <div
            style={{
              position: "absolute",
              left: 60,
              bottom: 36,
              fontSize: 14,
              color: "rgba(226, 232, 240, 0.72)",
              maxWidth: "70%",
            }}
          >
            {slide.imageAttribution.provider === "flux"
              ? "Background generated with FLUX.1-schnell"
              : `Photo by ${slide.imageAttribution.photographerName} on Unsplash`}
          </div>
        )}

        {/* Slide number indicator */}
        <div
          style={{
            position: "absolute",
            bottom: 40,
            right: 60,
            fontSize: 18,
            color: "#718096",
            opacity: interpolate(titleSpring, [0, 1], [0, 0.6]),
          }}
        >
          {slide.subtitle ? `${slide.title} · ${slide.subtitle}` : slide.title}
        </div>
      </div>
    </AbsoluteFill>
  );
};
