import type { Locale } from '../../i18n.ts'
import ImageConvert from '../image-convert/ImageConvert.tsx'

export default function PngToWebp({ locale }: { locale: Locale }) {
  return <ImageConvert from="image/png" to="image/webp" locale={locale} />
}
