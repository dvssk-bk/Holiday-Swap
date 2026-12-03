function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('avatar_process_failed'))
    image.src = src
  })
}

/**
 * Crops any image to a square and compresses it, so avatars stay small
 * enough for profile queries and local demo storage.
 */
export async function prepareAvatar(file: File, size = 512): Promise<Blob> {
  if (!file.type.startsWith('image/')) throw new Error('avatar_not_image')

  const objectUrl = URL.createObjectURL(file)
  try {
    const image = await loadImage(objectUrl)
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size

    const context = canvas.getContext('2d')
    if (!context) throw new Error('avatar_process_failed')

    const scale = Math.max(size / image.naturalWidth, size / image.naturalHeight)
    const width = image.naturalWidth * scale
    const height = image.naturalHeight * scale

    context.drawImage(image, (size - width) / 2, (size - height) / 2, width, height)

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', 0.86),
    )
    if (!blob) throw new Error('avatar_process_failed')
    return blob
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}
