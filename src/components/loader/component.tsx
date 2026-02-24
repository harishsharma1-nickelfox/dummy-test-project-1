'use client';


import { useState } from 'react';

export default function Loader() {
  const [loading, setLoading] = useState(true);

  return (
    <div className="flex justify-center items-center h-screen">
      <div className="spinner-border animate-spin inline-block w-8 h-8 border-4 rounded-full text-blue-500" role="status">
        <span className="sr-only">Loading...</span>
      </div>
    </div>
  );
}
