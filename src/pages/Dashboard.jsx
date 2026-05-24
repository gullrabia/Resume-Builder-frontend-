import React, { useEffect, useState } from 'react'
import {
  FilePenLineIcon,
  PencilIcon,
  PlusIcon,
  TrashIcon,
  UploadCloudIcon,
  LoaderCircleIcon,
  XIcon
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import api from '../configs/api.js'
import pdfToText from 'react-pdftotext'
import toast from 'react-hot-toast'

const Dashboard = () => {

  const { user, token } = useSelector(state => state.auth)

  const colors = ["#9333ea", "#dc2626", "#d97706", "#0284c7", "#16a34a"]

  const [allResumes, setAllResumes] = useState([])
  const [resume, setResume] = useState(null)
  const [showCreateResume, setShowCreateResume] = useState(false)
  const [showUploadResume, setShowUploadResume] = useState(false)
  const [title, setTitle] = useState('')
  const [editResumeId, setEditResumeId] = useState(null)
  const [isLoading, setIsLoading] = useState(false)

  const navigate = useNavigate()

  // Load All Resumes
  const loadAllResumes = async () => {
    try {
      // ✅ Fixed: GET request does not take a body — removed {title}
      const { data } = await api.get('/api/users/resumes', {
        headers: { Authorization: token }
      })
      setAllResumes(data.resumes)
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message)
    }
  }

  // Create Resume
  const createResume = async (e) => {
    e.preventDefault() // ✅ Fixed: was 'event.preventDefault()' — wrong variable
    try {
      const { data } = await api.post('/api/resumes/create', { title }, {
        headers: { Authorization: token }
      })
      setAllResumes([...allResumes, data.resume])
      setTitle('')
      setShowCreateResume(false)
      navigate(`/app/builder/${data.resume._id}`)
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message)
    }
  }

  const uploadResume = async (e) => {
  e.preventDefault();

  if (!resume) {
    toast.error("Please select a PDF file");
    return;
  }

  setIsLoading(true);

  try {
    let resumeText = "";

    try {
      resumeText = await pdfToText(resume);
    } catch (pdfError) {
      console.log("PDF parse warning ignored:", pdfError);
      toast.error("Could not fully read PDF, trying anyway...");
      resumeText = "";
    }

    const { data } = await api.post(
      "/api/ai/upload-resume",
      { title, resumeText: resumeText || "resume uploaded without text extraction" },
      {
        headers: { Authorization: token }
      }
    );

    setTitle("");
    setResume(null);
    setShowUploadResume(false);

    navigate(`/app/builder/${data.resumeId}`);

  } catch (error) {
    toast.error(error?.response?.data?.message || error.message);
  }

  setIsLoading(false);
};

  // ✅ FIXED DELETE (IMPORTANT)
  const handleDeleteResume = async (resumeId) => {

    if (!window.confirm("Are you sure you want to delete this resume?")) return

    try {
      await api.delete(
        `/api/resumes/delete/${resumeId}`,   // ✅ FIXED ROUTE
        { headers: { Authorization: token } }
      )

      setAllResumes(prev => prev.filter(r => r._id !== resumeId))
      toast.success("Resume deleted successfully")

    } catch (error) {
      toast.error(error?.response?.data?.message || error.message)
    }
  }


  const editTitle = async (e) => {
  e.preventDefault()

  try {
    const { data } = await api.put(
      `/api/resumes/update`,   // ✅ FIXED (removed $)
      {
        resumeId: editResumeId,
        resumeData: { title }
      },
      {
        headers: { Authorization: token }
      }
    )

    // ✅ safe state update (prevents stale state bug)
    setAllResumes(prev =>
      prev.map(resume =>
        resume._id === editResumeId
          ? { ...resume, title }
          : resume
      )
    )

    setEditResumeId(null)   // ✅ better than ''
    setTitle('')

    toast.success("Title updated successfully")

  } catch (error) {
    toast.error(error?.response?.data?.message || error.message)
  }
}
  useEffect(() => {
    loadAllResumes()
  }, [])

  return (
    <div className='max-w-7xl mx-auto py-8 px-4'>

      {/* Top Buttons */}
      <div className='flex gap-4'>
        <button
          onClick={() => setShowCreateResume(true)}
          className='w-full sm:max-w-36 h-48 flex flex-col items-center justify-center rounded-lg gap-2 text-slate-600 border border-dashed hover:border-indigo-500 hover:shadow-lg'
        >
          <PlusIcon className='size-11 p-2.5 bg-indigo-500 text-white rounded-full' />
          <p className='text-sm'>Create Resume</p>
        </button>

        <button
          onClick={() => setShowUploadResume(true)}
          className='w-full sm:max-w-36 h-48 flex flex-col items-center justify-center rounded-lg gap-2 text-slate-600 border border-dashed hover:border-purple-500 hover:shadow-lg'
        >
          <UploadCloudIcon className='size-11 p-2.5 bg-purple-500 text-white rounded-full' />
          <p className='text-sm'>Upload Existing</p>
        </button>
      </div>

      <hr className='border-slate-300 my-6 sm:w-[305px]' />

      {/* Resume List */}
      <div className='grid grid-cols-2 sm:flex flex-wrap gap-4'>
        {allResumes.map((resumeItem, index) => {
          const baseColor = colors[index % colors.length]
          return (
            <div
              key={resumeItem._id}
              onClick={() => navigate(`/app/builder/${resumeItem._id}`)}
              className='relative w-full sm:max-w-36 h-48 flex flex-col items-center justify-center rounded-lg gap-2 border group hover:shadow-lg cursor-pointer'
              style={{
                background: `linear-gradient(135deg, ${baseColor}10, ${baseColor}40)`,
                borderColor: `${baseColor}40`
              }}
            >
              <FilePenLineIcon className="size-7" style={{ color: baseColor }} />
              <p className='text-sm text-center' style={{ color: baseColor }}>
                {resumeItem.title}
              </p>
              <p className='absolute bottom-1 text-[11px]' style={{ color: baseColor + '90' }}>
                {new Date(resumeItem.updatedAt).toLocaleDateString()}
              </p>

              {/* Actions */}
              <div
                onClick={e => e.stopPropagation()}
                className='absolute top-1 right-1 hidden group-hover:flex gap-1'
              >
                <TrashIcon
                  onClick={() => handleDeleteResume(resumeItem._id)}
                  className='size-6 p-1 hover:bg-white/50 rounded cursor-pointer'
                />
                <PencilIcon
                  onClick={() => {
                    setEditResumeId(resumeItem._id)
                    setTitle(resumeItem.title)
                  }}
                  className='size-6 p-1 hover:bg-white/50 rounded cursor-pointer'
                />
              </div>
            </div>
          )
        })}
      </div>

      {/* Create Modal */}
      {showCreateResume && (
        <div
          className="fixed inset-0 bg-black/70 flex items-center justify-center z-50"
          onClick={() => setShowCreateResume(false)}
        >
          <form
            onSubmit={createResume}
            onClick={(e) => e.stopPropagation()}
            className='bg-white rounded-lg p-6 w-full max-w-sm relative'
          >
            <h2 className='text-xl font-bold mb-4'>Create Resume</h2>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              type='text'
              placeholder='Enter resume title'
              className='w-full px-4 py-2 mb-4 border rounded focus:outline-none focus:ring-2 focus:ring-green-500'
              required
            />
            <button className='w-full py-2 bg-green-600 text-white rounded hover:bg-green-700'>
              Create
            </button>
            <XIcon
              onClick={() => setShowCreateResume(false)}
              className='absolute top-3 right-3 cursor-pointer'
            />
          </form>
        </div>
      )}

      {/* Upload Modal */}
      {showUploadResume && (
        <div
          className="fixed inset-0 bg-black/70 flex items-center justify-center z-50"
          onClick={() => setShowUploadResume(false)}
        >
          <form
            onSubmit={uploadResume}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-lg p-6 w-full max-w-sm relative"
          >
            <h2 className="text-xl font-bold mb-4">Upload Resume</h2>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              type="text"
              placeholder="Enter resume title"
              className="w-full px-4 py-2 mb-4 border rounded focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            <div>
              <label
                htmlFor="resume-input"
                className="block text-sm text-slate-700 cursor-pointer"
              >
                Select Resume File
                <div className="flex flex-col items-center justify-center gap-2 border border-dashed text-slate-400 rounded-md py-6 my-4 hover:border-green-500 hover:text-green-700 transition-colors">
                  {resume ? (
                    <p className="text-green-700">{resume.name}</p>
                  ) : (
                    <>
                      <UploadCloudIcon className="size-14 stroke-1" />
                    
                     {isLoading && <LoaderCircleIcon  className='animate-spin size-4 text-white'/>}
                     {isLoading ? 'uploading....' : 'Upload Resume'}
                    
                      <p>Upload Resume</p>
                    </>
                  )}
                </div>
              </label>
              <input
                id="resume-input"
                type="file"
                accept=".pdf"
                className="hidden"
                onChange={(e) => setResume(e.target.files[0])}
              />
            </div>
            {/* ✅ Fixed: button shows loading state and is disabled while uploading */}
            <button
              disabled={isLoading}
              className="w-full py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Uploading...' : 'Upload Resume'}
            </button>
            <XIcon
              onClick={() => setShowUploadResume(false)}
              className="absolute top-3 right-3 cursor-pointer"
            />
          </form>
        </div>
      )}

      {/* Edit Modal */}
      {editResumeId && (
        <div
          className="fixed inset-0 bg-black/70 flex items-center justify-center z-50"
          onClick={() => setEditResumeId(null)}
        >
          <form
            onSubmit={editTitle}
            onClick={(e) => e.stopPropagation()}
            className='bg-white rounded-lg p-6 w-full max-w-sm relative'
          >
            <h2 className='text-xl font-bold mb-4'>Edit Resume Title</h2>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              type='text'
              className='w-full px-4 py-2 mb-4 border rounded'
            />
            <button className='w-full mt-4 py-2 bg-green-600 text-white rounded hover:bg-green-700'>
              Update
            </button>
            <XIcon
              onClick={() => setEditResumeId(null)}
              className='absolute top-3 right-3 cursor-pointer'
            />
          </form>
        </div>
      )}

    </div>
  )
}

export default Dashboard