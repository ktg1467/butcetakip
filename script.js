let islemler = [];
let sonrakiId = 1;

const form = document.getElementById("islem-formu");
const formMesaj = document.getElementById("form-mesaj");
const toplamGelirEl = document.getElementById("toplam-gelir");
const toplamGiderEl = document.getElementById("toplam-gider");
const kalanBakiyeEl = document.getElementById("kalan-bakiye");
const kategoriListesiEl = document.getElementById("kategori-listesi");
const tabloGovde = document.getElementById("tablo-govde");
const bosTabloMesaj = document.getElementById("bos-tablo-mesaj");
const kayitSayisiEl = document.getElementById("kayit-sayisi");
const aramaInput = document.getElementById("arama-input");
const filtreTur = document.getElementById("filtre-tur");
const filtreKategori = document.getElementById("filtre-kategori");

function verileriYukle() {
  try {
    const kayitliVeri = localStorage.getItem("butce_islemleri");
    if (kayitliVeri) {
      islemler = JSON.parse(kayitliVeri);
    }
  } catch (e) {
    islemler = [];
  }
  for (let i = 0; i < islemler.length; i++) {
    if (islemler[i].id >= sonrakiId) {
      sonrakiId = islemler[i].id + 1;
    }
  }
}

function verileriKaydet() {
  try {
    localStorage.setItem("butce_islemleri", JSON.stringify(islemler));
  } catch (e) {}
}

const paraYaz = (deger) => Number(deger).toFixed(2).replace(".", ",") + " TL";

function mesajGoster(metin, hataMi) {
  formMesaj.textContent = metin;
  formMesaj.style.display = "block";
  formMesaj.style.color = hataMi ? "#c53030" : "#2f855a";
}

function kategoriRengi(ad) {
  switch (ad) {
    case "Gıda ve Market": return "#1f4e5f";
    case "Faturalar": return "#b7791f";
    case "Ulaşım": return "#2b6cb0";
    case "Kira ve Konut": return "#6b46c1";
    case "Eğitim": return "#2f855a";
    case "Eğlence": return "#c53030";
    default: return "#4a5568";
  }
}

function ozetGuncelle() {
  const gelirler = islemler.filter((x) => x.tur === "Gelir");
  const giderler = islemler.filter((x) => x.tur === "Gider");

  const toplamGelir = gelirler.reduce((toplam, x) => toplam + x.tutar, 0);
  const toplamGider = giderler.reduce((toplam, x) => toplam + x.tutar, 0);
  const kalan = toplamGelir - toplamGider;

  toplamGelirEl.textContent = paraYaz(toplamGelir);
  toplamGiderEl.textContent = paraYaz(toplamGider);
  kalanBakiyeEl.textContent = paraYaz(kalan);
  kalanBakiyeEl.style.color = kalan < 0 ? "#c53030" : "#1f4e5f";

  kategoriListesiEl.innerHTML = "";
  if (toplamGider === 0) {
    kategoriListesiEl.textContent = "Henüz gider kaydı yok.";
    return;
  }

  const dagilim = {};
  for (let g of giderler) {
    dagilim[g.kategori] = (dagilim[g.kategori] || 0) + g.tutar;
  }

  for (let ad in dagilim) {
    const tutar = dagilim[ad];
    const yuzde = Math.round((tutar / toplamGider) * 100);
    const satir = document.createElement("div");
    satir.className = "kategori-satir";
    satir.style.color = kategoriRengi(ad);
    satir.textContent = ad + ": " + paraYaz(tutar) + " (%" + yuzde + ")";
    kategoriListesiEl.appendChild(satir);
  }
}

