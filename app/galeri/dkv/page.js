import { getSiteData } from '../../../lib/data';
import GalleryPage from '../../components/GalleryPage';

export const revalidate = 60;

export const metadata = {
  title: 'Galeri DKV — Moodboard Studio | SMK Jayanegara',
  description: 'Empat momen dari studio DKV — ilustrasi digital, lab desain & layout, kelas fotografi, dan kolaborasi review karya.',
};

export default async function GaleriDkvPage() {
  const data = await getSiteData();
  return (
    <GalleryPage
      code="dkv"
      title="Desain Komunikasi Visual"
      subtitle={['Moodboard', 'Studio DKV']}
      intro="Empat momen dari studio DKV — ditempel seperti moodboard di dinding studio: ada selotip, palet warna, dan karya yang sedang tumbuh. Klik foto untuk melihatnya lebih besar."
      items={data.photos.dkv}
      other={{ code: 'tkr' }}
    />
  );
}
