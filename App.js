import React, { useState, useCallback } from 'react';
import { AppState } from './types.js';
import ImageUploader from './components/ImageUploader.js';
import ResultDisplay from './components/ResultDisplay.js';
import LoadingSpinner from './components/LoadingSpinner.js';
import { generateTryOnImage } from './services/geminiService.js';

const App = () => {
  const [appState, setAppState] = useState(AppState.UPLOAD);
  const [personImage, setPersonImage] = useState(null);
  const [clothingImage, setClothingImage] = useState(null);
  const [generatedImage, setGeneratedImage] = useState(null);
  const [error, setError] = useState(null);

  const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result;
        const base64Data = result.split(',')[1];
        resolve({ data: base64Data, mimeType: file.type });
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const handleTryOn = useCallback(async () => {
    if (!personImage || !clothingImage) {
      setError("请确保已上传两张图片。");
      return;
    }

    setAppState(AppState.LOADING);
    setError(null);

    try {
      const personImageData = await fileToBase64(personImage);
      const clothingImageData = await fileToBase64(clothingImage);

      const resultBase64 = await generateTryOnImage(personImageData, clothingImageData);

      if (resultBase64) {
        setGeneratedImage(`data:image/png;base64,${resultBase64}`);
        setAppState(AppState.RESULT);
      } else {
        throw new Error("AI模型未能生成图片，请稍后重试。");
      }
    } catch (err) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : "发生未知错误，请重试。";
      setError(errorMessage);
      setAppState(AppState.ERROR);
    }
  }, [personImage, clothingImage]);

  const handleReset = () => {
    setPersonImage(null);
    setClothingImage(null);
    setGeneratedImage(null);
    setError(null);
    setAppState(AppState.UPLOAD);
  };

  const renderContent = () => {
    switch (appState) {
      case AppState.LOADING:
        return (
          <div className="flex flex-col items-center justify-center text-center p-8">
            <LoadingSpinner />
            <p className="text-lg font-semibold text-gray-200 mt-4">正在生成效果图...</p>
            <p className="text-sm text-gray-400 mt-2">AI正在努力工作中，请稍候片刻。</p>
          </div>
        );
      case AppState.RESULT:
        return <ResultDisplay generatedImage={generatedImage} onReset={handleReset} />;
      case AppState.ERROR:
        return (
          <div className="text-center p-8 bg-red-900/30 border border-red-500/50 rounded-lg">
            <h3 className="text-xl font-bold text-red-300">出错了</h3>
            <p className="text-red-400 mt-2 mb-4">{error}</p>
            <button
              onClick={handleReset}
              className="px-6 py-2 bg-red-600 text-white font-semibold rounded-lg shadow-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-opacity-75 transition-colors"
            >
              返回重试
            </button>
          </div>
        );
      case AppState.UPLOAD:
      default:
        return (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full px-4">
              <ImageUploader title="上传你的照片" onImageUpload={setPersonImage} />
              <ImageUploader title="上传服装照片" onImageUpload={setClothingImage} />
            </div>
            <div className="mt-8 w-full px-4">
              <button
                onClick={handleTryOn}
                disabled={!personImage || !clothingImage}
                className="w-full bg-amber-600 text-white font-bold py-4 px-4 rounded-xl shadow-lg hover:bg-amber-700 disabled:bg-gray-600 disabled:text-gray-400 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-amber-500"
              >
                一键试穿
              </button>
            </div>
          </>
        );
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-4 font-sans">
      <main className="w-full max-w-2xl bg-gray-800 rounded-2xl shadow-xl p-6 md:p-8 flex flex-col items-center">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-extrabold text-gray-100 tracking-tight">
            一三的试衣间
          </h1>
          <p className="text-gray-400 mt-2">快试试你中意的衣服吧！</p>
        </header>
        {renderContent()}
      </main>
      <footer className="text-center text-gray-500 text-xs mt-6">
        <p>&copy; 2024 Yisan's Fitting Room. All Rights Reserved.</p>
      </footer>
    </div>
  );
};

export default App;
