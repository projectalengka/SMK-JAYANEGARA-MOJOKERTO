import { getSiteData, titleLines } from '../../../lib/data';
import GalleryPage from '../../components/GalleryPage';

export const revalidate = 60;

export async function generateMetadata() {
  const data = await getSiteData();
  const major = data.majors.find((m) => m.code === 'DKV');
  const title = titleLines(major?.gallery_title || 'Moodboard\nStudio DKV').join(' ');
  return {
    title: `Galeri DKV — ${title} | SMK Jayanegara`,
    description: major?.gallery_intro || 'Empat momen dari studio DKV — ilustrasi digital, lab desain & layout, kelas fotografi, dan kolaborasi review karya.',
  };
}

export default async function GaleriDkvPage() {
  const data = await getSiteData();
  const major = data.majors.find((m) => m.code === 'DKV');
  const subtitle = titleLines(major?.gallery_title || 'Moodboard\nStudio DKV');
  return (
    <GalleryPage
      code="dkv"
      title={major?.name || 'Desain Komunikasi Visual'}
      subtitle={[subtitle[0] || 'Moodboard', subtitle.slice(1).join(' ') || 'Studio DKV']}
      intro={major?.gallery_intro || 'Empat momen dari studio DKV — ditempel seperti moodboard di dinding studio: ada selotip, palet warna, dan karya yang sedang tumbuh. Klik foto untuk melihatnya lebih besar.'}
      items={data.photos.dkv}
      other={{ code: 'tkr' }}
    />
  );
}
