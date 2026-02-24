'use client';

import loader from '@/components/loader/component';
export default function ComponentsDemo() {
  return (
    <main className="min-h-screen p-8 bg-gray-50">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold mb-2">Component Showcase</h1>
        <p className="text-lg text-gray-600 mb-12">
          All generated components for shoiw
        </p>


        <div className="mb-8 p-6 bg-white rounded-lg shadow">
          <h2 className="text-2xl font-semibold mb-4">loader</h2>
          <div className="flex justify-center p-8">
            <loader />
          </div>
        </div>
      </div>
    </main>
  );
}
