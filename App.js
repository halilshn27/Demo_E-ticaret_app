import { useState } from 'react';
import {
  View, Text, Image, FlatList, ScrollView, Pressable, Modal, Alert, StyleSheet,
} from 'react-native';
import Hesap from './Hesap';
import Satici, { BASLANGIC_STOK } from './Satici';

const SITE = 'https://parrot-skirr-05679198.figma.site/market/';

const URUNLER = [
  ['Forma Seramik Vazo', 'Ev & Yaşam', 649, 'Yeni'],
  ['Studio Kablosuz Kulaklık', 'Teknoloji', 2499, 'İndirim', 2999],
  ['Rota Günlük Sneaker', 'Moda', 1799],
  ['Luna Masa Lambası', 'Ev & Yaşam', 1299, 'Çok Satan'],
  ['Terra Kanvas Çanta', 'Aksesuar', 849, 'Yeni'],
  ['Sera Dokuma Battaniye', 'Ev & Yaşam', 999],
  ['Dune Seramik Kupa Seti', 'Ev & Yaşam', 749, 'Yeni'],
  ['Atlas Deri Kayışlı Saat', 'Aksesuar', 1899, 'Yeni'],
  ['Echo Taşınabilir Hoparlör', 'Teknoloji', 1499, 'İndirim', 1799],
  ['Sahil Keten Gömlek', 'Moda', 1199, 'Yeni'],
].map(([ad, kategori, fiyat, etiket, eski], i) => ({
  id: String(i), ad, kategori, fiyat, etiket, eski,
  resim: { uri: `${SITE}item-${i}.webp` },
}));

const KATEGORILER = ['Tümü', 'Ev & Yaşam', 'Moda', 'Teknoloji', 'Aksesuar'];
const SIRALAR = ['Önerilen', 'En düşük fiyat', 'En yüksek fiyat'];
const tl = (n) => '₺' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

