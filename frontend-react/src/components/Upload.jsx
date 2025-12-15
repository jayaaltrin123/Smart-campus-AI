import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { uploadFile } from '../api/files';

const Upload = ({ onUploadSuccess }) => {
    const [uploadStatus, setUploadStatus] = useState('');

    const onDrop = useCallback(async (acceptedFiles) => {
        const file = acceptedFiles[0];
        setUploadStatus('Uploading...');
        try {
            await uploadFile(file);
            setUploadStatus('✅ Document uploaded successfully!');
            // Notify parent to refresh document list
            if (onUploadSuccess) {
                onUploadSuccess();
            }
            // Clear status after 3 seconds
            setTimeout(() => setUploadStatus(''), 3000);
        } catch (error) {
            console.error('Upload error:', error);
            setUploadStatus('❌ Upload failed. Please try again.');
        }
    }, [onUploadSuccess]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'application/pdf': ['.pdf'],
            'image/jpeg': ['.jpg', '.jpeg'],
            'image/png': ['.png']
        }
    });

    return (
        <div className="bg-white p-4 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold mb-3">📤 Upload Document</h3>
            <div className="p-4 border-2 border-dashed rounded-lg cursor-pointer border-gray-300 hover:border-blue-500 transition" {...getRootProps()}>
                <input {...getInputProps()} />
                {
                    isDragActive ?
                        <p className="text-center text-blue-500">Drop the file here ...</p> :
                        <p className="text-center text-gray-500">Drag 'n' drop a PDF or image (JPG, PNG) here, or click to select</p>
                }
            </div>
            {uploadStatus && <p className="mt-2 text-center text-sm font-semibold">{uploadStatus}</p>}
        </div>
    );
};

export default Upload;
