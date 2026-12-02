import { Category, Product, Promotion, RestaurantSettings, RestaurantTable } from '../types/index.ts';

export const demoCategories: Category[] = [
  { id: 'cat-1', name: 'Makanan Utama', slug: 'makanan-utama', displayOrder: 1, icon: 'Soup', isActive: true },
  { id: 'cat-2', name: 'Camilan Tradisional', slug: 'camilan-tradisional', displayOrder: 2, icon: 'UtensilsCrossed', isActive: true },
  { id: 'cat-3', name: 'Dessert & Manisan', slug: 'dessert-manisan', displayOrder: 3, icon: 'IceCream', isActive: true },
  { id: 'cat-4', name: 'Minuman & Kopi Daeng', slug: 'minuman-kopi', displayOrder: 4, icon: 'Coffee', isActive: true },
];

const createdAt = '2026-11-11T00:00:00.000Z';

export const demoProducts: Product[] = [
  { id: 'prod-1', categoryId: 'cat-1', categoryName: 'Makanan Utama', name: 'Ewako Coto', description: 'Coto Manado otentik dengan potongan daging sapi pilihan, disajikan dengan kuah kental kaya 40 rempah tradisional Manado.', price: 38000, imageUrl: '/src/assets/images/coto_makassar_bowl_1794359576133.jpg', isAvailable: true, isFeatured: true, tag: 'Favorit', stock: 999, createdAt },
  { id: 'prod-2', categoryId: 'cat-1', categoryName: 'Makanan Utama', name: 'Daeng Konro', description: 'Iga sapi empuk berdaging tebal disiram kuah rempah kluwek hitam pekat khas Manado yang gurih dan wangi.', price: 48000, imageUrl: '/src/assets/images/sop_konro_iga_1794359577471.jpg', isAvailable: true, isFeatured: true, tag: 'Best Seller', stock: 999, createdAt },
  { id: 'prod-3', categoryId: 'cat-1', categoryName: 'Makanan Utama', name: 'Mantap Pallu Basa', description: 'Daging sapi empuk berpadu kuah kaldu rempah gurih dengan taburan serundeng kelapa sangrai wangi khas Manado.', price: 35000, imageUrl: '/src/assets/images/pallu_basa_bowl_1794362832117.jpg', isAvailable: true, isFeatured: true, tag: 'Favorit', stock: 999, createdAt },
  { id: 'prod-4', categoryId: 'cat-1', categoryName: 'Makanan Utama', name: 'Ewako Saudara', description: 'Sop daging sapi khas Pangkep dengan kuah kaldu rempah berpadu susu dan bihun yang gurih menyegarkan.', price: 32000, imageUrl: '/src/assets/images/sop_saudara_1794364573929.jpg', isAvailable: true, isFeatured: false, tag: 'Khas Bugis', stock: 999, createdAt },
  { id: 'prod-5', categoryId: 'cat-1', categoryName: 'Makanan Utama', name: 'Daeng Palekko', description: 'Olahan bebek cincang empuk berbumbu cabai rawit pedas menyengat dan asam mangga muda khas Pinrang.', price: 42000, imageUrl: '/src/assets/images/bebek_palekko_1794364548252.jpg', isAvailable: true, isFeatured: true, tag: 'Pedas Nampol', stock: 999, createdAt },
  { id: 'prod-6', categoryId: 'cat-1', categoryName: 'Makanan Utama', name: 'Rasanna Parape', description: 'Ikan bakar segar pesisir Manado berlumur bumbu parape manis legit asam gurih khas Bugis-Manado.', price: 55000, imageUrl: '/src/assets/images/ikan_bakar_parape_1794364520904.jpg', isAvailable: true, isFeatured: false, tag: 'Rekomendasi', stock: 999, createdAt },
  { id: 'prod-7', categoryId: 'cat-2', categoryName: 'Camilan Tradisional', name: 'Ewako Jalangkote', description: 'Pastel renyah khas Manado berisi tauge, wortel, bihun, dan telur rebus, dicocol ke saus lombok cair pedas asam.', price: 8000, imageUrl: '/src/assets/images/jalangkote_makassar_1794359579071.jpg', isAvailable: true, isFeatured: true, tag: 'Favorit', stock: 999, createdAt },
  { id: 'prod-8', categoryId: 'cat-2', categoryName: 'Camilan Tradisional', name: 'Daeng Otak-Otak', description: 'Otak-otak ikan tenggiri segar yang dipanggang dalam daun pisang wangi, disantap dengan sambal kacang kental.', price: 10000, imageUrl: '/src/assets/images/otak_otak_bakar_1794364588793.jpg', isAvailable: true, isFeatured: true, tag: 'Tradisional', stock: 999, createdAt },
  { id: 'prod-9', categoryId: 'cat-3', categoryName: 'Dessert & Manisan', name: 'Daeng Ijo', description: 'Pisang raja manis dibalut adonan tepung pandan hijau lembut, disajikan bersama bubur sumsum gurih, es serut, dan sirup DHT merah.', price: 25000, imageUrl: '/src/assets/images/es_pisang_ijo_1794359577868.jpg', isAvailable: true, isFeatured: true, tag: 'Best Seller', stock: 999, createdAt },
  { id: 'prod-10', categoryId: 'cat-3', categoryName: 'Dessert & Manisan', name: 'Ewako Epe Bakar', description: 'Pisang raja bakar dipipihkan lalu disiram saus gula merah aren kental beraroma durian legit atau taburan keju.', price: 20000, imageUrl: '/src/assets/images/pisang_epe_bakar_1794362848982.jpg', isAvailable: true, isFeatured: true, tag: 'Favorit', stock: 999, createdAt },
  { id: 'prod-11', categoryId: 'cat-3', categoryName: 'Dessert & Manisan', name: 'Mantap Jipallu', description: 'Kue tradisional khas Bugis Manado bercita rasa manis legit dengan aroma gula aren kelapa dan rempah santan.', price: 22000, imageUrl: '/src/assets/images/kue_dange_1794364624796.jpg', isAvailable: true, isFeatured: false, tag: 'Manis Legit', stock: 999, createdAt },
  { id: 'prod-12', categoryId: 'cat-3', categoryName: 'Dessert & Manisan', name: 'Daeng Barongko', description: 'Kudapan pusaka Bugis terbuat dari pisang halusan, santan, dan telur yang dikukus lembut dalam bungkusan daun pisang.', price: 12000, imageUrl: '/src/assets/images/kue_barongko_1794364607703.jpg', isAvailable: true, isFeatured: true, tag: 'Warisan', stock: 999, createdAt },
  { id: 'prod-13', categoryId: 'cat-3', categoryName: 'Dessert & Manisan', name: 'Ewako Bayao', description: 'Kue putu cangkir manis legit gula merah hangat bertabur kelapa parut gurih khas tanah Daeng.', price: 15000, imageUrl: '/src/assets/images/kue_barongko_1794364607703.jpg', isAvailable: true, isFeatured: false, tag: 'Manis Gurih', stock: 999, createdAt },
  { id: 'prod-14', categoryId: 'cat-3', categoryName: 'Dessert & Manisan', name: 'Rasanna Dange', description: 'Kudapan bakar ketan hitam dan kelapa muda renyah khas Pangkep yang gurih harum menggugah selera.', price: 14000, imageUrl: '/src/assets/images/kue_dange_1794364624796.jpg', isAvailable: true, isFeatured: false, tag: 'Tradisional', stock: 999, createdAt },
  { id: 'prod-15', categoryId: 'cat-4', categoryName: 'Minuman & Kopi Daeng', name: 'Ewako Sarabba', description: 'Minuman kesehatan hangat khas Bugis-Manado racikan jahe merah, santan kental, kuning telur, gula aren, dan rempah wangi.', price: 18000, imageUrl: '/src/assets/images/sarabba_drink_1794359579262.jpg', isAvailable: true, isFeatured: true, tag: 'Best Seller', stock: 999, createdAt },
  { id: 'prod-16', categoryId: 'cat-4', categoryName: 'Minuman & Kopi Daeng', name: 'Daeng Teh Tarik', description: 'Teh pekat racikan khas kedai pesisir dengan paduan susu manis kental yang ditarik hingga berbusa lembut.', price: 10000, imageUrl: '/src/assets/images/teh_tarik_gelas_1794364688563.jpg', isAvailable: true, isFeatured: false, tag: 'Segar', stock: 999, createdAt },
  { id: 'prod-17', categoryId: 'cat-4', categoryName: 'Minuman & Kopi Daeng', name: 'Rasanna Jeruk', description: 'Perasan jeruk nipis dan jeruk purut asli Manado disajikan dingin dengan es, sangat menyegarkan sehabis bersantap coto.', price: 12000, imageUrl: '/src/assets/images/es_jeruk_nipis_1794364670355.jpg', isAvailable: true, isFeatured: false, tag: 'Segar Dingin', stock: 999, createdAt },
  { id: 'prod-18', categoryId: 'cat-4', categoryName: 'Minuman & Kopi Daeng', name: 'Ewako Kopi Toraja', description: 'Kopi Arabika Toraja asli dari dataran tinggi Manado, diseduh manual dengan aroma floral dan karamel yang mantap.', price: 15000, imageUrl: '/src/assets/images/kopi_toraja_1794364640151.jpg', isAvailable: true, isFeatured: true, tag: 'Kopi Khas', stock: 999, createdAt },
  { id: 'prod-19', categoryId: 'cat-4', categoryName: 'Minuman & Kopi Daeng', name: 'Daeng Markisa', description: 'Sirup markisa Malino asli dingin menyegarkan dengan bulir buah dan rasa asam manis alami.', price: 18000, imageUrl: '/src/assets/images/es_sirup_markisa_1794364655702.jpg', isAvailable: true, isFeatured: true, tag: 'Favorit Dingin', stock: 999, createdAt },
  { id: 'prod-20', categoryId: 'cat-4', categoryName: 'Minuman & Kopi Daeng', name: 'Mantap Susu', description: 'Susu sapi murni hangat berpadu dengan rempah pala dan cengkeh harum penghangat tubuh.', price: 14000, imageUrl: '/src/assets/images/susu_rempah_hangat_1794364706420.jpg', isAvailable: true, isFeatured: false, tag: 'Hangat Rempah', stock: 999, createdAt },
];

