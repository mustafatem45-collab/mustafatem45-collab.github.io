// Sık karıştırılan kavram çiftleri. Kimlikler (h1 ..., örnekte h1-0 ...) kayıtlı ilerlemeye bağlıdır: sırayı değiştirme, sona ekle.
// Çift: [kimlik, konu, A, B, fark, [[örnek, doğru (0 = A, 1 = B), neden], ...]]
const HANGISI = [
  ['h1', 'e1', 'Özümleme', 'Uyma', 'Özümlemede yeni bilgi eski şemaya konur, uymada şema değişir ya da yenisi kurulur.', [
    ['Köpeği tanıyan Ela, ilk kez gördüğü koyuna “köpek” der.', 0, 'Koyunu elindeki köpek şemasına yerleştirmiştir, şema değişmemiştir.'],
    ['Ela, koyunun köpekten ayrı bir hayvan olduğunu öğrenir ve artık ona “koyun” der.', 1, 'Yeni bir koyun şeması kurmuştur.'],
    ['Tuşlu telefon kullanan dede, dokunmatik telefon için yeni bir kullanma biçimi öğrenir.', 1, 'Eski yol işe yaramadığı için şemasını değiştirmiştir.'],
    ['Biberondan içmeye alışkın bebek, eline verilen oyuncağı da emmeye başlar.', 0, 'Bildiği emme şemasını yeni nesneye uygulamıştır.']]],
  ['h2', 'e1', 'Büyüme', 'Olgunlaşma', 'Büyüme sayısal artıştır, olgunlaşma organın görevini yapabilecek duruma gelmesidir.', [
    ['Mert’in boyu bir yılda altı santimetre uzar.', 0, 'Bedende ölçülebilen bir artış vardır.'],
    ['Bebeğin bacak kasları artık yürüyebilecek duruma gelir.', 1, 'Kaslar görevini yapabilecek düzeye ulaşmıştır.'],
    ['Çocuğun el kasları kalemi tutabilecek yeterliğe erişir.', 1, 'Vurgu artışta değil, görevi yapabilecek hâle gelmektedir.'],
    ['Bebeğin kilosu doğumdan altı ay sonra iki katına çıkar.', 0, 'Kilo artışı sayısal bir değişmedir.']]],
  ['h3', 'e1', 'Hayali seyirci', 'Kişisel efsane', 'Hayali seyircide herkes ona bakıyor sanır, kişisel efsanede kendisini özel ve dokunulmaz sanır.', [
    ['Selin, saçındaki küçük bozukluğu bütün okulun konuşacağını düşünür.', 0, 'Herkesin dikkatinin kendisinde olduğunu sanır.'],
    ['Kaan, kasksız motora biner ve “Bana bir şey olmaz.” der.', 1, 'Kendisini tehlikelerden korunmuş sayar.'],
    ['Derya, “Benim yaşadığım aşkı dünyada kimse yaşamadı.” der.', 1, 'Duygularının eşsiz olduğuna inanır.'],
    ['Emre, kantine girince herkesin ayakkabısına baktığını sanıp geri döner.', 0, 'Çevresinde sürekli bir izleyici varmış gibi davranır.']]],
  ['h4', 'e1', 'Benmerkezcilik', 'Canlandırmacılık', 'Benmerkezci çocuk başkasının bakışını göremez, canlandırmacı çocuk cansıza can verir.', [
    ['Dört yaşındaki Can, telefonda dedesinin sorusuna yalnızca başını sallayarak yanıt verir.', 0, 'Dedesinin onu göremediğini hesaba katamaz.'],
    ['Ece, düşürdüğü bebeğinden “Canın yandı mı?” diye özür diler.', 1, 'Cansız oyuncağın acı duyduğunu düşünür.'],
    ['Ali, çarptığı masaya kızıp “Kötü masa, bana vurdu.” der.', 1, 'Masaya canlı gibi niyet yükler.'],
    ['Üç yaşındaki Nil, annesinin doğum gününe kendi sevdiği oyuncak arabayı seçer.', 0, 'Herkesin kendisi gibi istediğini sanır.']]],
  ['h5', 'e1', 'İpotekli kimlik', 'Askıya alma', 'İpotekli kimlikte (erken bağlanma) araştırmadan karar verilir, askıya almada araştırma sürer ama karar yoktur.', [
    ['Burak, hiç düşünmeden babasının istediği mesleği seçer ve bundan emindir.', 0, 'Karar vardır ama kendi araştırması yoktur.'],
    ['Zeynep, farklı bölümleri gezer, stajlara katılır ama henüz seçim yapmamıştır.', 1, 'Seçenekleri araştırır, kararını ertelemiştir.'],
    ['Ozan, ailesinin görüşlerini hiç sorgulamadan kendi görüşü sayar.', 0, 'Seçenek aramadan bağlanmıştır.'],
    ['Lale, birçok kulübe girip çıkar ve “Neyi istediğimi hâlâ arıyorum.” der.', 1, 'Arayış sürer, bağlanma henüz olmamıştır.']]],
  ['h6', 'e2', 'Olumsuz pekiştirme', 'Ceza', 'Pekiştirme davranışı artırır, ceza azaltmayı amaçlar.', [
    ['Emniyet kemeri takılınca sinir bozucu uyarı sesi kesilir, sürücü kemeri daha sık takar.', 0, 'İtici ses ortadan kalkmış ve davranış artmıştır.'],
    ['Kardeşine vuran Efe’nin tableti alınır, Efe artık vurmaz.', 1, 'Hoşa giden bir şey alınmış ve davranış azalmıştır. Bu II. tip cezadır.'],
    ['Şemsiye açınca ıslanmaktan kurtulan Ayça, yağmurda hep şemsiye açar.', 0, 'İtici durumdan kurtulmak şemsiye açmayı artırmıştır.'],
    ['Derste bağıran öğrenci azarlanır ve bağırmayı bırakır.', 1, 'Ortama itici bir uyarıcı girmiş, davranış azalmıştır. Bu I. tip cezadır.']]],
  ['h7', 'e2', 'Klasik koşullanma', 'Edimsel koşullanma', 'Klasikte tepkiyi uyarıcı başlatır, edimselde davranışı ardından gelen sonuç güçlendirir.', [
    ['Dişçide canı yanan Arda, dişçi aletinin sesini duyunca terlemeye başlar.', 0, 'Ses, acıyla eşleştiği için istemsiz bir tepki doğurur.'],
    ['Derse katıldıkça artı puan alan Defne, daha çok parmak kaldırır.', 1, 'Davranış, ardından gelen ödülle artmıştır.'],
    ['Limon sözcüğünü duyan Kerem’in ağzı sulanır.', 0, 'Sözcük, limonun tadıyla eşleşmiş ve istemsiz tepkiyi başlatmıştır.'],
    ['Kapıyı tırmalayınca dışarı çıkarılan kedi, her gün kapıyı tırmalar.', 1, 'Kedinin kendi davranışı istediği sonucu getirmiştir.']]],
  ['h8', 'e2', 'Genelleme', 'Ayırt etme', 'Genellemede benzer uyarıcılara aynı tepki verilir, ayırt etmede fark görülüp yalnız birine tepki verilir.', [
    ['Arının soktuğu Ada, sinekten de korkmaya başlar.', 0, 'Korku benzer bir böceğe yayılmıştır.'],
    ['Telefonu çalan Can, benzer seslere değil yalnız kendi zil sesine bakar.', 1, 'Sesleri birbirinden ayırmıştır.'],
    ['Bir matematik öğretmeninden çekinen Su, bütün matematik öğretmenlerinden çekinir.', 0, 'Tepki benzer kişilere yayılmıştır.'],
    ['Küçük Ege, komşunun sakin köpeğini sever ama hırlayan köpekten uzak durur.', 1, 'İki köpeğe farklı tepki verir.']]],
  ['h9', 'e2', 'İleriye ket vurma', 'Geriye ket vurma', 'İleriyede eski bilgi yeniyi bozar, geriyede yeni bilgi eskiyi bozar.', [
    ['Önce İngilizce öğrenen Mina, yeni başladığı Almancada sürekli İngilizce sözcükler söyler.', 0, 'Eski bilgi, yeni bilginin öğrenilmesini bozmuştur.'],
    ['Yeni adresini ezberleyen Tolga, eski adresini artık hatırlayamaz.', 1, 'Yeni bilgi eski bilgiyi bozmuştur.'],
    ['Eski telefon numarası aklına geldiği için Sude yeni numarasını bir türlü öğrenemez.', 0, 'Bozan eski, bozulan yeni bilgidir.'],
    ['Bu yılki öğrencilerinin adlarını öğrenen öğretmen, geçen yılkilerin adlarını karıştırır.', 1, 'Yeni adlar eskilerin hatırlanmasını zorlaştırmıştır.']]],
  ['h10', 'e2', 'Sabit oranlı pekiştirme', 'Sabit aralıklı pekiştirme', 'Oranlıda davranış sayısına, aralıklıda geçen süreye bakılır.', [
    ['Her on test bitirene bir yıldız verilir.', 0, 'Ödül, belli sayıda davranıştan sonra gelir.'],
    ['Öğretmen, her cuma o hafta ödevini yapanlara çıkartma verir.', 1, 'Ödül, hep aynı süre geçince gelir.'],
    ['Kafede her beş kahveden sonra bir kahve bedavadır.', 0, 'Sayı bellidir ve değişmez.'],
    ['Çalışan, maaşını her ayın aynı gününde alır.', 1, 'Belirleyici olan sayı değil, geçen süredir.']]],
  ['h11', 'e3', 'Sunuş yoluyla öğretim', 'Buluş yoluyla öğretim', 'Sunuşta kuralı öğretmen verir, buluşta öğrenci örneklerden kurala ulaşır.', [
    ['Öğretmen önce kuralı açıklar, sonra örneklerle pekiştirir.', 0, 'Bilgi öğretmenden gelir ve genelden özele gidilir.'],
    ['Öğretmen birçok örnek verir, öğrenciler ortak özelliği bulup kuralı kendileri söyler.', 1, 'Öğrenci örneklerden ilkeye ulaşmıştır.'],
    ['Derse ön örgütleyici ile başlanır, konu düzenli bir sırayla anlatılır.', 0, 'Ön örgütleyici, Ausubel’in sunuş yaklaşımının ögesidir.'],
    ['Öğretmen kuralı söylemez, sezgisel tahminler yapmaları için öğrencileri yönlendirir.', 1, 'Sezgi ve keşfetme Bruner’in buluş yaklaşımına özgüdür.']]],
  ['h12', 'e3', 'Rol oynama', 'Örnek olay', 'Rol oynamada durum canlandırılır, örnek olayda yazılı ya da anlatılan bir olay incelenip tartışılır.', [
    ['İki öğrenci satıcı ve müşteri olup alışverişi canlandırır.', 0, 'Öğrenciler başkasının yerine geçip oynamıştır.'],
    ['Sınıf, iş yerinde yaşanmış bir kazanın öyküsünü okur ve nedenlerini tartışır.', 1, 'Gerçek yaşamdan bir olay incelenmiştir.'],
    ['Öğretmen, sınavda kopya çeken bir öğrencinin durumunu anlatır ve çözüm önerileri ister.', 1, 'Olay oynanmaz, üzerinde düşünülür.'],
    ['Bir öğrenci hasta, diğeri hekim olur ve muayene sahnesini oynar.', 0, 'Duygu ve davranış canlandırmayla yaşanır.']]],
  ['h13', 'e3', 'Proje tabanlı öğrenme', 'Probleme dayalı öğrenme', 'Projede sonunda ürün ortaya konur, probleme dayalıda ağırlık problemi çözme sürecindedir.', [
    ['Öğrenciler altı hafta çalışıp okul için geri dönüşüm kutuları tasarlar ve sergiler.', 0, 'Uzun süreli çalışma somut bir ürünle bitmiştir.'],
    ['Gruplara belirsiz bir su kirliliği senaryosu verilir, neyi öğrenmeleri gerektiğini kendileri belirler.', 1, 'Öğrenme, gerçek yaşamdan bir problemle başlamıştır.'],
    ['Öğrenciler yaşadıkları ilçeyi araştırıp bir tanıtım filmi hazırlar.', 0, 'Çalışma ürüne, yani filme yöneliktir.'],
    ['Öğretmen, çözümü tek olmayan bir trafik sorununu verir ve gruplar çözüm yolları arar.', 1, 'Odak ürün değil, problemi çözme sürecidir.']]],
  ['h14', 'e3', 'Hayatilik', 'Aktüalite', 'Hayatilik günlük yaşama yarar sağlamaktır, aktüalite güncel olaydan yararlanmaktır.', [
    ['Öğretmen, yüzde hesabını market indirimleri üzerinden anlatır.', 0, 'Bilgi günlük yaşamda işe yarayacak biçimde verilmiştir.'],
    ['Öğretmen, o hafta yaşanan güneş tutulmasından yola çıkarak konuyu işler.', 1, 'Güncel bir olay derse taşınmıştır.'],
    ['Öğrenciler dilekçe yazmayı, ileride kullanacakları için gerçek örneklerle öğrenir.', 0, 'Yaşamda gerekecek bir beceri kazandırılmıştır.'],
    ['Seçim haftasında öğretmen, demokrasi konusunu gazete haberleriyle anlatır.', 1, 'Dersin çıkış noktası günün olayıdır.']]],
  ['h15', 'e4', 'Geçerlik', 'Güvenirlik', 'Geçerlik amacı ölçmektir, güvenirlik tutarlı ve hatasız ölçmektir.', [
    ['Matematik sınavındaki uzun paragraflar yüzünden sınav daha çok okuma becerisini ölçer.', 0, 'Sınav ölçmek istediği özelliği ölçmemektedir.'],
    ['Aynı yazılıyı iki öğretmen puanlar ve biri 80, diğeri 45 verir.', 1, 'Puanlar puanlayana göre değişmiştir, yani tutarsızdır.'],
    ['Öğretmen, sınavın bütün kazanımları temsil edip etmediğini uzmanlara sorar.', 0, 'Kapsamın temsil edilmesi geçerlikle ilgilidir.'],
    ['Test aynı gruba iki hafta sonra yeniden uygulanır ve puanların benzer çıkıp çıkmadığına bakılır.', 1, 'Zaman içindeki tutarlılık araştırılmaktadır.']]],
  ['h16', 'e4', 'Mutlak ölçüt', 'Bağıl ölçüt', 'Mutlak ölçüt önceden bellidir, bağıl ölçüt grubun başarısına göre oluşur.', [
    ['Dersi geçmek için 50 puan almak gerekir.', 0, 'Sınır, grubun başarısından bağımsızdır.'],
    ['Sınavda en yüksek puanı alan ilk on kişi kursa kabul edilir.', 1, 'Karar, kişinin gruptaki yerine göre verilir.'],
    ['Sınıf ortalamasının üstünde kalanlar başarılı sayılır.', 1, 'Ortalama gruba göre değişen bir ölçüttür.'],
    ['Yirmi sorudan en az on altısını doğru yapan üniteyi geçer.', 0, 'Herkes geçebilir ya da kalabilir, sınır sabittir.']]],
  ['h17', 'e4', 'Biçimlendirici değerlendirme', 'Düzey belirleyici değerlendirme', 'Biçimlendirici süreçte eksik gidermek içindir, düzey belirleyici sonda karar vermek içindir.', [
    ['Ünite sürerken yapılan kısa testte not verilmez, eksik konular yeniden anlatılır.', 0, 'Amaç, süreç içinde öğrenmeyi düzeltmektir.'],
    ['Dönem sonunda yapılan sınavla öğrencinin geçip geçmediğine karar verilir.', 1, 'Süreç bitmiştir ve sonuç kararı verilmektedir.'],
    ['Öğretmen, ders biterken çıkış kartı toplar ve ertesi günkü dersi buna göre düzenler.', 0, 'Bilgi, öğretimi iyileştirmek için kullanılmıştır.'],
    ['Kurs bitiminde yapılan sınavı geçenlere sertifika verilir.', 1, 'Sonda ulaşılan düzey belgelenmiştir.']]],
  ['h18', 'e4', 'Sabit hata', 'Sistematik hata', 'Sabit hata her ölçmede aynı miktardadır, sistematik hata ölçülen büyüklüğe ya da kişiye göre değişir.', [
    ['Öğretmen, bütün kâğıtlara yanlışlıkla 5 puan fazla verir.', 0, 'Hata herkes için aynı miktardadır.'],
    ['Bir metre, ölçülen uzunluk arttıkça daha fazla yanlış gösterir.', 1, 'Hatanın miktarı ölçülen büyüklüğe göre değişir.'],
    ['Öğretmen, sevdiği öğrencilerin kâğıdına bilerek fazla puan verir.', 1, 'Kaynağı ve yönü belli olan bu puanlama yanlılığı sistematik hatadır.'],
    ['Terazi her tartışta ağırlığı 100 gram fazla gösterir.', 0, 'Hata her tartışta tam 100 gramdır.']]],
  ['h19', 'e10', 'Örtük program', 'İhmal edilen program', 'Örtük program planda olmadığı hâlde öğrenilir, ihmal edilen program planda olduğu hâlde öğretilmez.', [
    ['Öğretmeni hep dakik olan sınıf, zamana saygıyı kendiliğinden öğrenir.', 0, 'Yazılı planda olmayan bir değer kazanılmıştır.'],
    ['Programda deney yapılması yazar ama öğretmen vakit yok diye deneyi atlar.', 1, 'Planda olan bir etkinlik uygulanmamıştır.'],
    ['Törenler ve okul kuralları, öğrencilere birlikte hareket etmeyi öğretir.', 0, 'Okulun havası, yazılı olmayan öğrenmeler sağlar.'],
    ['Müzik ünitesi programda vardır ama öğretmen o saatlerde test çözdürür.', 1, 'Resmî programdaki konu öğretilmemiştir.']]],
  ['h20', 'e10', 'Sarmal programlama', 'Doğrusal programlama', 'Sarmalda konu genişleyerek tekrarlanır, doğrusalda ön koşul sırasıyla bir kez ilerlenir.', [
    ['Kesirler her sınıfta yeniden ele alınır ve her yıl biraz daha derinleşir.', 0, 'Aynı konu genişleyerek tekrar edilmiştir.'],
    ['Toplama öğrenilmeden çarpmaya, çarpma öğrenilmeden bölmeye geçilmez.', 1, 'Konular ön koşul ilişkisiyle sıralanmıştır.'],
    ['Canlılar konusu üç yıl boyunca her seferinde daha ayrıntılı işlenir.', 0, 'Tekrar ve derinleşme birlikte görülür.'],
    ['Her basamak bir sonrakinin temelidir ve tamamlanan basamağa geri dönülmez.', 1, 'İlerleme düz bir çizgi gibidir.']]],
  ['h21', 'e10', 'Kavrama', 'Uygulama', 'Kavramada bilgi kendi sözcükleriyle açıklanır, uygulamada yeni bir durumda kullanılır.', [
    ['Öğrenci, okuduğu paragrafın ana fikrini kendi cümleleriyle söyler.', 0, 'Bilgiyi anlamış ve başka biçimde anlatmıştır.'],
    ['Öğrenci, öğrendiği alan formülüyle odasına kaç metrekare halı gerektiğini bulur.', 1, 'Bilgiyi yeni bir problemde kullanmıştır.'],
    ['Öğrenci, grafikte gördüğü değişimi sözle açıklar.', 0, 'Bilgiyi bir biçimden başka bir biçime çevirmiştir.'],
    ['Öğrenci, yazım kurallarını kullanarak daha önce görmediği bir metni düzeltir.', 1, 'Kuralı yeni bir duruma aktarmıştır.']]],
  ['h22', 'e6', 'Ben dili', 'Sen dili', 'Ben dili konuşanın duygusunu anlatır, sen dili karşıdakini suçlar.', [
    ['“Ders sırasında konuşulunca dikkatim dağılıyor ve üzülüyorum.”', 0, 'Davranış, etki ve duygu suçlamadan söylenmiştir.'],
    ['“Sen zaten hep saygısızsın.”', 1, 'Kişiliğe yönelen bir suçlama vardır.'],
    ['“Ödevler geç gelince okumaya yetişemiyorum, bu beni kaygılandırıyor.”', 0, 'Öğretmen durumun kendi üzerindeki etkisini anlatır.'],
    ['“Ne kadar dikkatsizsin, bir işi de doğru yap.”', 1, 'Karşıdaki yargılanmış ve etiketlenmiştir.']]],
  ['h23', 'e6', 'Önlemsel yaklaşım', 'Tepkisel yaklaşım', 'Önlemselde sorun çıkmadan önlem alınır, tepkiselde sorun çıktıktan sonra karşılık verilir.', [
    ['Öğretmen, yılın ilk haftasında kuralları öğrencilerle birlikte belirler.', 0, 'Sorun oluşmadan düzen kurulmuştur.'],
    ['Öğretmen, kavga eden iki öğrenciyi teneffüse çıkarmaz.', 1, 'Olmuş bir davranışa karşılık verilmiştir.'],
    ['Öğretmen, birbirini rahatsız edebilecek öğrencileri baştan ayrı oturtur.', 0, 'Olası sorun önceden düşünülmüştür.'],
    ['Öğretmen, gürültü başlayınca uyarır ve ceza verir.', 1, 'Harekete, sorun ortaya çıkınca geçmiştir.']]],
  ['h24', 'e5', 'Empati', 'Sempati', 'Empatide duygu anlaşılır, sempatide duygu paylaşılıp taraf olunur.', [
    ['“Emeğinin görülmemesi seni kırmış.” der ve sakince dinler.', 0, 'Duyguyu anladığını göstermiş ama kendi bakışını korumuştur.'],
    ['Arkadaşı anlatırken o da ağlar ve “Haklısın, ben de ona çok kızdım.” der.', 1, 'Aynı duyguya kapılıp taraf olmuştur.'],
    ['Danışman kendisini öğrencinin yerine koyar, ne hissettiğini anlar ve bunu ona iletir.', 0, 'Empatinin tanımı budur: anlamak ve anladığını iletmek.'],
    ['Takımı yenilen arkadaşıyla birlikte aynı üzüntüyü yaşar ve hakeme söylenir.', 1, 'Duyguyu paylaşıp onun yanında yer almıştır.']]],
  ['h25', 'e5', 'Yansıtma', 'Mantığa bürüme', 'Yansıtmada kişi kendi duygusunu başkasında görür, mantığa bürümede kabul edilebilir bir bahane bulur.', [
    ['Arkadaşını kıskanan Pelin, “O beni çok kıskanıyor.” der.', 0, 'Kendi duygusunu başkasına yüklemiştir.'],
    ['Takıma seçilemeyen Onur, “Zaten antrenmanlar çok vakit alırdı.” der.', 1, 'Üzüntüsünü mantıklı görünen bir gerekçeyle örtmüştür.'],
    ['Sürekli yalan söyleyen Kaya, herkesi yalancılıkla suçlar.', 0, 'Kendinde kabul etmediği özelliği başkalarında görmüştür.'],
    ['İstediği telefonu alamayan Buse, “Eskisi daha sağlam.” der.', 1, 'Ulaşamadığı şeyi önemsiz göstermiştir.']]],
  ['h26', 'e5', 'Müşavirlik', 'Psikolojik danışma', 'Müşavirlikte öğrenciyle ilgilenen yetişkine, psikolojik danışmada doğrudan öğrenciye yardım edilir.', [
    ['Rehber öğretmen, içine kapanık bir öğrenciye nasıl yaklaşacağını sınıf öğretmenine anlatır.', 0, 'Yardım öğretmene verilir, öğrenciye dolaylı ulaşır.'],
    ['Rehber öğretmen, kaygı yaşayan öğrenciyle gizlilik içinde düzenli görüşmeler yapar.', 1, 'Yardım doğrudan öğrenciyle kurulan ilişki içinde verilir.'],
    ['Rehber öğretmen, sınav döneminde çocuklarına nasıl destek olacaklarını velilere açıklar.', 0, 'Yardım alan, öğrencinin çevresindeki yetişkindir.'],
    ['Öğrenci, arkadaşlık sorununu çözmek için danışmanla birebir çalışır.', 1, 'Öğrenci, kendi sorunu üzerinde uzmanla çalışmaktadır.']]],
  ['h27', 'e7', 'Kültürlenme', 'Kültürleşme', 'Kültürlenmede kişi kendi toplumunun kültürünü öğrenir, kültürleşmede iki kültür birbirini etkiler.', [
    ['Çocuk, bayramda büyüklerin elini öpmeyi ailesinden öğrenir.', 0, 'Kendi toplumunun kültürünü edinmiştir.'],
    ['Göçmenlerle yerliler zamanla birbirinin yemeklerini ve müziğini benimser.', 1, 'İki kültür karşılıklı değişmiştir.'],
    ['Öğrenci, okulda kendi toplumunun değerlerini ve kurallarını öğrenir.', 0, 'Toplum, kendi üyesine kültürünü aktarmıştır.'],
    ['İki komşu halk uzun yıllar yan yana yaşar ve dillerine karşılıklı sözcükler girer.', 1, 'Etkileşim iki yönlüdür.']]],
  ['h28', 'e7', 'Daimicilik', 'Esasicilik', 'Daimicilik değişmeyen doğruları ve klasik eserleri, esasicilik temel bilgi ve becerileri öne çıkarır.', [
    ['Programın merkezinde her çağda geçerli sayılan büyük eserler yer alır.', 0, 'Klasik eserler ve evrensel doğrular daimiciliğe özgüdür.'],
    ['Okulun işinin okuma, yazma ve matematik gibi temelleri sağlam öğretmek olduğu savunulur.', 1, 'Temel bilgilerin disiplinle öğretilmesi esasiciliktir.'],
    ['İnsan doğasının değişmediği, bu yüzden eğitimin de değişmemesi gerektiği söylenir.', 0, 'Değişmezlik vurgusu daimiciliği gösterir.'],
    ['Bagley’in görüşleri okul programına temel alınır.', 1, 'Bagley esasiciliğin temsilcisidir.']]],
  ['h29', 'e11', 'Senkron öğrenme', 'Asenkron öğrenme', 'Senkronda herkes aynı anda bağlıdır, asenkronda herkes istediği zaman çalışır.', [
    ['Öğrenciler saat ikide canlı derse bağlanır ve sorularını anında sorar.', 0, 'Öğretmen ve öğrenciler aynı anda çevrim içidir.'],
    ['Öğrenci, ders videosunu gece kendi hızında izler.', 1, 'Zaman öğrenciye bırakılmıştır.'],
    ['Tartışma sayfasına yazılan soruya arkadaşları ertesi gün yanıt verir.', 1, 'Yazan ve yanıtlayan aynı anda bağlı değildir.'],
    ['Öğretmen, görüntülü görüşmede ekranını paylaşıp soruları birlikte çözer.', 0, 'Etkileşim eş zamanlıdır.']]],
  ['h30', 'e11', 'Sanal gerçeklik', 'Artırılmış gerçeklik', 'Sanal gerçeklik kişiyi tümüyle yapay ortama alır, artırılmış gerçeklik gerçek ortama dijital katman ekler.', [
    ['Öğrenci gözlüğü takar ve kendisini tümüyle okyanusun dibinde bulur.', 0, 'Çevrenin tamamı yapaydır.'],
    ['Tableti kitaba tutunca sayfanın üstünde üç boyutlu bir volkan belirir.', 1, 'Gerçek sayfanın üstüne dijital görüntü eklenmiştir.'],
    ['Telefon kamerasından bakınca sınıfın ortasında bir dinozor görünür.', 1, 'Sınıf gerçek, dinozor dijitaldir.'],
    ['Öğrenci, başlıkla girdiği yapay müzede dolaşır ve sınıfı hiç görmez.', 0, 'Gerçek çevreyle görsel bağ kesilmiştir.']]],
  ['h31', 'e9', 'Genellik ve eşitlik', 'Fırsat ve imkân eşitliği', 'Genellik ve eşitlikte kimseye ayrım ve ayrıcalık yoktur, fırsat ve imkân eşitliğinde ihtiyacı olana destek verilir.', [
    ['Eğitim kurumları dil, cinsiyet, engellilik ve din ayrımı gözetilmeden herkese açıktır.', 0, 'Ayrım yapılmaması 4. maddedeki ilkedir.'],
    ['Başarılı ama maddi imkânı olmayan öğrenciye burs verilir.', 1, 'Yoksun öğrenciye yardım 8. maddede yer alır.'],
    ['Eğitimde hiçbir kişiye, aileye, zümreye veya sınıfa imtiyaz tanınamaz.', 0, 'İmtiyaz yasağı 4. maddedeki ilkedir.'],
    ['Özel eğitime ve korunmaya muhtaç çocukları yetiştirmek için özel tedbirler alınır.', 1, 'Özel tedbir alınması 8. maddede yer alır.']]],
  ['h32', 'e9', 'Örgün eğitim', 'Yaygın eğitim', 'Örgün eğitim yaş grubuna göre okulda verilir, yaygın eğitim örgün eğitimin yanında ya da dışındadır.', [
    ['On yaşındaki Elif, ilkokul dördüncü sınıfa gider.', 0, 'İlkokul örgün eğitimin kademesidir.'],
    ['Emekli Hasan Bey, halk eğitimi merkezinde bilgisayar kursuna gider.', 1, 'Kurs örgün eğitimin dışındadır.'],
    ['Yetişkinler için belediyede okuma yazma kursu açılır.', 1, 'Örgün eğitimden yararlanamamış kişilere yöneliktir.'],
    ['Öğrenci, liseden sonra üniversitede dört yıllık bölüm okur.', 0, 'Yükseköğretim de örgün eğitimin içindedir.']]],
  ['h33', 'e8', 'Zenginleştirme', 'Destekleme', 'Zenginleştirme hızlı ilerleyene derinlik, destekleme zorlanana ek yardım sağlar.', [
    ['Konuyu çabuk kavrayan öğrenciye daha karmaşık bir araştırma görevi verilir.', 0, 'Öğrencinin öğrenmesi derinleştirilmiştir.'],
    ['Kesirlerde zorlanan öğrenciye adım adım ilerleyen ek çalışma hazırlanır.', 1, 'Eksiği olan öğrenciye yardım edilmiştir.'],
    ['Okumada zorlanan öğrenciye görsel destekli kısa metinler verilir.', 1, 'İçerik öğrencinin ihtiyacına göre kolaylaştırılmıştır.'],
    ['Kazanıma erken ulaşan öğrenciden konuyu başka bir alanla ilişkilendirmesi istenir.', 0, 'Beklenenin ötesine geçmesi sağlanmıştır.']]]
];
