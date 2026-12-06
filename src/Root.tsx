import React from "react";
import { Composition } from "remotion";
import { TerracottaShort, TERRACOTTA_FRAMES } from "./videos/terracotta/TerracottaShort";
import { LookShowcase, LOOK_SHOWCASE_FRAMES } from "./videos/terracotta/LookShowcase";
import { FPS } from "./videos/terracotta/story";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="TerracottaShort"
      component={TerracottaShort}
      durationInFrames={TERRACOTTA_FRAMES}
      fps={FPS}
      width={720}
      height={1280}
    />
    <Composition
      id="LookShowcase"
      component={LookShowcase}
      durationInFrames={LOOK_SHOWCASE_FRAMES}
      fps={FPS}
      width={720}
      height={1280}
    />
  </>
);
