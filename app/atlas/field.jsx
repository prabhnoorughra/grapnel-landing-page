"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { landscape } from "./terrain";
import s from "./atlas.module.css";

export default function Field() {
  const ref=useRef(null);
  const [paused,setPaused]=useState(false);
  const time=useRef(0);
  useEffect(()=>{
    const canvas=ref.current;
    const scene=landscape(canvas);
    const reduced=matchMedia("(prefers-reduced-motion: reduce)");
    const pointer={ x:-200,y:-200,power:0 };
    let active=false,visible=false,frame,last;
    function move(e) {
      const rect=canvas.getBoundingClientRect();
      pointer.x=e.clientX-rect.left;
      pointer.y=e.clientY-rect.top;
      active=true;
    }
    function leave(){active=false;}
    function animate(now) {
      if (!last || now-last>=32) {
        time.current+=Math.min(.07,(now-(last||now))/1000);
        last=now;
        pointer.power+=((active?1:0)-pointer.power)*.15;
        scene.draw(time.current,pointer);
      }
      frame=requestAnimationFrame(animate);
    }
    function update(){
      cancelAnimationFrame(frame);
      scene.resize();scene.draw(time.current,pointer);
      if (!paused && !reduced.matches && visible) frame=requestAnimationFrame(animate);
    }
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()});
    const resize=new ResizeObserver(update);
    observer.observe(canvas);resize.observe(canvas);
    reduced.addEventListener("change",update);
    canvas.addEventListener("pointermove",move);
    canvas.addEventListener("pointerleave",leave);
    return ()=>{
      observer.disconnect();resize.disconnect();cancelAnimationFrame(frame);
      reduced.removeEventListener("change",update);
      canvas.removeEventListener("pointermove",move);
      canvas.removeEventListener("pointerleave",leave);
    };
  },[paused]);
  return <>
    <canvas ref={ref} className={s.terrain} aria-hidden="true" />
    <button className={s.pause} onClick={()=>setPaused(!paused)} aria-label={paused?"Play network animation":"Pause network animation"}>
      {paused?<Play size={14}/>:<Pause size={14}/>}
    </button>
  </>;
}
