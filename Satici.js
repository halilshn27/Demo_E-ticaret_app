import { useState } from 'react';
import { View, Text, TextInput, ScrollView, Pressable, StyleSheet } from 'react-native';

const DURUMLAR = ['Sipariş alındı', 'Hazırlanıyor', 'Kargoya verildi', 'Teslim edildi'];
const SEKMELER = ['Siparişler', 'Muhasebe', 'Cari', 'Stok', 'Bilgilerim'];
// Sadece demo: gerçek uygulamada şifre koda yazılmaz, sunucuda kontrol edilir.
const SATICI = { kullanici: 'satici', sifre: 'mora1234' };
const ALANLAR = [
  ['unvan', 'Mağaza / şirket unvanı'],
  ['yetkili', 'Yetkili kişi'],
  ['vergiDairesi', 'Vergi dairesi'],
  ['vergiNo', 'Vergi / TC no'],
  ['telefon', 'Telefon'],
  ['eposta', 'E-posta'],
  ['adres', 'Adres'],
  ['iban', 'IBAN'],
];
export const BASLANGIC_STOK = 20;

const para = (n) => `${n.toFixed(2)} TL`;
const sayi = (m) => Number(String(m).replace(',', '.')) || 0;

function Satir({ ad, deger, kalin }) {
  return (
    <View style={s.satir}>
      <Text style={kalin && s.kalin}>{ad}</Text>
      <Text style={kalin && s.kalin}>{deger}</Text>
    </View>
  );
}

function Girdi({ ad, value, onChange, metin }) {
  return (
    <View style={s.satir}>
      <Text>{ad}</Text>
      <TextInput style={s.kutu} value={value} onChangeText={onChange}
        keyboardType={metin ? 'default' : 'numeric'} />
    </View>
  );
}

