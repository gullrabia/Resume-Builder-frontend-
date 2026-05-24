import { BriefcaseBusiness, Mail, MapPin, Phone, User, Globe, Link} from 'lucide-react'
import React, { useEffect, useState } from 'react'

const PersonalInfoForm = ({ data, onChange, removeBackground, setRemoveBackground }) => {

    const [preview, setPreview] = useState(null)

    const handleChange = (field, value) => {
        onChange({ ...data, [field]: value })
    }

    const fields = [
        { key: "full_name", label: "Full Name", icon: User, type: "text", required: true },


        { key: "email", label: "Email Address", icon: Mail, type: "email", required: true },

        { key: "phone", label: "Phone Number", icon: Phone, type: "tel" },

        { key: "location", label: "Location", icon: MapPin, type: "text" },

        { key: "profession", label: "Profession", icon: BriefcaseBusiness, type: "text" },

        { key: "linkedin", label: "LinkedIn Profile", icon:Link, type: "url" },

        { key: "website", label: "Website", icon: Globe, type: "url" },


    ]

    //  Fix: safely create preview URL
    useEffect(() => {
        if (!data.image) {
            setPreview(null)
            return
        }

        // If image is already URL (string)
        if (typeof data.image === 'string') {
            setPreview(data.image)
            return
        }

        // If image is file
        const objectUrl = URL.createObjectURL(data.image)
        setPreview(objectUrl)

        return () => URL.revokeObjectURL(objectUrl)
    }, [data.image])

    return (
        <div>
            <h3 className='text-lg font-semibold text-gray-900'>
                Personal Information
            </h3>

            <p className='text-sm text-gray-600'>
                Get started with your personal information
            </p>

            <div className='flex items-center gap-4 mt-4'>

                {/* Image Upload */}
                <label className="cursor-pointer">
                    {preview ? (
                        <img
                            src={preview}
                            alt="User"
                            className="w-20 h-20 object-cover rounded-full border"
                        />
                    ) : (
                        <div className='inline-flex items-center gap-2 text-slate-600 hover:text-slate-700'>
                            <User className='size-10 p-2.5 border rounded-full' />
                            <span>Upload user image</span>
                        </div>
                    )}

                    <input
                        type='file'
                        accept='image/jpeg, image/png'
                        className='hidden'
                        onChange={(e) => handleChange("image", e.target.files[0])}
                    />
                </label>

                {/* Remove Background Toggle */}
                {data.image && typeof data.image !== 'string' && (
                    <div className='flex flex-col gap-1 text-sm'>
                        <p>Remove Background</p>

                        <label className='relative inline-flex items-center cursor-pointer gap-3'>
                            <input
                                type='checkbox'
                                className='sr-only peer'
                                onChange={() => setRemoveBackground(prev => !prev)}
                                checked={removeBackground}
                            />

                            <div className='w-9 h-5 bg-slate-300 rounded-full peer-checked:bg-green-600 transition-colors' />

                            <span className='absolute left-1 top-1 w-3 h-3 bg-white rounded-full transition-transform peer-checked:translate-x-4' />
                        </label>
                    </div>
                )}
            </div>

            {fields.map((field) => {
                const Icon = field.icon;
                return (
                    <div key={field.key} className='space-y-1 mt-5'>

                        <label className='flex items-center gap-2 text-sm font-medium text-gray-600'>
                            <Icon className="size-4" />

                            {field.label}
                            {field.required && <span className='text-red-500'>*</span>}
                        </label>

                        <input type={field.type} value={data[field.key] || ""} onChange={(e) => handleChange(field.key, e.target.value)}
                            className='mt-1 w-full px-3 py-2 border-gray-300 rounded-lg focus:ring focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors text-sm' placeholder={`Enter your ${field.label.toLocaleLowerCase()}`} required={field.required}


                        />

                    </div>
                )

            })}

        </div>
    )
}

export default PersonalInfoForm