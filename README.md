# mora.

React Native (Expo) ile geliştirilen mobil e-ticaret **demo** uygulaması.

## Özellikler

**Müşteri**
- Ürün listesi, kategori filtresi ve fiyata göre sıralama
- Sepet ve 1.500 TL üzeri ücretsiz kargo bilgisi
- Kayıt ol, giriş yap, siparişlerim ve kargo takibi

**Satıcı**
- Ayrı satıcı girişi
- Sipariş ve kargo durumu yönetimi
- Fatura taslağı (mali değeri yoktur)
- Kazanç hesabı, cari ve stok takibi
- Satıcı bilgileri

## Kurulum

Gerekenler: Node.js (LTS) ve telefonda Expo Go.

```bash
npm install
npx expo start
```

Terminalde çıkan QR kodu telefonla okutun. Telefon ve bilgisayar aynı Wi-Fi ağında olmalı.

## Demo satıcı girişi

- Kullanıcı adı: `satici`
- Şifre: `mora1234`

## Dosyalar

| Dosya | İçerik |
|---|---|
| `App.js` | Mağaza ve sepet |
| `Hesap.js` | Giriş, kayıt, siparişler |
| `Satici.js` | Satıcı paneli |

## Sınırlamalar

- Veriler kalıcı değildir, uygulama yeniden başlayınca silinir.
- Gerçek ödeme ve resmi fatura yoktur.
- Giriş sistemi güvenli değildir, gerçek şifre veya kişisel bilgi girmeyin.
- Ürün görselleri internetten yüklenir.

## Yol haritası

- [ ] Supabase ile veritabanı ve güvenli giriş
- [ ] Ödeme altyapısı
- [ ] e-Arşiv fatura entegrasyonu
- [ ] Google Play ve App Store yayını