export default function Satici({
  urunler, siparisler, ilerlet, kapat, giris, setGiris, bilgi, setBilgi,
}) {
  const [kullaniciAdi, setKullaniciAdi] = useState('');
  const [sifre, setSifre] = useState('');
  const [hata, setHata] = useState('');
  const [sekme, setSekme] = useState('Siparişler');
  const [kdv, setKdv] = useState('20');
  const [kargo, setKargo] = useState('90');
  const [maliyet, setMaliyet] = useState('55');
  const [gider, setGider] = useState('0');
  const [fatura, setFatura] = useState(null); // açık taslağın sipariş no'su

  const kdvTutari = (t) => t - t / (1 + sayi(kdv) / 100);
  const ciro = siparisler.reduce((t, x) => t + x.toplam, 0);
  const tahsil = siparisler.filter((x) => x.durum === 3).reduce((t, x) => t + x.toplam, 0);
  const toplamKdv = kdvTutari(ciro);
  const urunMaliyeti = (ciro - toplamKdv) * sayi(maliyet) / 100;
  const kargoGideri = siparisler.length * sayi(kargo);
  const kar = ciro - toplamKdv - urunMaliyeti - kargoGideri - sayi(gider);
  const satilan = (id) => siparisler.reduce((t, x) => t + (x.kalemler[id] || 0), 0);

  const girisYap = () => {
    if (kullaniciAdi.trim().toLowerCase() === SATICI.kullanici && sifre === SATICI.sifre) {
      setGiris(true);
    } else {
      setHata('Kullanıcı adı veya şifre yanlış.');
    }
  };

  if (!giris) {
    return (
      <View style={[s.ekran, s.icerik]}>
        <Pressable onPress={kapat}><Text style={s.link}>Mağazaya dön</Text></Pressable>
        <Text style={s.baslik}>Satıcı girişi</Text>
        <TextInput style={s.alan} placeholder="Kullanıcı adı" value={kullaniciAdi}
          onChangeText={setKullaniciAdi} autoCapitalize="none" />
        <TextInput style={s.alan} placeholder="Şifre" value={sifre}
          onChangeText={setSifre} secureTextEntry autoCapitalize="none" />
        {hata !== '' && <Text>{hata}</Text>}
        <Pressable onPress={girisYap}><Text style={s.link}>Giriş yap</Text></Pressable>
      </View>
    );
  }

  return (
    <ScrollView style={s.ekran} contentContainerStyle={s.icerik} keyboardShouldPersistTaps="handled">
      <Pressable onPress={kapat}><Text style={s.link}>Mağazaya dön</Text></Pressable>
      <Text style={s.baslik}>Satıcı paneli</Text>
      <Pressable onPress={() => { setGiris(false); kapat(); }}>
        <Text style={s.link}>Satıcı çıkışı</Text>
      </Pressable>

      <View style={s.sekmeler}>
        {SEKMELER.map((x) => (
          <Pressable key={x} onPress={() => setSekme(x)} style={[s.sekme, sekme === x && s.secili]}>
            <Text style={sekme === x && s.beyaz}>{x}</Text>
          </Pressable>
        ))}
      </View>

      {sekme === 'Siparişler' && (
        <View>
          {siparisler.length === 0 && <Text>Henüz sipariş yok.</Text>}
          {siparisler.map((x) => (
            <View key={x.no} style={s.kart}>
              <Satir ad={`#${x.no}`} deger={para(x.toplam)} kalin />
              <Text>{x.eposta}</Text>
              <Text>{x.urunler}</Text>
              <Text style={s.kalin}>Kargo: {DURUMLAR[x.durum]}</Text>
              {x.durum < 3 && (
                <Pressable onPress={() => ilerlet(x.no)}>
                  <Text style={s.link}>Sonraki aşamaya al</Text>
                </Pressable>
              )}
              <Pressable onPress={() => setFatura(fatura === x.no ? null : x.no)}>
                <Text style={s.link}>Fatura taslağı</Text>
              </Pressable>
              {fatura === x.no && (
                <View style={s.fatura}>
                  <Text style={s.kalin}>Taslak, mali değeri yoktur</Text>
                  <Text>Satıcı: {bilgi.unvan || 'Bilgilerim sekmesinden doldur'}</Text>
                  <Text>{bilgi.vergiDairesi} {bilgi.vergiNo}</Text>
                  <Text>{bilgi.adres}</Text>
                  <Text>Alıcı: {x.eposta}</Text>
                  <Satir ad="Matrah" deger={para(x.toplam - kdvTutari(x.toplam))} />
                  <Satir ad={`KDV %${sayi(kdv)}`} deger={para(kdvTutari(x.toplam))} />
                  <Satir ad="Genel toplam" deger={para(x.toplam)} kalin />
                </View>
              )}
            </View>
          ))}
        </View>
      )}

      {sekme === 'Muhasebe' && (
        <View>
          <Girdi ad="KDV oranı (%)" value={kdv} onChange={setKdv} />
          <Girdi ad="Kargo ücreti / sipariş (TL)" value={kargo} onChange={setKargo} />
          <Girdi ad="Ürün maliyeti (%)" value={maliyet} onChange={setMaliyet} />
          <Girdi ad="Diğer giderler (TL)" value={gider} onChange={setGider} />
          <View style={s.kart}>
            <Satir ad="Ciro (KDV dahil)" deger={para(ciro)} />
            <Satir ad="KDV" deger={para(-toplamKdv)} />
            <Satir ad="Ürün maliyeti" deger={para(-urunMaliyeti)} />
            <Satir ad="Kargo" deger={para(-kargoGideri)} />
            <Satir ad="Diğer" deger={para(-sayi(gider))} />
            <Satir ad="Tahmini kâr" deger={para(kar)} kalin />
          </View>
        </View>
      )}

      {sekme === 'Cari' && (
        <View>
          {[...new Set(siparisler.map((x) => x.eposta))].map((mail) => {
            const onun = siparisler.filter((x) => x.eposta === mail);
            const borc = onun.reduce((t, x) => t + x.toplam, 0);
            const odenen = onun.filter((x) => x.durum === 3).reduce((t, x) => t + x.toplam, 0);
            return (
              <View key={mail} style={s.kart}>
                <Text style={s.kalin}>{mail}</Text>
                <Satir ad="Toplam satış" deger={para(borc)} />
                <Satir ad="Tahsil edilen" deger={para(odenen)} />
                <Satir ad="Bakiye" deger={para(borc - odenen)} kalin />
              </View>
            );
          })}
          <Satir ad="Toplam bekleyen" deger={para(ciro - tahsil)} kalin />
        </View>
      )}

      {sekme === 'Bilgilerim' && ALANLAR.map(([anahtar, etiket]) => (
        <TextInput key={anahtar} style={s.alan} placeholder={etiket} value={bilgi[anahtar] || ''}
          onChangeText={(deger) => setBilgi({ ...bilgi, [anahtar]: deger })} />
      ))}

      {sekme === 'Stok' && urunler.map((u) => (
        <Satir key={u.id} ad={u.ad}
          deger={`${BASLANGIC_STOK - satilan(u.id)} adet (${satilan(u.id)} satıldı)`} />
      ))}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  ekran: { flex: 1, backgroundColor: '#fff' },
  icerik: { padding: 20, paddingTop: 56 },
  baslik: { fontSize: 24, fontWeight: '700', marginBottom: 12 },
  link: { color: '#4a2545', fontWeight: '600', paddingVertical: 10 },
  sekmeler: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  sekme: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 10 },
  secili: { backgroundColor: '#4a2545' },
  beyaz: { color: '#fff' },
  kart: { borderWidth: 1, borderColor: '#eee', borderRadius: 12, padding: 14, marginBottom: 12 },
  satir: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, paddingVertical: 5 },
  kalin: { fontWeight: '700' },
  kutu: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 8, width: 90 },
  alan: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, marginBottom: 10 },
  fatura: { backgroundColor: '#f5f2f5', borderRadius: 8, padding: 10 },
});