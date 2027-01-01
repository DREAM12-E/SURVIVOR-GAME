import { useEffect, useRef } from "react";
import { mountGame } from "./game/main.js";

// Le jeu est écrit en JavaScript pur (Canvas) ; React ne sert qu'à le monter.
export default function App() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => mountGame(ref.current!), []);
  return <div ref={ref} />;
}
