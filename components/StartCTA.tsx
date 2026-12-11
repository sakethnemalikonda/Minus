import React from "react";
import { Star } from "lucide-react";

const StartCTA = () => {
  return (
    <section
      id="slide-10"
      className="py-24 sm:py-32 px-4 sm:px-6 lg:px-8 bg-neo-yellow border-t-8 border-black flex flex-col items-center justify-center relative overflow-x-clip"
    >
        {/* Animated Background */}
        <div className="absolute inset-0 pointer-events-none opacity-20">
            <div className="w-full h-full bg-[repeating-linear-gradient(90deg,black_0px,black_2px,transparent_2px,transparent_40px)]"></div>
        </div>

        <div className="relative z-10 text-center px-2 sm:px-4">
            <div className="mb-6 sm:mb-8 flex justify-center">
                {[1,2,3].map(i => (
                    <Star key={i} className="w-7 h-7 sm:w-8 sm:h-8 text-black fill-black animate-spin-slow mx-2" style={{ animationDuration: `${i*2}s` }}/>
                ))}
            </div>
            
            <p className="font-mono font-bold text-black text-xs sm:text-sm md:text-lg uppercase tracking-widest mb-6 bg-white border-2 border-black inline-block px-3 py-1 sm:px-4 shadow-[4px_4px_0px_0px_black]">
                This is not magic. This is not motivation.
            </p>

            <h2 className="text-4xl sm:text-5xl md:text-8xl font-black font-heading text-black uppercase tracking-tighter mb-10 sm:mb-12 drop-shadow-[4px_4px_0px_white]">
                This Is <br/>Order.
            </h2>
            
            <div className="space-y-2">
                {["If you are tired of guessing...", "If you are tired of waiting...", "If you are tired of fear..."].map((line, i) => (
                    <p key={i} className="font-mono font-bold text-black text-xs sm:text-sm uppercase">{line}</p>
                ))}
            </div>
        </div>
    </section>
  );
};

export default StartCTA;
