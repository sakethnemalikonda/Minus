import React from "react";

const HomeLink = ({ onHome }: { onHome: () => void }) => {
  return (
    <button 
      onClick={onHome}
      className="fixed top-4 left-[4.25rem] sm:top-6 sm:left-24 z-50 group"
    >
      <div className="bg-black text-white px-3 sm:px-4 py-2 sm:py-2.5 min-h-[44px] flex items-center border-2 border-white font-heading font-black text-base sm:text-lg tracking-tight shadow-[3px_3px_0px_0px_white] sm:shadow-[4px_4px_0px_0px_white] transition-all group-hover:bg-white group-hover:text-black group-hover:border-black group-hover:shadow-[4px_4px_0px_0px_black] group-active:translate-y-[2px] group-active:shadow-none">
         Minus<span className="text-neo-mint group-hover:text-neo-red">.</span>
      </div>
    </button>
  );
};

export default HomeLink;