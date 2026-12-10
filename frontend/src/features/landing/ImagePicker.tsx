import { memo, useState } from 'react'
import { ApiRequestError } from '../../api/client'
import { uploadPageImage } from '../../api/landing'
import FileField from '../../components/ui/FileField'

type ImagePickerProps = {
  label: string
  url: string
  onChange: (url: string) => void
}

const ImagePicker = ({ label, url, onChange }: ImagePickerProps) => {
  const [error, setError] = useState('')
  const [isUploading, setIsUploading] = useState(false)

  const handleFile = async (file?: File) => {
    if (!file) {
      return
    }

    setError('')
    setIsUploading(true)

    try {
      onChange(await uploadPageImage(file))
    } catch (uploadError) {
      setError(
        uploadError instanceof ApiRequestError
          ? uploadError.message
          : 'The image could not be uploaded.',
      )
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div>
      <FileField
        label={label}
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={(event) => {
          void handleFile(event.target.files?.[0])
        }}
      />
      {isUploading && <p className="mt-2 text-sm text-slate-500">Uploading image...</p>}
      {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
      {url && (
        <div className="mt-3">
          <img src={url} alt="" className="h-24 rounded-lg object-cover" />
          <button
            type="button"
            className="mt-2 text-sm font-medium text-red-700"
            onClick={() => onChange('')}
          >
            Remove image
          </button>
        </div>
      )}
    </div>
  )
}

export default memo(ImagePicker)
