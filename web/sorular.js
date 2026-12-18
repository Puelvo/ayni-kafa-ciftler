(function (kok) {
  // Her konuda 8 kelime, 4 çizim, 4 hangimiz, 4 skala, 4 birlikte çizim sorusu var; tek konu bir oyunu doldurur.
  const KONULAR = [
    { id: 'biz', ad: 'Biz ikimiz', kelime: [
      'İlişkimizi tek renkle anlat.', 'Bir hayvan olsak hangi hayvan çifti olurduk?', 'Arkadaşlarımız bizi hangi kelimeyle anlatır?', 'En sık tartıştığımız saçma konu?',
      'Birlikte en iyi yaptığımız şey?', 'Bize en yakışan mevsim?', 'Birbirimize en çok söylediğimiz söz?', 'Takımımızın adı ne olurdu?'
    ], cizim: ['İkimizin logosunu çiz.', 'Partnerinin kızgın yüzünü çiz.', 'İkimizi yan yana çiz.', 'Partnerinin en sevdiğin özelliğini çiz.'
    ], hangimiz: ['Kim daha inatçı?', 'Kim daha çabuk ağlar?', 'Tartışmadan sonra ilk adımı kim atar?', 'Sürprizi kim ağzından kaçırır?'
    ], skala: ['Ne kadar dakik bir çiftiz?', 'Ne kadar kıskanç bir çiftiz?', 'Dışarıdan ne kadar komik görünüyoruz?', 'Birbirimizin aklını ne kadar okuyabiliyoruz?'], birlikte: ['İkimizin heykelini çizin.', 'Takımımızın maskotunu çizin.', 'İkimizin karışımı bir insan çizin.', 'Bizi kızdırınca ortaya çıkan canavarı çizin.'] },

    { id: 'ani', ad: 'Anılarımız', kelime: [
      'İlk buluşmamızı tek nesneyle anlat.', 'Birlikte en çok güldüğümüz an?', 'Birlikte en kötü fikrimiz neydi?', 'Birlikte yediğimiz en güzel yemek?',
      'İlk mesajlarımız en çok ne hakkındaydı?', 'En utandığımız ortak anımız?', 'Tekrar yaşamak istediğimiz gün?', 'Birlikte gittiğimiz en güzel yer?'
    ], cizim: ['İlk buluştuğumuz yeri çiz.', 'İlk buluşmamızda üstümüzde ne vardı, çiz.', 'Birlikte en komik anımızı çiz.', 'En güzel günümüzü çiz.'
    ], hangimiz: ['İlk adımı kim attı?', 'İlk buluşmada kim daha heyecanlıydı?', 'Özel günleri kim daha iyi hatırlar?', 'Eski fotoğraflara kim daha çok bakar?'
    ], skala: ['İlk buluşmamız ne kadar iyi geçti?', 'İlk günlerimize göre ne kadar değiştik?', 'İlk tanıştığımızda ne kadar utangaçtık?', 'Ortak anılarımızı ne kadar iyi hatırlıyoruz?'], birlikte: ['İlk buluşmamızdaki halimizi tek kişi olarak çizin.', 'Birlikte gittiğimiz bir yerin kulesini çizin.', 'En komik anımızın heykelini çizin.', 'İlk tanıştığımız günkü kıyafetlerden bir manken çizin.'] },

    { id: 'hayal', ad: 'Gelecek ve hayaller', kelime: [
      'Piyango çıksa ilk alacağımız şey?', 'Birlikte açacağımız dükkân ne satardı?', 'Birlikte öğrenmemiz gereken bir şey?', 'On yıl sonra hangi şehirdeyiz?',
      'Hayalimizdeki evde mutlaka olacak şey?', 'Seneye bu zamanlar ne yapıyor olacağız?', 'Yaşlanınca en çok neyle uğraşırız?', 'Bu yıl birlikte yapmamız gereken tek şey?'
    ], cizim: ['On yıl sonraki halimizi çiz.', 'İkimizin hayalindeki evi çiz.', 'Yetmiş yaşındaki halimizi çiz.', 'Birlikte kuracağımız işin tabelasını çiz.'
    ], hangimiz: ['Önce kim ünlü olur?', 'Yaşlanınca kim daha huysuz olur?', 'Büyük planları kim yapar?', 'Bir gün her şeyi bırakıp köye kim taşınmak ister?'
    ], skala: ['Para biriktirmekte ne kadar iyiyiz?', 'Geleceği ne kadar planlıyoruz?', 'Hayallerimiz birbirine ne kadar benziyor?', 'Birlikte iş kursak ne kadar başarılı oluruz?'], birlikte: ['Yaşlı halimizi tek kişi olarak çizin.', 'Hayalimizdeki çok katlı evi çizin.', 'Gelecekten gelen bir robot çizin.', 'Bizi geleceğe götürecek roketi çizin.'] },

    { id: 'yemek', ad: 'Yemek', kelime: [
      'İkimizi en iyi anlatan yemek?', 'Gece acıkınca ilk aklımıza gelen yiyecek?', 'Bir yemek programına çıksak ne pişirirdik?', 'Ömür boyu tek yemek yesek ne seçerdik?',
      'Asla ortak olamadığımız yiyecek?', 'Film izlerken yanımızda ne olmalı?', 'En sevdiğimiz kahvaltılık?', 'Pizzamızın üstünde mutlaka ne olur?'
    ], cizim: ['En sevdiğimiz yemeği çiz.', 'İkimizi birer sebze olarak çiz.', 'Hayalimizdeki kahvaltı sofrasını çiz.', 'Mutfakta en büyük felaketimizi ya da olabilecek olanı çiz.'
    ], hangimiz: ['Son dilimi kim yer?', 'Yemeği kim yakar?', 'Restoranda kim yarım saat menüye bakar?', 'Acıkınca kim daha sinirli olur?'
    ], skala: ['Mutfakta birlikte ne kadar iyiyiz?', 'Yeni yemek denemekte ne kadar cesuruz?', 'Ne kadar tatlıcı bir çiftiz?', 'Ne yiyeceğimize karar vermekte ne kadar zorlanıyoruz?'], birlikte: ['Kat kat dev bir hamburger çizin.', 'Çılgın bir aşçı çizin.', 'Üç katlı bir pasta çizin.', 'Kolları ve bacakları olan bir meyve çizin.'] },

    { id: 'gezi', ad: 'Gezi ve macera', kelime: [
      'Birlikte gitmek istediğimiz ilk ülke?', 'Issız adaya giderken yanımıza alacağımız ilk şey?', 'Yolculukta asla unutmadığımız eşya?', 'Tatilde en çok neye para harcarız?',
      'Deniz mi, dağ mı, şehir mi?', 'Uzun yolda dinleyeceğimiz ilk şarkı?', 'Tatilde en çok ne yüzünden tartışırız?', 'Birlikte denememiz gereken çılgın şey?'
    ], cizim: ['Birlikte en güzel tatilimizi ya da hayalini çiz.', 'Bavulumuzun içini çiz.', 'Kamp yaparken halimizi çiz.', 'Gitmek istediğimiz yerin kartpostalını çiz.'
    ], hangimiz: ['Kaybolsak yolu kim bulur?', 'Bavulu kim tıka basa doldurur?', 'Uçağı ya da otobüsü kim kaçırtır?', 'Paraşütle önce kim atlar?'
    ], skala: ['Çadırda bir hafta kalsak ne kadar mutlu oluruz?', 'Ne kadar maceracı bir çiftiz?', 'Plansız yolculukta ne kadar rahatız?', 'Yabancı bir ülkede derdimizi ne kadar anlatabiliriz?'], birlikte: ['Tatile çıkmış bir turist çizin.', 'Üstünde evi olan bir ağaç çizin.', 'Dalgıç kıyafetli bir hayvan çizin.', 'Issız adadaki palmiyeyi ve altındakileri çizin.'] },

    { id: 'ev', ad: 'Ev halleri', kelime: [
      'Pazar sabahı denince aklına ilk gelen?', 'Evde en çok duyulan cümlemiz?', 'Yarın işe gitmesek ilk ne yaparız?', 'En sevmediğimiz ev işi?',
      'Evde sürekli kaybolan şey?', 'Yağmurlu bir günde evde ne yaparız?', 'Evde en sevdiğimiz köşe?', 'Evcil hayvanımızın adı ne olurdu?'
    ], cizim: ['Partnerinin uyanınca saçını çiz.', 'Birlikte en çok kullandığımız eşyayı çiz.', 'İkimizin uyuma şeklini çiz.', 'Koltuktaki tipik halimizi çiz.'
    ], hangimiz: ['Sabahları kim daha huysuz?', 'Hazırlanması kimin daha uzun sürer?', 'Örümceği kim dışarı çıkarır?', 'Battaniyeyi kim çalar?'
    ], skala: ['Birlikte mobilya kursak ne kadar kavga ederiz?', 'Ne kadar düzenli bir çiftiz?', 'Bir gün telefonsuz kalsak ne kadar zorlanırız?', 'Bütün hafta evden çıkmasak ne kadar mutlu oluruz?'], birlikte: ['Sabah yeni uyanmış birini çizin.', 'İkimizin evcil hayvanını ayakta dururken çizin.', 'Üstü tıka basa dolu bir dolap çizin.', 'Evimizin robot hizmetçisini çizin.'] },

    { id: 'eglence', ad: 'Film, müzik, oyun', kelime: [
      'Biz bir film olsak türü ne olurdu?', 'Bizim şarkımız hangisi?', 'Tekrar tekrar izleyebileceğimiz film ya da dizi?', 'Hayatımızın filminde bizi hangi oyuncular canlandırsın?',
      'Karaokede söyleyeceğimiz şarkı?', 'Kurduğumuz müzik grubunun adı?', 'Birlikte katılacağımız yarışma programı?', 'En sevdiğimiz çizgi film kahramanı?'
    ], cizim: ['Hayatımızın filminin afişini çiz.', 'Sevdiğimiz bir filmi tek sahneyle çiz.', 'Müzik grubumuzun albüm kapağını çiz.', 'İkimizi çizgi film kahramanı olarak çiz.'
    ], hangimiz: ['Korku filminde önce kim bağırır?', 'Filmin ortasında kim uyuyakalır?', 'Oyunda kaybedince kim daha çok bozulur?', 'Diziyi gizlice kim tek başına izler?'
    ], skala: ['Birlikte karaoke yapsak ne kadar iyi oluruz?', 'Dans pistinde ne kadar iyiyiz?', 'Müzik zevkimiz ne kadar uyuyor?', 'Ne izleyeceğimizi seçmekte ne kadar hızlıyız?'], birlikte: ['Sahnede bir rock yıldızı çizin.', 'Yeni bir çizgi film kahramanı çizin.', 'Korku filminden çıkmış bir yaratık çizin.', 'Dans eden birini çizin.'] },

    { id: 'sacma', ad: 'Saçma sapan', kelime: [
      'Zombi istilasında ilk nereye kaçarız?', 'Süper kahraman ikilisi olsak gücümüz ne olurdu?', 'Uzaylılara bizi anlatan tek nesne?', 'Bir günlüğüne görünmez olsak ne yaparız?',
      'Banka soysak bizi ne ele verir?', 'Kendi ülkemizi kursak ilk yasamız?', 'Ev eşyası olsak hangi ikili olurduk?', 'Dünya rekoru kırsak hangi dalda olurdu?'
    ], cizim: ['Evcil bir canavarımız olsa nasıl görünürdü, çiz.', 'İkimizin birleşmiş halini çiz.', 'Kurduğumuz ülkenin bayrağını çiz.', 'Partnerini patates olarak çiz.'
    ], hangimiz: ['Zombi istilasında önce kim yakalanır?', 'Sokakta gördüğü kediyi eve kim getirir?', 'Uzaylılarla kim arkadaş olur?', 'Bir tarikatı yanlışlıkla kim kurar?'
    ], skala: ['Zombi istilasında ne kadar hayatta kalırız?', 'Gizli ajan olsak ne kadar iyi olurduk?', 'Ciddi bir ortamda gülmemeyi ne kadar başarırız?', 'Robotlar dünyayı ele geçirse ne kadar iyi anlaşırız?'], birlikte: ['Başı hayvan, bacakları insan bir yaratık çizin.', 'Bir uzaylı çizin.', 'İşe giden bir dinozor çizin.', 'Süper kahraman olmuş bir sebze çizin.'] },

    { id: 'romantik', ad: 'Romantik', kelime: [
      'Bir dahaki buluşmamız nerede olsun?', 'Bize romantizmi hatırlatan koku?', 'Birbirimize verdiğimiz en güzel hediye?', 'Bizim için mükemmel akşam nasıl başlar?',
      'Birlikteyken en huzurlu olduğumuz yer?', 'Aşkımızı tek emojiyle anlat.', 'Birbirimize taktığımız en güzel isim?', 'Küçük ama bizi en mutlu eden şey?'
    ], cizim: ['Mükemmel bir cumartesi gecesini çiz.', 'Aşkımızı kelime kullanmadan çiz.', 'Partnerine vermek istediğin hediyeyi çiz.', 'Hayalindeki buluşmayı çiz.'
    ], hangimiz: ['Kim daha romantik?', 'Önce kim "seni seviyorum" der?', 'Sürprizleri kim daha iyi yapar?', 'Kim daha çok sarılır?'
    ], skala: ['Ne kadar romantik bir çiftiz?', 'Birbirimizi şaşırtmakta ne kadar iyiyiz?', 'Duygularımızı ne kadar açık söylüyoruz?', 'Başkalarının yanında ne kadar yapışık duruyoruz?'], birlikte: ['Bir saksıda aşkımızın çiçeğini çizin.', 'Aşk tanrısını kendi yorumunuzla çizin.', 'Sarılan iki kişiyi çizin.', 'Elinde çiçekle bekleyen birini çizin.'] }
  ];
  const liste = [];
  for (const k of KONULAR) for (const tur of ['kelime', 'cizim', 'hangimiz', 'skala', 'birlikte'])
    k[tur].forEach((metin, i) => liste.push({ id: k.id + '-' + tur + i, konu: k.id, tur, metin, ozel: false }));
  const konular = KONULAR.map(k => ({ id: k.id, ad: k.ad }));
  if (typeof module === 'object' && module.exports) { module.exports = liste; module.exports.KONULAR = konular; }
  else { kok.SORULAR = liste; kok.KONULAR = konular; }
})(this);