function tabloyuCiz() {
  const aranan = aramaInput.value.trim().toLowerCase();
  const secilenTur = filtreTur.value;
  const secilenKat = filtreKategori.value;

  const filtrelenmis = islemler.filter((islem) => {
    const aramaOk = aranan === "" || islem.baslik.toLowerCase().includes(aranan);
    const turOk = secilenTur === "Tümü" || islem.tur === secilenTur;
    const katOk = secilenKat === "Tümü" || islem.kategori === secilenKat;
    return aramaOk && turOk && katOk;
  });

  tabloGovde.innerHTML = "";
  kayitSayisiEl.textContent = "Toplam " + filtrelenmis.length + " kayıt listeleniyor.";

  if (filtrelenmis.length === 0) {
    bosTabloMesaj.style.display = "block";
    bosTabloMesaj.textContent = islemler.length === 0 ? "Henüz kayıt eklenmedi." : "Aramaya uygun kayıt bulunamadı.";
    return;
  }

  bosTabloMesaj.style.display = "none";

  for (let islem of filtrelenmis) {
    const tr = document.createElement("tr");

    const tdAd = document.createElement("td");
    tdAd.textContent = islem.tekrarli ? islem.baslik + " (Sabit)" : islem.baslik;

    const tdKat = document.createElement("td");
    tdKat.textContent = islem.kategori;

    const tdOdeme = document.createElement("td");
    tdOdeme.textContent = islem.odeme;

    const tdTur = document.createElement("td");
    tdTur.textContent = islem.tur;

    const tdTutar = document.createElement("td");
    if (islem.tur === "Gelir") {
      tdTutar.textContent = "+" + paraYaz(islem.tutar);
      tdTutar.className = "tutar-gelir";
    } else {
      tdTutar.textContent = "-" + paraYaz(islem.tutar);
      tdTutar.className = "tutar-gider";
    }

    const tdSil = document.createElement("td");
    const silBtn = document.createElement("button");
    silBtn.type = "button";
    silBtn.className = "sil-btn";
    silBtn.textContent = "Sil";
    silBtn.addEventListener("click", function () {
      tr.remove();
      islemler = islemler.filter((x) => x.id !== islem.id);
      verileriKaydet();
      ozetGuncelle();
      tabloyuCiz();
      mesajGoster("Kayıt silindi.", false);
    });
    tdSil.appendChild(silBtn);

    tr.appendChild(tdAd);
    tr.appendChild(tdKat);
    tr.appendChild(tdOdeme);
    tr.appendChild(tdTur);
    tr.appendChild(tdTutar);
    tr.appendChild(tdSil);
    tabloGovde.appendChild(tr);
  }
}

form.addEventListener("submit", function (event) {
  event.preventDefault();

  const baslik = document.getElementById("baslik").value.trim();
  const tutar = parseFloat(document.getElementById("tutar").value);
  const tur = document.querySelector('input[name="tur"]:checked').value;
  const kategori = document.getElementById("kategori").value;
  const odeme = document.getElementById("odeme").value;
  const tekrarli = document.getElementById("tekrarli").checked;

  if (baslik === "") {
    mesajGoster("Lütfen işlem adını yazın.", true);
    return;
  } else if (isNaN(tutar) || tutar <= 0) {
    mesajGoster("Lütfen 0'dan büyük bir tutar girin.", true);
    return;
  } else if (kategori === "") {
    mesajGoster("Lütfen bir kategori seçin.", true);
    return;
  }

  islemler.push({
    id: sonrakiId++,
    baslik: baslik,
    tutar: tutar,
    tur: tur,
    kategori: kategori,
    odeme: odeme,
    tekrarli: tekrarli
  });

  verileriKaydet();
  ozetGuncelle();
  tabloyuCiz();
  form.reset();
  mesajGoster("İşlem kaydedildi.", false);
});

document.getElementById("form-temizle-btn").addEventListener("click", function () {
  formMesaj.style.display = "none";
});

document.getElementById("tumunu-sil-btn").addEventListener("click", function () {
  if (islemler.length === 0) {
    return;
  }
  islemler = [];
  verileriKaydet();
  ozetGuncelle();
  tabloyuCiz();
  mesajGoster("Tüm kayıtlar temizlendi.", false);
});

const ozetKartlari = document.querySelectorAll(".ozet-kart");
for (let i = 0; i < ozetKartlari.length; i++) {
  ozetKartlari[i].addEventListener("mouseover", function (event) {
    event.currentTarget.style.backgroundColor = "#f8fafc";
  });
  ozetKartlari[i].addEventListener("mouseout", function (event) {
    event.currentTarget.style.backgroundColor = "#ffffff";
  });
}

aramaInput.addEventListener("keydown", function (event) {
  if (event.key === "Escape") {
    aramaInput.value = "";
  }
});
aramaInput.addEventListener("keyup", tabloyuCiz);
filtreTur.addEventListener("change", tabloyuCiz);
filtreKategori.addEventListener("change", tabloyuCiz);

verileriYukle();
ozetGuncelle();
tabloyuCiz();