export const demoTables: RestaurantTable[] = Array.from({ length: 12 }, (_, index) => {
  const number = index + 1;
  return {
    id: `tbl-${number}`,
    tableNumber: `Meja ${String(number).padStart(2, '0')}`,
    capacity: number % 2 === 0 ? 4 : 2,
    isActive: true,
  };
});

export const demoPromotions: Promotion[] = [
  { id: 'promo-1', code: 'EWAKO10', discountType: 'percentage', discountValue: 10, minSpend: 50000, maxDiscount: 15000, quota: 500, usedCount: 12, isActive: true, validUntil: '2027-12-31' },
  { id: 'promo-2', code: 'DAENGHEMAT', discountType: 'fixed', discountValue: 10000, minSpend: 60000, maxDiscount: 10000, quota: 300, usedCount: 24, isActive: true, validUntil: '2027-12-31' },
];

export const demoSettings: RestaurantSettings = {
  name: 'Rasanna Daeng',
  tagline: 'Cita Rasa Otentik Anging Mammiri',
  address: 'Jl. Raya Politeknik, Kampus Politeknik Negeri Manado, Buha, Kec. Mapanget, Kota Manado, Sulawesi Utara 95252',
  phoneWhatsapp: '0812-4567-8910',
  openingHours: 'Setiap Hari, 09:00 - 22:00 WITA',
  qrisImageUrl: '/logo_rasanna_daeng.svg',
  isRestaurantOpen: true,
  announcement: 'Selamat datang di Rasanna Daeng! Nikmati kehangatan 40 rempah leluhur di Politeknik Negeri Manado.',
};
