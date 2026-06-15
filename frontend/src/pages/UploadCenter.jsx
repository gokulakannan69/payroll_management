import React, { useState } from 'react';
import axios from 'axios';

function UploadCenter() {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState('');

  const handleFileChange = e => {
    setFile(e.target.files[0]);
  };

  const handleUpload = async e => {
    e.preventDefault();
    if (!file) return;
    const formData = new FormData();
    formData.append('document', file);
    setStatus('Uploading...');
    try {
      await axios.post('/api/rag/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setStatus('Upload successful!');
    } catch (err) {
      console.error(err);
      setStatus('Upload failed');
    }
  };

  return (
    <div className="container">
      <h1>Document Upload Center</h1>
      <form onSubmit={handleUpload} className="card">
        <input type="file" accept="application/pdf" onChange={handleFileChange} required />
        <button type="submit" className="button">Upload PDF</button>
      </form>
      {status && <p>{status}</p>}
    </div>
  );
}

export default UploadCenter;