function Secenekler({ liste, secili, sec }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.secenekler}>
      {liste.map((x) => (
        <Pressable key={x} onPress={() => sec(x)} style={[s.cip, secili === x && s.cipSecili]}>
          <Text style={secili === x && s.beyaz}>{x}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

export default function App() {
  const [kategori, setKategori] = useState('Tümü');
  const [sira, setSira] = useState('Önerilen');
  const [sepet, setSepet] = useState({}); // { urunId: adet }
  const [acik, setAcik] = useState(false);
  const [hesapAcik, setHesapAcik] = useState(false);
  const [saticiAcik, setSaticiAcik] = useState(false);
  const [saticiGiris, setSaticiGiris] = useState(false);
  const [saticiBilgi, setSaticiBilgi] = useState({});
  const [kullanicilar, setKullanicilar] = useState([]);
  const [kullanici, setKullanici] = useState(null);
  const [siparisler, setSiparisler] = useState([]);

  let liste = URUNLER.filter((u) => kategori === 'Tümü' || u.kategori === kategori);
  if (sira === 'En düşük fiyat') liste = [...liste].sort((a, b) => a.fiyat - b.fiyat);
  if (sira === 'En yüksek fiyat') liste = [...liste].sort((a, b) => b.fiyat - a.fiyat);

  const sepettekiler = URUNLER.filter((u) => sepet[u.id] > 0);
  const adet = sepettekiler.reduce((t, u) => t + sepet[u.id], 0);
  const toplam = sepettekiler.reduce((t, u) => t + u.fiyat * sepet[u.id], 0);

  const kalanStok = (id) =>
    BASLANGIC_STOK - siparisler.reduce((t, x) => t + (x.kalemler[id] || 0), 0);

  const degistir = (id, fark) =>
    setSepet((eski) => ({
      ...eski,
      [id]: Math.min(kalanStok(id), Math.max(0, (eski[id] || 0) + fark)),
    }));

  const ilerlet = (no) =>
    setSiparisler((eski) => eski.map((x) => (x.no === no ? { ...x, durum: x.durum + 1 } : x)));

  const satinAl = () => {
    if (!kullanici) {
      setAcik(false);
      setHesapAcik(true);
      return;
    }
    setSiparisler([{
      no: 1001 + siparisler.length,
      eposta: kullanici.eposta,
      urunler: sepettekiler.map((u) => `${sepet[u.id]} x ${u.ad}`).join(', '),
      toplam,
      kalemler: sepet,
      durum: 0,
    }, ...siparisler]);
    Alert.alert('Siparişin alındı', 'Hesabım ekranından takip edebilirsin. Gerçek ödeme alınmaz.');
    setSepet({});
    setAcik(false);
  };

  const ustKisim = (
    <View>
      <Image source={{ uri: SITE + 'hero.webp' }} style={s.hero} />
      <Text style={s.slogan}>Gündelik hayata güzel dokunuşlar.</Text>
      <Text style={s.aciklama}>
        Evinden stiline, her gün kullanmaktan keyif alacağın özenle seçilmiş parçalar.
      </Text>
      <Text style={s.baslik}>Öne Çıkan Ürünler</Text>
      <Secenekler liste={KATEGORILER} secili={kategori} sec={setKategori} />
      <Secenekler liste={SIRALAR} secili={sira} sec={setSira} />
      <Text style={s.soluk}>{liste.length} ürün</Text>
    </View>
  );

  return (
    <View style={s.ekran}>
      <Text style={s.duyuru}>1.500 TL ve üzeri alışverişlerde ücretsiz kargo</Text>
      <View style={s.satir}>
        <Text style={s.logo}>mora.</Text>
        <Pressable onPress={() => setSaticiAcik(true)} style={[s.cip, { marginLeft: 'auto' }]}>
          <Text>Satıcı</Text>
        </Pressable>
        <Pressable onPress={() => setHesapAcik(true)} style={s.cip}>
          <Text>Hesabım</Text>
        </Pressable>
        <Pressable onPress={() => setAcik(true)} style={s.cip}>
          <Text>Sepet ({adet})</Text>
        </Pressable>
      </View>

      <FlatList
        data={liste}
        numColumns={2}
        keyExtractor={(u) => u.id}
        ListHeaderComponent={ustKisim}
        contentContainerStyle={s.icerik}
        columnWrapperStyle={s.sutunlar}
        renderItem={({ item }) => (
          <View style={s.kart}>
            <Image source={item.resim} style={s.resim} />
            {item.etiket && <Text style={s.etiket}>{item.etiket}</Text>}
            <Text style={s.soluk}>{item.kategori}</Text>
            <Text style={s.ad} numberOfLines={2}>{item.ad}</Text>
            <Text style={s.fiyat}>
              {tl(item.fiyat)} {item.eski && <Text style={s.eski}>{tl(item.eski)}</Text>}
            </Text>
            <Pressable style={s.buton} onPress={() => degistir(item.id, 1)}>
              <Text style={s.beyaz}>Sepete ekle</Text>
            </Pressable>
          </View>
        )}
      />

      <Modal visible={hesapAcik} animationType="slide" onRequestClose={() => setHesapAcik(false)}>
        <Hesap
          {...{ kullanicilar, setKullanicilar, kullanici, setKullanici, siparisler }}
          kapat={() => setHesapAcik(false)}
        />
      </Modal>

      <Modal visible={saticiAcik} animationType="slide" onRequestClose={() => setSaticiAcik(false)}>
        <Satici urunler={URUNLER} siparisler={siparisler} ilerlet={ilerlet}
          giris={saticiGiris} setGiris={setSaticiGiris}
          bilgi={saticiBilgi} setBilgi={setSaticiBilgi}
          kapat={() => setSaticiAcik(false)} />
      </Modal>

      <Modal visible={acik} animationType="slide" onRequestClose={() => setAcik(false)}>
        <View style={[s.ekran, s.icerik]}>
          <View style={s.satir}>
            <Text style={s.baslik}>Sepetim</Text>
            <Pressable onPress={() => setAcik(false)} style={s.cip}><Text>Kapat</Text></Pressable>
          </View>
          <ScrollView>
            {adet === 0 && <Text style={s.aciklama}>Sepetin boş. Ürün ekleyerek başla.</Text>}
            {sepettekiler.map((u) => (
              <View key={u.id} style={s.sepetSatiri}>
                <Image source={u.resim} style={s.kucukResim} />
                <View style={s.esnek}>
                  <Text style={s.ad}>{u.ad}</Text>
                  <Text>{tl(u.fiyat * sepet[u.id])}</Text>
                </View>
                <Pressable style={s.cip} onPress={() => degistir(u.id, -1)}><Text>−</Text></Pressable>
                <Text>{sepet[u.id]}</Text>
                <Pressable style={s.cip} onPress={() => degistir(u.id, 1)}><Text>+</Text></Pressable>
              </View>
            ))}
          </ScrollView>
          {adet > 0 && (
            <View>
              <Text style={s.aciklama}>
                {toplam >= 1500 ? 'Kargo ücretsiz' : `Ücretsiz kargo için ${tl(1500 - toplam)} daha ekle`}
              </Text>
              <Text style={s.baslik}>Toplam: {tl(toplam)}</Text>
              <Pressable style={s.buton} onPress={satinAl}>
                <Text style={s.beyaz}>Satın al</Text>
              </Pressable>
            </View>
          )}
        </View>
      </Modal>
    </View>
  );
}

const MOR = '#4a2545';

const s = StyleSheet.create({
  ekran: { flex: 1, backgroundColor: '#fff', paddingTop: 44 },
  duyuru: { backgroundColor: MOR, color: '#fff', textAlign: 'center', padding: 8, fontSize: 12 },
  satir: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 8 },
  logo: { fontSize: 30, fontWeight: '800', color: MOR },
  icerik: { paddingHorizontal: 12, paddingBottom: 40 },
  hero: { width: '100%', height: 220, borderRadius: 16 },
  slogan: { fontSize: 32, fontWeight: '700', color: MOR, marginTop: 16 },
  aciklama: { color: '#555', marginVertical: 8, lineHeight: 20 },
  baslik: { fontSize: 22, fontWeight: '700', marginVertical: 10 },
  secenekler: { marginBottom: 8 },
  cip: { borderWidth: 1, borderColor: '#ddd', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, marginRight: 8 },
  cipSecili: { backgroundColor: MOR, borderColor: MOR },
  beyaz: { color: '#fff', fontWeight: '600' },
  soluk: { color: '#888', fontSize: 12, marginVertical: 4 },
  sutunlar: { justifyContent: 'space-between' },
  kart: { width: '48%', marginBottom: 20 },
  resim: { width: '100%', aspectRatio: 4 / 5, borderRadius: 12, backgroundColor: '#eee' },
  etiket: { position: 'absolute', top: 8, left: 8, backgroundColor: '#fff', paddingHorizontal: 8, paddingVertical: 3, fontSize: 11 },
  ad: { fontSize: 14, fontWeight: '600', marginRight: 4 },
  fiyat: { fontSize: 15, marginVertical: 4 },
  eski: { color: '#999', textDecorationLine: 'line-through', fontSize: 13 },
  buton: { backgroundColor: MOR, borderRadius: 8, padding: 10, alignItems: 'center' },
  sepetSatiri: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  kucukResim: { width: 56, height: 70, borderRadius: 8 },
  esnek: { flex: 1 },
});