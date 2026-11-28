import type { Locale } from '../../i18n.ts'
import ImageConvert from '../image-convert/ImageConvert.tsx'

export default function JpgToPng({ locale }: { locale: Locale }) {
  return <ImageConvert from="image/jpeg" to="image/png" locale={locale} />
}
