import { useState } from 'react';
import { View, Text, TextInput, ScrollView, Pressable, StyleSheet } from 'react-native';

const DURUMLAR = ['Sipariş alındı', 'Hazırlanıyor', 'Kargoya verildi', 'Teslim edildi'];

export default function Hesap({
  kullanicilar, setKullanicilar, kullanici, setKullanici, siparisler, kapat,
}) {
  const [kayit, setKayit] = useState(false);
  const [ad, setAd] = useState('');
  const [eposta, setEposta] = useState('');
  const [sifre, setSifre] = useState('');
  const [hata, setHata] = useState('');

  const gonder = () => {
    const mail = eposta.trim().toLowerCase();
    const bulunan = kullanicilar.find((k) => k.eposta === mail);

    if (kayit) {
      if (!ad.trim() || !mail.includes('@') || sifre.length < 6)
        return setHata('Ad, geçerli e-posta ve en az 6 karakterlik şifre gir.');
      if (bulunan) return setHata('Bu e-posta zaten kayıtlı.');
      const yeni = { ad: ad.trim(), eposta: mail, sifre };
      setKullanicilar([...kullanicilar, yeni]);
      setKullanici(yeni);
    } else {
      if (!bulunan || bulunan.sifre !== sifre) return setHata('E-posta veya şifre yanlış.');
      setKullanici(bulunan);
    }
    setHata('');
    setSifre('');
  };

  const benim = siparisler.filter((x) => x.eposta === kullanici?.eposta);

  return (
    <ScrollView style={s.ekran} contentContainerStyle={s.icerik} keyboardShouldPersistTaps="handled">
      <Pressable onPress={kapat}><Text style={s.link}>Mağazaya dön</Text></Pressable>

      {!kullanici ? (
        <View>
          <Text style={s.baslik}>{kayit ? 'Kayıt ol' : 'Giriş yap'}</Text>
          {kayit && <TextInput style={s.kutu} placeholder="Ad soyad" value={ad} onChangeText={setAd} />}
          <TextInput style={s.kutu} placeholder="E-posta" value={eposta} onChangeText={setEposta}
            autoCapitalize="none" keyboardType="email-address" />
          <TextInput style={s.kutu} placeholder="Şifre" value={sifre} onChangeText={setSifre} secureTextEntry />
          {hata !== '' && <Text style={s.hata}>{hata}</Text>}
          <Pressable style={s.buton} onPress={gonder}>
            <Text style={s.beyaz}>{kayit ? 'Kayıt ol' : 'Giriş yap'}</Text>
          </Pressable>
          <Pressable onPress={() => { setKayit(!kayit); setHata(''); }}>
            <Text style={s.link}>{kayit ? 'Hesabın var mı? Giriş yap' : 'Hesabın yok mu? Kayıt ol'}</Text>
          </Pressable>
        </View>
      ) : (
        <View>
          <Text style={s.baslik}>Hesabım</Text>
          <Text>{kullanici.ad}</Text>
          <Text>{kullanici.eposta}</Text>
          <Pressable onPress={() => setKullanici(null)}><Text style={s.link}>Çıkış yap</Text></Pressable>

          <Text style={s.baslik}>Siparişlerim</Text>
          {benim.length === 0 && <Text>Henüz siparişin yok.</Text>}
          {benim.map((x) => (
            <View key={x.no} style={s.kart}>
              <Text style={s.kalin}>Sipariş #{x.no} · {x.toplam} TL</Text>
              <Text>{x.urunler}</Text>
              <Text style={[s.kalin, s.ara]}>Kargo takibi</Text>
              {DURUMLAR.map((d, i) => (
                <Text key={d} style={i <= x.durum ? s.tamam : s.bekliyor}>
                  {i <= x.durum ? '●' : '○'} {d}
                </Text>
              ))}
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  ekran: { flex: 1, backgroundColor: '#fff' },
  icerik: { padding: 20, paddingTop: 56 },
  baslik: { fontSize: 24, fontWeight: '700', marginVertical: 14 },
  kutu: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, marginBottom: 10 },
  buton: { backgroundColor: '#4a2545', borderRadius: 8, padding: 14, alignItems: 'center' },
  beyaz: { color: '#fff', fontWeight: '600' },
  link: { color: '#4a2545', fontWeight: '600', paddingVertical: 12 },
  hata: { color: '#b00020', marginBottom: 10 },
  kart: { borderWidth: 1, borderColor: '#eee', borderRadius: 12, padding: 14, marginBottom: 12 },
  kalin: { fontWeight: '700' },
  ara: { marginTop: 10 },
  tamam: { color: '#4a2545', marginTop: 4 },
  bekliyor: { color: '#aaa', marginTop: 4 },
});