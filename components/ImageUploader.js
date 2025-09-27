import React, { useState, useRef, useCallback } from 'react';

const ImageUploader = ({ title, onImageUpload }) => {
  const [imagePreview, setImagePreview] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileChange = useCallback((event) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
      onImageUpload(file);
    } else {
      setImagePreview(null);
      onImageUpload(null);
    }
  }, [onImageUpload]);

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const IconUpload = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
    </svg>
  );

  return (
    <div
      className="bg-gray-700/50 border-2 border-dashed border-gray-600 rounded-xl p-6 text-center cursor-pointer hover:border-amber-500 hover:bg-gray-700 transition-all duration-300 flex flex-col justify-center items-center aspect-square"
      onClick={handleClick}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/png, image/jpeg, image/webp"
      />
      {imagePreview ? (
        <img src={imagePreview} alt="Preview" className="max-h-full max-w-full object-contain rounded-lg shadow-md" />
      ) : (
        <div className="flex flex-col items-center justify-center text-gray-400">
          <IconUpload />
          <h3 className="mt-4 text-lg font-semibold text-gray-300">{title}</h3>
          <p className="text-sm">点击选择图片</p>
        </div>
      )}
    </div>
  );
};

export default ImageUploader;
