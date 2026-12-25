import React from "react";
import { Composition, Still, getInputProps, registerRoot, staticFile } from "remotion";
import { CastSheet, CastSheetProps } from "./series/CastSheet";
import { Episode, EpisodeProps, TAIL, shotTimes } from "./series/Episode";

const FPS = 30;
const input = getInputProps() as { folder?: string };

// Nothing here changes per story: scripts/series.py writes public/<folder>/episode.json and passes the folder in.
const Root: React.FC = () => (
  <>
    <Composition
      id="Episode"
      component={Episode}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={FPS}
      defaultProps={{ folder: input.folder ?? "", data: null } as EpisodeProps}
      calculateMetadata={async ({ props }) => {
        const data = await (await fetch(staticFile(`${props.folder}/episode.json`))).json();
        shotTimes(data.shots, data.words); // fail early on a phrase that is not in the script
        return { props: { ...props, data }, durationInFrames: Math.round((data.words[data.words.length - 1].e + 0.35 + TAIL) * FPS) };
      }}
    />
    <Still id="CastSheet" component={CastSheet} width={1800} height={360} defaultProps={{ cast: {} } as CastSheetProps} calculateMetadata={({ props }) => ({ height: Math.max(1, Object.keys(props.cast).length) * 360 })} />
  </>
);

registerRoot(Root);
