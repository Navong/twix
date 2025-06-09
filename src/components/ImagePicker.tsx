import React, { useState, useEffect } from 'react';
import { ImageIcon } from 'lucide-react';
import { Button } from './ui/button';
import Image from 'next/image';
import { useDropzone } from 'react-dropzone';

interface ImagePickerProps {
  imageFile: File | null;
  setImageFile: (file: File | null) => void;
}

const ImagePicker: React.FC<ImagePickerProps> = ({ imageFile, setImageFile }) => {
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (imageFile) {
      const url = URL.createObjectURL(imageFile);
      setImagePreviewUrl(url);

      return () => {
        URL.revokeObjectURL(url);
      };
    } else {
      setImagePreviewUrl(null);
    }
  }, [imageFile]);

  const { getRootProps, getInputProps } = useDropzone({
    accept: {
      'image/*': []
    },
    multiple: false,
    onDrop: (acceptedFiles) => {
      const file = acceptedFiles[0];
      if (file) {
        setImageFile(file);
      }
    }
  });

  return (
    <>
      {!imageFile && (
        <div
          {...getRootProps()}
          className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg p-6 cursor-pointer hover:bg-gray-100 transition"
        >
          <input {...getInputProps()} />
          <ImageIcon className="size-8 text-gray-400 mb-2" />
          <span className="text-sm text-gray-500">Click or drag image here</span>
        </div>
      )}

      {imageFile && imagePreviewUrl && (
        <div className="relative border rounded-lg p-4 space-y-2">
          <Image
            src={imagePreviewUrl}
            alt="Preview"
            width={200}
            height={200}
          />
          <Button
            type="button"
            className="absolute top-2 right-2 text-gray-500 hover:text-red-500 text-xl leading-none"
            onClick={() => setImageFile(null)}
          >
            &times;
          </Button>
        </div>
      )}
    </>
  );
};

export default ImagePicker;