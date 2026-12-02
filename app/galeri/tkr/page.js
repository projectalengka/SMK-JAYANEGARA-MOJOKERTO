import { getSiteData } from '../../../lib/data';
import GalleryPage from '../../components/GalleryPage';

export const revalidate = 60;

export const metadata = {
  title: 'Galeri TKR — Blueprint Bengkel | SMK Jayanegara',
  description: 'Empat stasiun kerja di bengkel TKR — pemindah tenaga, overhaul mesin, ganti ban, dan sistem rem.',
};

export default async function GaleriTkrPage() {
  const data = await getSiteData();
  return (
    <GalleryPage
      code="tkr"
      title="Teknik Kendaraan Ringan"
      subtitle={['Blueprint', 'Bengkel TKR']}
      intro="Empat stasiun kerja di bengkel TKR — disusun seperti gambar kerja teknis: ada kode spesifikasi, bracket sudut, dan urutan pengerjaan. Klik foto untuk melihatnya lebih besar."
      items={data.photos.tkr}
      other={{ code: 'dkv' }}
    />
  );
}
