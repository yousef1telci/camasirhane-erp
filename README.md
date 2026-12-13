# Çamaşırhane & Kuru Temizleme ERP

Modern kuru temizleme ve çamaşırhane işletmeleri için geliştirilmiş tam kapsamlı **ERP (Kurumsal Kaynak Planlama)** sistemi. Sipariş yönetimi, barkodlu üretim aşaması takibi, tahsilat/kasa raporları ve müşteriler için çevrimiçi sipariş takip ekranı içerir.

---

## Mimari ve Uygulamalar (Monorepo)

| Uygulama | Teknoloji | Port / Adres | Erişim Yetkisi |
| --- | --- | --- | --- |
| **API Sunucusu** (`apps/api`) | Node.js, Express, Mongoose, MongoDB | `http://localhost:3101/api` | REST API |
| **Web Yönetim Paneli** (`apps/web-admin`) | React, Vite, Tailwind CSS | `http://localhost:5101` | Yalnızca **Admin** + Herkese Açık `/track` |
| **Kasa & Operasyon Masaüstü** (`apps/desktop-winforms`) | C# WinForms (.NET 9), ZXing.Net | Masaüstü Uygulaması | **Admin** ve **Kasiyer** |

---

## Öne Çıkan Özellikler

* **Sipariş ve Aşama Takibi:** `Teslim Alındı` → `Yıkamada` → `Ütüde` → `Hazır` → `Teslim Edildi` akışı ve tam denetim geçmişi (`OrderStatusHistory`).
* **Barkod Üretimi ve Etiket Baskı:** WinForms uygulamasında `ZXing.Net` ile `Code128` barkod üretimi, `60x40 mm` etiket çizimi ve `PrintPreviewDialog` ile ekranda önizleme.
* **Hızlı Barkod Okutma:** Okuyucu veya klavye ile tek tuşla aşama ilerletme.
* **Kasa ve Tahsilat Yönetimi:** Parçalı/tam ödeme (`Nakit`, `Kredi Kartı`, `Havale`), günlük kasa raporu ve `@media print` destekli yazdırma.
* **KVKK / Gizlilik Dostu Müşteri Takibi (`/track`):** Müşteriler giriş yapmadan sipariş numarası veya barkod ile maskelenmiş ad (`Ah*** Yıl***`) üzerinden durumlarını görebilir.

---

## Kurulum ve Çalıştırma

### Gereksinimler
* **Node.js** 20+
* **MongoDB** (`localhost:27017`)
* **.NET 9 SDK** (Windows — masaüstü WinForms uygulaması için)

### 1. Ortam Değişkenlerini Hazırlayın
```bash
cp apps/api/.env.example apps/api/.env
cp apps/web-admin/.env.example apps/web-admin/.env
```
*(Windows PowerShell'de `Copy-Item` kullanabilirsiniz.)*

### 2. Bağımlılıkları Yükleyin ve Demo Verilerini Ekleyin
```bash
# API
cd apps/api
npm install
node scripts/seed.js

# Web Yönetim Paneli
cd ../web-admin
npm install
```

### 3. Uygulamaları Başlatın
Tek seferde tüm servisleri başlatmak için kök dizindeki PowerShell betiğini çalıştırabilirsiniz:
```powershell
.\start-demo.ps1
```

Veya her uygulamayı ayrı terminallerde başlatın:
* **API:** `cd apps/api && npm start`
* **Web Admin:** `cd apps/web-admin && npm run dev`
* **WinForms Masaüstü:** `cd apps/desktop-winforms && dotnet run`

---

## Demo Hesapları

| Rol | Kullanıcı Adı | Şifre | Ad Soyad | Web Paneli | Masaüstü Uygulaması |
| --- | --- | --- | --- | --- | --- |
| `admin` | `admin` | `123456` | YOUSEF TALJBINI | Evet | Evet |
| `kasiyer` | `kasiyer1` | `123456` | Zeynep Kaya | Hayır (403) | Evet |

---

## Lisans
Bu proje [MIT Lisansı](LICENSE) altında sunulmaktadır.
