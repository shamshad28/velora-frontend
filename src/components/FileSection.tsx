import { useRef, useState, type ChangeEvent } from 'react'
import { Download, FileText, Trash2, Upload } from 'lucide-react'
import { formatApiError } from '../api/client'
import { projectsApi } from '../api/projects'
import type { FileResponse } from '../api/types'

interface FileSectionProps {
  projectId: string
  files: FileResponse[]
  currentUserId: string
  isAdmin: boolean
  onChange: (next: FileResponse[]) => void
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function FileSection({ projectId, files, currentUserId, isAdmin, onChange }: FileSectionProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleSelect = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    setUploading(true)
    setError(null)
    try {
      const uploaded = await projectsApi.uploadFile(projectId, file)
      onChange([uploaded, ...files])
    } catch (err) {
      setError(formatApiError(err))
    } finally {
      setUploading(false)
    }
  }

  const handleDownload = async (file: FileResponse) => {
    setBusyId(file.id)
    setError(null)
    try {
      await projectsApi.downloadFile(projectId, file.id, file.name)
    } catch (err) {
      setError(formatApiError(err))
    } finally {
      setBusyId(null)
    }
  }

  const handleDelete = async (fileId: string) => {
    setBusyId(fileId)
    setError(null)
    try {
      await projectsApi.deleteFile(projectId, fileId)
      onChange(files.filter((f) => f.id !== fileId))
    } catch (err) {
      setError(formatApiError(err))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <section className="stack-md">
      {error && <div className="alert alert-error">{error}</div>}

      <div className="section-toolbar">
        <p className="muted">Upload deliverables, invoices, or assets (max 20 MB per file).</p>
        <div>
          <input ref={inputRef} type="file" className="sr-only" onChange={handleSelect} />
          <button
            type="button"
            className="btn btn-primary"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
          >
            <Upload size={16} />
            <span>{uploading ? 'Uploading...' : 'Upload file'}</span>
          </button>
        </div>
      </div>

      {files.length === 0 ? (
        <div className="empty-card">No files uploaded to this project yet.</div>
      ) : (
        <div className="card table-card">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Size</th>
                <th>Uploaded</th>
                <th className="align-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {files.map((file) => {
                const canDelete = isAdmin || file.uploadedBy === currentUserId
                return (
                  <tr key={file.id}>
                    <td>
                      <span className="file-name-cell">
                        <FileText size={16} className="muted-icon" />
                        <span>{file.name}</span>
                      </span>
                    </td>
                    <td className="tabular muted">{formatBytes(file.sizeBytes)}</td>
                    <td className="tabular muted">{new Date(file.createdAt).toLocaleDateString()}</td>
                    <td className="align-right">
                      <div className="row-actions">
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          disabled={busyId === file.id}
                          onClick={() => handleDownload(file)}
                        >
                          <Download size={14} />
                          <span>Download</span>
                        </button>
                        {canDelete && (
                          <button
                            type="button"
                            className="icon-btn danger"
                            title="Delete file"
                            disabled={busyId === file.id}
                            onClick={() => handleDelete(file.id)}
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
