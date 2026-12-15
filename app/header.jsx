"use client";

import { useRef, useState } from "react";
import { useTheme } from "next-themes";
import { ArrowDownRight, Contrast, Menu, X } from "lucide-react";

export default function Header({ children }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const menu = useRef(null);

  function dismiss(event) {
    if (event.key === "Escape" && open) {
      setOpen(false);
      menu.current.focus();
    }
  }

  return (
    <header className="wrap" onKeyDown={dismiss}
      onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}
      onClick={e => { if (e.target.closest("a")) setOpen(false); }}>
      {children}
      <button ref={menu} className="menu" aria-label="Navigation menu"
        aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>
        {open ? <X /> : <Menu />}
      </button>
      <nav id="nav" aria-label="Main" data-open={open}>
        <a href="#how-it-works">How it works</a>
        <a href="#products">Instruments</a>
        <a href="#faqs">FAQ</a>
      </nav>
      <button className="theme" aria-label="Toggle color theme"
        onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>
        <Contrast size={19} />
      </button>
      <a className="cta" href="#developers">
        <span className="wide">Explore the API</span><span className="short">API example</span>
        <ArrowDownRight size={17}/>
      </a>
    </header>
  );
}
