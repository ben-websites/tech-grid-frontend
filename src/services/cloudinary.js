import { api } from './api'

export function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('Failed to read image file'))
    reader.readAsDataURL(file)
  })
}

export function extractCloudinaryPublicId(url) {
  if (!url || typeof url !== 'string' || !url.includes('res.cloudinary.com')) return ''
  const match = url.match(/\/upload\/(?:v\d+\/)?(.+?)(?:\.[a-zA-Z0-9]+)?(?:\?.*)?$/)
  return match ? match[1] : ''
}

export async function uploadImageToCloudinary(file, folder = 'techgrid/products') {
  const base64 = await fileToBase64(file)
  const data = await api.post('/api/cloudinary/upload', { image: base64, folder })

  if (!data?.url) {
    throw new Error(data?.error || 'Image upload failed')
  }

  return {
    url: data.url,
    publicId: data.publicId || '',
  }
}

export async function deleteCloudinaryImage(urlOrPublicId) {
  const publicId = urlOrPublicId?.startsWith('http')
    ? extractCloudinaryPublicId(urlOrPublicId)
    : urlOrPublicId
  if (!publicId) return false
  try {
    await api.post('/api/cloudinary/delete', { publicId })
    return true
  } catch {
    return false
  }
}
