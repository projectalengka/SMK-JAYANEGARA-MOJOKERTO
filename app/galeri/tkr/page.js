import { getSiteData, titleLines } from '../../../lib/data';
import GalleryPage from '../../components/GalleryPage';

export const revalidate = 60;

export async function generateMetadata() {
  const data = await getSiteData();
  const major = data.majors.find((m) => m.code === 'TKR');
  const title = titleLines(major?.gallery_title || 'Blueprint\nBengkel TKR').join(' ');
  return {
    title: `Galeri TKR — ${title} | SMK Jayanegara`,
    description: major?.gallery_intro || 'Empat stasiun kerja di bengkel TKR — pemindah tenaga, overhaul mesin, ganti ban, dan sistem rem.',
  };
}

export default async function GaleriTkrPage() {
  const data = await getSiteData();
  const major = data.majors.find((m) => m.code === 'TKR');
  const subtitle = titleLines(major?.gallery_title || 'Blueprint\nBengkel TKR');
  return (
    <GalleryPage
      code="tkr"
      title={major?.name || 'Teknik Kendaraan Ringan'}
      subtitle={[subtitle[0] || 'Blueprint', subtitle.slice(1).join(' ') || 'Bengkel TKR']}
      intro={major?.gallery_intro || 'Empat stasiun kerja di bengkel TKR — disusun seperti gambar kerja teknis: ada kode spesifikasi, bracket sudut, dan urutan pengerjaan. Klik foto untuk melihatnya lebih besar.'}
      items={data.photos.tkr}
      other={{ code: 'dkv' }}
    />
  );
}
