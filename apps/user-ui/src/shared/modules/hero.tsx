import React from "react";

const hero = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-red-500 to red-700 flex flex-col items-center justify-center overflow-x-hidden p-8">
      <div className="flex flex-wrap items-center justify-between gap-8 max-w-6xl w-full">
        {/* text context */}
        <div className="flex-1 min-w-[300px] text-white">
          <div className="inline-block bg-amber-500 text-white px-4 py-2 rounded-full font-semibold text-sm- mb-4">
            Starting from $799
          </div>

          <h1 className="text-5xl font-bold leading-tight mb-6">
            The Best Phone <br /> Collection 2018
          </h1>
          <p className="text-xl font-medium mb-6 opacity-90">
            Exclusive offer 10% off this week
          </p>
          <div className="bg-white text-red-600 px-6 py-3 rounded-lg font-bold inline-block mb-8 shadow-lg">
            Special Launch Discount
          </div>

          <a
            href="#"
            className="inline-flex items-center gap-3 bg-black text-white px-8 py-4 rounded-full font-semibold transition-all duration-300 shadow-lg hover:shadow-xl hover:translate-y-1"
          >
            Shop Now{" "}
            <span className="transition-all duration-300 group-hover:translate-x-1">
              →
            </span>
          </a>

          {/* features */}
          <div className="flex flex-wrap gap-6 mt-8">
            <div className="flex items-center gap-2 text-sm">
              <span className="text-amber-500 font-bold">✓</span>
              <span>120Hz Display</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-amber-500 font-bold">✓</span>
              <span>8K Video</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-amber-500 font-bold">✓</span>
              <span>50MP Camera</span>
            </div>
          </div>
        </div>

        {/* Image content */}
        <div className="flex-1 min-w-[300px] flex justify-center relative">
          <div className="relative w-full h-96">
            <img
              src="https://images.samsung.com/is/image/samsung/p6pim/ar/2401/gallery/ar-galaxy-s24-s928-sm-s928bzggaro-534864958?$650_519_PNG$"
              alt="Samsung Galaxy S24"
              className="absolute w-56 rounded-3xl shadow-2xl transition-transform duration-30 hover:-translate-y-3 hover:z-10 -rotate-6 top-0 left-0 z-30"
            />
            <img 
              src="https://images.samsung.com/is/image/samsung/p6pim/ar/2401/gallery/ar-galaxy-s24-s928-sm-s928bzggaro-534864958?$650_519_PNG$" 
              alt="Samsung Galaxy S24" 
              className="absolute w-56 rounded-3xl shadow-2xl transition-transform duration-300 hover:-translate-y-3 hover:z-10 rotate-2 top-8 left-28 z-40" 
            />
            <img 
              src="https://images.samsung.com/is/image/samsung/p6pim/ar/2401/gallery/ar-galaxy-s24-s928-sm-s928bzggaro-534864958?$650_519_PNG$" 
              alt="Samsung Galaxy S24" 
              className="absolute w-56 rounded-3xl shadow-2xl transition-transform duration-300 hover:-translate-y-3 hover:z-10 rotate-6 top-2 left-56 z-20" 
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default hero;
