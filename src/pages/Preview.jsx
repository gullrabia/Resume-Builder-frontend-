import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import ResumePreview from '../components/ResumePreview';
import Loader from '../components/Loader';
import { ArrowLeftIcon } from 'lucide-react';
import { dummyResumeData } from '../assets/assets';

const Preview = () => {
  const { resumeId } = useParams();

  // FIX: consistent naming
  const [resumeData, setResumeData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadResume = () => {
    const foundResume =
      dummyResumeData.find((resume) => resume._id === resumeId) || null;

    setResumeData(foundResume);
    setIsLoading(false);
  };

  useEffect(() => {
    loadResume();
  }, [resumeId]);

  if (isLoading) {
    return <Loader />;
  }

  return resumeData ? (
    <div className="bg-slate-100 min-h-screen">
      <div className="max-w-3xl mx-auto py-10">
        <ResumePreview
          data={resumeData}
          template={resumeData.template}
          accentColor={resumeData.accent_color}
          className="py-4 bg-white"
        />
      </div>
    </div>
  ) : (
    <div className="flex flex-col items-center justify-center h-screen">
      <p className="text-center text-4xl text-slate-400">
        Resume Not Found
      </p>

      <a
        href="/"
        className="mt-6 bg-green-500 hover:bg-green-600 text-white rounded-full px-6 py-2 flex items-center gap-2 ring-1 ring-green-400 transition-colors"
      >
        <ArrowLeftIcon className="size-4" />
        Go to home page
      </a>
    </div>
  );
};

export default Preview;