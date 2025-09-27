import React from 'react';

// Use a direct path to the image, which works without a bundler.
// Ensure 'qr-code.png' is in an 'assets' folder at the same level as your index.html
const qrCodeUrl = './assets/qr-code.png'; 

const ResultDisplay = ({ generatedImage, onReset }) => {
  return (
    <div className="w-full flex flex-col items-center animate-fade-in">
      <h2 className="text-2xl font-bold text-gray-100 mb-4">生成效果</h2>
      <div className="w-full max-w-md bg-black/30 rounded-lg shadow-inner p-2 mb-6">
        <img src={generatedImage} alt="Generated Try-on" className="w-full h-auto object-contain rounded-md" />
      </div>

      <div className="flex flex-col items-center bg-gray-700 p-4 rounded-lg border border-gray-600 shadow-sm mb-6">
        <img src={qrCodeUrl} alt="QR Code" className="w-32 h-32" />
        <p className="text-sm text-gray-300 mt-2 font-medium">扫码关注，获取更多玩法</p>
      </div>
      
      <button
        onClick={onReset}
        className="w-full max-w-md bg-amber-600 text-white font-bold py-3 px-4 rounded-xl shadow-lg hover:bg-amber-700 transition-colors duration-300 focus:outline-none focus:ring-4 focus:ring-amber-500"
      >
        再试一次
      </button>
    </div>
  );
};

export default ResultDisplay;
