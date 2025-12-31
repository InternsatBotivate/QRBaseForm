import React from 'react';
import DetailsForm from './components/DetailsForm';

function App() {
  return (
    <div className="min-h-screen w-full bg-slate-50 relative overflow-hidden flex items-center justify-center py-6 sm:py-12 px-4 sm:px-6 lg:px-8">
      {/* Background Blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-200/50 rounded-full blur-[100px] animate-blob mix-blend-multiply"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-200/50 rounded-full blur-[100px] animate-blob animation-delay-2000 mix-blend-multiply"></div>
      <div className="absolute top-[20%] right-[20%] w-[20%] h-[20%] bg-pink-200/50 rounded-full blur-[80px] animate-blob animation-delay-4000 mix-blend-multiply"></div>

      <DetailsForm />
    </div>
  );
}

export default App;
