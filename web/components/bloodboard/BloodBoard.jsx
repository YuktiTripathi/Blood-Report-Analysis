"use client";
// The BloodBoard, as one component. Put <BloodBoard /> on any page.
//   api     where the engine answers. next.config.mjs sends /api to the Python engine.
//   assets  the folder in public/ that holds the pictures.
import { useEffect, useRef } from "react";
import "./bloodboard.css";
import Header from "./screens/Header";
import Start from "./screens/Start";
import Reading from "./screens/Reading";
import Overview from "./screens/Overview";
import EveryDrop from "./screens/EveryDrop";
import Questions from "./screens/Questions";
import BioAi from "./screens/BioAi";
import AskCura from "./screens/AskCura";

export default function BloodBoard({ api = "/api", assets = "/bloodboard" }) {
  const root = useRef(null);
  useEffect(() => {
    let stop,
      gone = false;
    // Loaded only in the browser, so the first page shows before the medical library arrives
    import("./board/board").then((m) => {
      if (!gone) stop = m.start(root.current, { api, assets });
    });
    return () => {
      gone = true;
      stop?.();
    };
  }, [api, assets]);
  return (
    <div className="bloodboard" ref={root}>
      <div id="glow" hidden aria-hidden="true" />
      <canvas id="gl" hidden aria-hidden="true" />
      <p className="demo">Test version. The explanations are not signed off by a doctor yet. Health education, not medical advice.</p>
      <Header assets={assets} />
      <Start assets={assets} />
      <Reading />
      <Overview />
      <EveryDrop />
      <Questions />
      <BioAi />
      <AskCura />
      <div id="ov" hidden />
      <footer className="dk">
        <div className="wrap" style={{ paddingBlock: "26px" }}>
          <p className="soft sm">SuperShyft can help you understand your results, it is not a diagnosis</p>
        </div>
      </footer>
    </div>
  );
}
