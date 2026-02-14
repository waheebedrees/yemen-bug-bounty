'use client';

import { Ref } from "react";

export function Loading ({ terminalRef, lines, }: { terminalRef: Ref<HTMLDivElement>; lines:string[] }){

  return (
      <div className="min-h-screen bg-black text-red-400 font-mono relative">
          {/* Scanline effect */}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-red-500/5 to-transparent animate-scanline pointer-events-none"></div>
          
          {/* Grid overlay */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(220,38,38,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(220,38,38,0.03)_1px,transparent_1px)] bg-[size:20px_20px]"></div>
          
          {/* Centered terminal container */}
          <div className="relative z-10 min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-8">
            <div className="w-full max-w-3xl">
              {/* Terminal window */}
              <div className="bg-black/80 backdrop-blur-md border border-red-900/40 rounded-xl p-6 shadow-[0_0_50px_rgba(220,38,38,0.05)]">
                {/* Header */}
                <div className="mb-6 border-b border-red-500/30 pb-4">
                  <div className="flex items-center space-x-3">
                    <span className="text-red-500 ml-4 font-mono tracking-wider">TERMINAL://YBBP/BOOT</span>
                  </div>
                </div>

                <div 
                  ref={terminalRef}
                  className="h-64 overflow-y-auto bg-black/50 p-4 rounded-lg border border-red-500/30 mb-6"
                >
                  {lines.map((line, index) => (
                    <div key={index} className="mb-2 animate-fadeIn">
                      <span className="text-red-300 font-mono text-sm">{line}</span>
                      {index === lines.length - 1 && (
                        <span className="ml-2 w-2 h-4 bg-red-500 inline-block animate-blink"></span>
                      )}
                    </div>
                  ))}
                </div>

                {/* Progress indicator */}
                <div className="mb-6">
                  <div className="flex items-center justify-between text-red-400 mb-2 font-mono text-sm">
                    <span>SYSTEM BOOT</span>
                    <span>{Math.round((lines.length / 8) * 100)}%</span>
                  </div>
                  <div className="h-1 bg-red-900/30 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-red-700 to-red-400 rounded-full transition-all duration-300"
                      style={{ width: `${(lines.length / 8) * 100}%` }}
                    ></div>
                  </div>
                </div>

                {/* Status lights */}
                <div className="flex justify-center space-x-8">
                  <div className="text-center">
                    <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse mb-1 mx-auto"></div>
                    <span className="text-xs text-red-400 font-mono">PLATFORM</span>
                  </div>
                  <div className="text-center">
                    <div className="w-3 h-3 bg-amber-500 rounded-full animate-pulse mb-1 mx-auto"></div>
                    <span className="text-xs text-red-400 font-mono">SCANNER</span>
                  </div>
                  <div className="text-center">
                    <div className="w-3 h-3 bg-red-400 rounded-full animate-pulse mb-1 mx-auto"></div>
                    <span className="text-xs text-red-400 font-mono">REPORTS</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
  )
}