"use client";
import Link from "next/link";
import { Menu } from "lucide-react";
import { useState, useEffect } from "react";

export default function NavBar(){
  const [scrolled, setScrolled] = useState(false);
  useEffect(()=>{
    const onScroll = () => setScrolled(window.scrollY>8);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  },[]);

  return (
    <div className="fixed top-4 left-0 right-0 z-50 px-4">
      <header className={`mx-auto flex w-full max-w-6xl items-center justify-between rounded-full glass-card px-4 py-3 shadow-lg transition-all ${scrolled? 'opacity-95 backdrop-blur-2xl': 'opacity-100'}`}>
        <div className="flex items-center gap-4">
          <div className="rounded-full w-10 h-10 bg-gradient-to-br from-cyan-400 to-cyan-200 shadow-md flex items-center justify-center font-semibold text-slate-900">EX</div>
          <nav className="hidden sm:flex items-center gap-6 text-sm text-white/80">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <Link href="/dashboard" className="hover:text-white transition-colors">Dashboard</Link>
            <a href="/api" className="hover:text-white transition-colors">API</a>
          </nav>
        </div>
        <button className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/80 transition hover:bg-white/10 hover:text-white">
          <Menu size={18}/>
        </button>
      </header>
    </div>
  )
}
