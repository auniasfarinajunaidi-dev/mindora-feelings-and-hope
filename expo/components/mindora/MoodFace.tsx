import Svg, { Circle, Path } from "react-native-svg";

import { moodOf, type MoodId } from "@/lib/moods";

const INK = "#2C302E";
const line = { stroke: INK, strokeWidth: 2, strokeLinecap: "round", fill: "none" } as const;

function Features({ mood }: { mood: MoodId }) {
  switch (mood) {
    case "calm":
      return (
        <>
          <Path d="M14.5 21 q3.25 3 6.5 0" {...line} />
          <Path d="M27 21 q3.25 3 6.5 0" {...line} />
          <Path d="M17 29 q7 6 14 0" {...line} />
        </>
      );
    case "okay":
      return (
        <>
          <Circle cx={18} cy={21} r={1.7} fill={INK} />
          <Circle cx={30} cy={21} r={1.7} fill={INK} />
          <Path d="M18 30 q6 3.2 12 0" {...line} />
        </>
      );
    case "tired":
      return (
        <>
          <Path d="M14.5 21.5 h6.5" {...line} />
          <Path d="M27 21.5 h6.5" {...line} />
          <Path d="M20.5 31 h7" {...line} />
        </>
      );
    case "anxious":
      return (
        <>
          <Path d="M14.5 16.5 l5 1.6" {...line} />
          <Path d="M33.5 16.5 l-5 1.6" {...line} />
          <Circle cx={18} cy={22.5} r={1.7} fill={INK} />
          <Circle cx={30} cy={22.5} r={1.7} fill={INK} />
          <Path d="M17 31.5 q2.33 -3 4.66 0 t4.66 0 t4.66 0" {...line} />
        </>
      );
    case "heavy":
      return (
        <>
          <Circle cx={18} cy={22} r={1.7} fill={INK} />
          <Circle cx={30} cy={22} r={1.7} fill={INK} />
          <Path d="M18 32.5 q6 -4.2 12 0" {...line} />
        </>
      );
  }
}

/** A mood's own small face on its pastel disc. */
export function MoodFace({ mood, size = 48 }: { mood: MoodId; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Circle cx={24} cy={24} r={24} fill={moodOf(mood).color} />
      <Features mood={mood} />
    </Svg>
  );
}
