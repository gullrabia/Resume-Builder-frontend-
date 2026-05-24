import React from 'react'
import ClassicTemplate from "../assets/templates/ClassicTemplate"
import MinimalImageTemplate from "../assets/templates/MinimalImageTemplate"
import MinimalTemplate from "../assets/templates/MinimalTemplate"
import ModernTemplate from "../assets/templates/ModernTemplate"

const ResumePreview = ({ data, template, accentColor, classes = "" }) => {

  const templates = {
    modern: ModernTemplate,
    minimal: MinimalTemplate,
    "minimal-image": MinimalImageTemplate,
    classic: ClassicTemplate
  }

  const SelectedTemplate = templates[template] || ClassicTemplate

  return (
    <div className="w-full bg-gray-100">
      <div
        id="resume-preview"
        className={`border border-gray-200 print:shadow-none print:border-none ${classes}`}
      >
        <SelectedTemplate data={data} accentColor={accentColor} />
      </div>

      {/* ✅ FIXED: removed jsx */}
      <style>{`
        @page {
          size: letter;
          margin: 0;
        }

        @media print {
          html, body {
            width: 8.5in;
            height: 11in;
            overflow: hidden;
          }

          body * {
            visibility: hidden;
          }

          #resume-preview,
          #resume-preview * {
            visibility: visible;
          }

          #resume-preview {
            position: absolute;
            left: 0;
            right: 0;
            margin: 0;
            width: 100%;
            height: auto;
            padding: 0;
            box-shadow: none !important;
            border: none !important;
          }
        }
      `}</style>
    </div>
  )
}

export default ResumePreview