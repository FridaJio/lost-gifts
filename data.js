// ЩО МОЖНА ЗНАЙТИ. Кожен предмет: id, місце в мішку, зони (s крамниці, h будинки, w набережна),
// назва, перше враження і можливі сюрпризи: [вид, вага, монети, текст].
// flip: річ перевертається в руках, і мотлох ламається (див. BREAKS).
// Види: T скарб, G корисне, J мотлох, X халепа (roach, mouse, smell). seal: відкривається вдома.
const BAG = 10, FINDS = 22, 
  RARE_BOOKS = .05, RARE_WARDROBE = .05,        // шанс на одну прогулянку: стопка книг із грошима, смарагдова шафа
  NEIGHBOR = .7, RIVAL = .6, RACCOON = .5, RATS = .6, CAT = .8, ELF = .7; // шанс зустріти за прогулянку
const FISH=.55, JUNKBACK=.35, NB_DUMP=.6; // рибалка дає рибу; продавець «дарує» мотлох; сусід виносить свої речі
const ITEMS = [
{id:'fish',size:1,z:'',n:['Риба від рибалки','A fish from the fisher'],l:['Перев’язана червоною стрічкою.','Tied with a red ribbon.'],o:[
 ['G',5,12,'Свіжа! Буся вже знає рецепт.','Fresh! Busya already has a recipe.'],
 ['J',3,1,'Гумова. Натиснули, а вона заспівала про літо.','It is rubber. You pressed it and it sang about summer.'],
 ['T',2,45,'У роті в риби золота каблучка! Рибалка каже: «Вона наполягала».','There is a gold ring in its mouth! The fisher says: “She insisted.”'],
 ['X',2,-2,'Ця риба пам’ятає ще минуле Різдво.','This fish remembers last Christmas.','smell']]},
{id:'sofa',size:6,z:'h',n:['Оксамитовий диван','Velvet sofa'],l:['Розкішний. Стоїть просто під ліхтарем і ніби кличе сісти.','Gorgeous. It sits right under a streetlight, begging you to sit down.'],o:[
 ['X',5,-15,'Сіли, а з нього вибігла вся тарганяча родина. Диван уже зайнятий!','You sit down and a whole cockroach family runs out. This sofa is taken!','roach'],
 ['G',3,30,'Міцний, м’який і нічим не пахне. Для вуличного дивана це диво.','Sturdy, soft and smells of nothing. In Bay Ridge that is a miracle.'],
 ['J',2,1,'Пружина вистрілила й збила шапку. Диван бойовий, але не для дому.','A spring shot out and knocked off your hat. Brave sofa, bad furniture.']]},
{id:'chair',size:4,z:'hs',n:['Дерев’яний стілець','Wooden chair'],l:['Різьблена спинка, чотири ніжки. Начебто чотири.','Carved back, four legs. Probably four.'],o:[
 ['J',4,1,'Ніжок три. Четверту позичили в сусідського паркана.','Three legs. The fourth belonged to a nearby fence.'],
 ['G',4,14,'Крок, скрип, тиша. Тримає! Буде кому сидіти на свята.','A creak, then silence. It holds! One more seat for the holidays.'],
 ['T',2,45,'Знизу клеймо майстра, 1920 рік. Це антикваріат!','A maker’s stamp from 1920 underneath. It is an antique!']]},
{id:'lamp',size:2,z:'hs',n:['Стара лампа','Old lamp'],l:['Абажур трохи набік, як капелюх після гостини.','The shade is tilted, like a hat after a party.'],o:[
 ['T',3,50,'Кольорове скло, ручна робота. Коштує більше, ніж увесь диван навпроти.','Stained glass, made by hand. Worth more than the sofa across the street.'],
 ['G',4,12,'Світить! Абажур виправимо вдома.','It works! We can straighten the shade at home.'],
 ['J',3,1,'Засвітилася, подумала і згасла назавжди.','It lit up, thought about it, and went out forever.']]},
{id:'box',size:2,seal:1,z:'shw',n:['Картонна коробка','Cardboard box'],l:['Заклеєна скотчем у шість шарів. Усередині щось торохтить.','Sealed with six layers of tape. Something rattles inside.'],o:[
 ['T',3,40,'Новенький набір ялинкових прикрас, ще з етикеткою!','A brand-new set of ornaments, tag still on!'],
 ['G',3,15,'Шість цілих тарілок і одна супниця. Є в чому подати борщ!','Six whole plates and a tureen. Ready for borscht!'],
 ['J',3,1,'Ще одна коробка. А в ній ще одна коробка. І все.','Another box. Inside it, another box. That is all.'],
 ['X',2,-10,'Звідти вискочила миша й оселилася за холодильником.','A mouse jumped out and moved in behind the fridge.','mouse']]},
{id:'gift',size:1,seal:1,san:1,z:'',n:['Подарунок від Санти','A present from Santa'],l:['Новенький, загорнутий, ще й світиться. Випав просто з саней!','Brand new, wrapped and glowing. It fell right out of the sleigh!'],o:[
 ['T',4,45,'Кришталевий янгол! Навіть крильця цілі.','A crystal angel! Even the wings are intact.'],
 ['G',4,16,'Теплі шкарпетки, новенькі. Три штуки. Ельфи збилися з рахунку.','Warm new socks. Three of them. The elves lost count.'],
 ['G',2,12,'Кекс за рецептом ельфів. Ним можна забивати цвяхи.','A fruitcake from the elves’ own recipe. You could hammer nails with it.']]},
{id:'chest',size:1,seal:1,z:'hw',n:['Скринька із замочком','Little locked chest'],l:['Важкенька. Ключика не видно.','Quite heavy. No key in sight.'],o:[
 ['T',5,60,'Старовинна брошка й перлове намисто. Оце так вечір!','An antique brooch and a string of pearls. What a night!'],
 ['G',3,18,'Ґудзики. Триста ґудзиків. Тепер вистачить на все життя.','Buttons. Three hundred buttons. Set for life.'],
 ['J',2,1,'Усередині лежить ключ від цієї скриньки.','Inside is the key to this very chest.']]},
{id:'vase',flip:1,size:1,z:'sh',n:['Порцелянова ваза','Porcelain vase'],l:['Синій візерунок, тоненькі стінки, гордий вигляд.','Blue pattern, thin walls, a proud look.'],o:[
 ['T',3,48,'Ціла, стара й дуже гарна. Хай музей заздрить!','Whole, old and very beautiful. The museum may be jealous.'],
 ['J',4,1,'Трималася на чесному слові. Слово щойно закінчилося.','It was held together by a promise. The promise just ran out.'],
 ['G',3,12,'Маленька щербинка знизу. Квіти не помітять.','A tiny chip at the bottom. The flowers will not notice.']]},
{id:'teapot',size:1,z:'sh',n:['Чайник','Teapot'],l:['Червоний, пузатий, з характером.','Red, round and full of character.'],o:[
 ['G',6,12,'Свистить на дві ноти. Майже оркестр.','It whistles two notes at once. Nearly an orchestra.'],
 ['J',3,1,'Взяли за ручку. Ручка у вас, а чайник уже ні.','You took it by the handle. You have the handle. The teapot is elsewhere.'],
 ['T',1,35,'Під фарбою мідь ручної роботи!','Handmade copper under the paint!']]},
{id:'book',size:1,z:'hsw',n:['Стара книжка','Old book'],l:['Обкладинка потерта, сторінки пожовклі.','Worn cover, yellow pages.'],o:[
 ['T',3,50,'Між сторінками лежать п’ятдесят доларів. Дуже цікава книжка!','A fifty-dollar bill between the pages. What a gripping book!'],
 ['G',4,10,'Кулінарна книга з чиїмись нотатками: «Менше солі, Джо!»','A cookbook with handwritten notes: “Less salt, Joe!”'],
 ['J',3,1,'Інструкція до телевізора, якого вже немає.','The manual for a TV that no longer exists.']]},
{id:'suitcase',size:3,z:'hw',n:['Шкіряна валіза','Leather suitcase'],l:['Наклейки з Парижа, Рима й Нью-Джерсі.','Stickers from Paris, Rome and New Jersey.'],o:[
 ['T',3,48,'Усередині елегантне пальто й капелюх. Точно ваш розмір!','An elegant coat and hat inside. Exactly your size!'],
 ['G',3,16,'Порожня й міцна. Нарешті є куди скласти пакети з пакетами.','Empty and sturdy. At last, a place for the bag of bags.'],
 ['X',3,-10,'Хтось забув там рибний бутерброд. Улітку.','Somebody left a fish sandwich in there. In summer.','smell']]},
{id:'radio',size:2,z:'hs',n:['Лампове радіо','Vintage radio'],l:['Дерев’яний корпус і велика кругла ручка.','A wooden case and one big round knob.'],o:[
 ['T',4,45,'Працює! І грає «Щедрика». Аж мороз по шкірі.','It works! And it is playing “Carol of the Bells”. Goosebumps.'],
 ['G',2,14,'Ловить одну станцію: прогноз погоди в Клівленді.','It gets one station: the weather in Cleveland.'],
 ['X',3,-8,'Замість ламп усередині жили таргани. Концерт скасовано.','Cockroaches were living inside instead of tubes. Concert cancelled.','roach']]},
{id:'bear',size:1,z:'shw',n:['Плюшевий ведмедик','Teddy bear'],l:['Сидить у снігу і дивиться просто в душу.','Sitting in the snow, looking straight into your soul.'],o:[
 ['G',6,15,'Чистий, м’який, зовсім новий. Хтось дуже зрадіє.','Clean, soft, almost new. Someone will be very happy.'],
 ['T',2,40,'Колекційний, з ґудзиком у вусі! Такі шукають роками.','A collector’s bear with a button in its ear! People hunt for these for years.'],
 ['J',2,1,'Натискаєш на живіт, і він сміється басом. Лишимо його тут.','Press the tummy and it laughs in a deep voice. Let us leave him here.']]},
{id:'tv',size:3,z:'h',n:['Телевізор','Television'],l:['Записка на екрані: «Працює!!!» Три знаки оклику.','A note on the screen: “WORKS!!!” Three exclamation marks.'],o:[
 ['J',6,1,'Не працює!!! Зате розвалюється бездоганно.','Does not work!!! It falls apart beautifully, though.'],
 ['G',3,18,'Справді працює. Показує тільки футбол, але чудово.','It really works. It only shows football, but beautifully.'],
 ['X',2,-8,'Усередині тепло, тож миша облаштувала собі квартиру.','It is warm inside, so a mouse has made it an apartment.','mouse']]},
{id:'clock',size:2,z:'hw',n:['Настільний годинник','Mantel clock'],l:['Показує пів на третю. І вчора показував.','It says half past two. It said so yesterday too.'],o:[
 ['T',4,48,'Завели, і він забамкав. Дзвін, як у маленькій церкві.','You wind it up and it chimes like a tiny church.'],
 ['G',3,12,'Двічі на добу показує точний час. Уже щось.','It is exactly right twice a day. That is something.'],
 ['J',3,1,'Зозуля всередині є, але вона на пенсії.','There is a cuckoo inside, but it has retired.']]},
{id:'painting',flip:1,size:2,z:'hs',n:['Картина в рамі','Framed painting'],l:['Чи то море, чи то борщ. Рама гарна.','Either the sea or a bowl of soup. Nice frame.'],o:[
 ['T',3,55,'Підпис художника справжній! Це все-таки море.','The signature is real! It was the sea after all.'],
 ['G',4,14,'Рама чудова. Закриє будь-яку дірку в шпалерах.','The frame is great, and there is a hole in the wallpaper to cover.'],
 ['J',3,1,'Придивилися: із хвиль на вас теж хтось дивиться. Дякуємо, не треба.','Look closely: somebody in the waves is looking back. No, thank you.']]},
{id:'ball',size:1,z:'swh',n:['Ялинкова куля','Christmas ornament'],l:['Блищить у снігу, як маленький місяць.','Shining in the snow like a little moon.'],o:[
 ['G',5,14,'Ціла! І на ялинці якраз є вільна гілочка.','Not a scratch! And there is a free branch on the tree.'],
 ['T',3,38,'Дуте скло, розписане вручну. Справжня рідкість.','Blown glass, painted by hand. A true rarity.'],
 ['J',2,1,'Це була не куля. Це була цибуля.','That was not an ornament. That was an onion.']]},
{id:'nut',size:1,z:'sw',n:['Лускунчик','Nutcracker'],l:['Стоїть струнко й охороняє пожежний гідрант.','Standing tall, guarding a fire hydrant.'],o:[
 ['G',5,16,'Щелепа працює. Горіхи, бережіться!','The jaw works. Nuts, beware!'],
 ['T',3,42,'Різьблений вручну, з позолотою. Справжній генерал.','Hand-carved and gilded. A true general.'],
 ['J',2,1,'Горіхів не їсть. Каже, що на дієті.','He will not eat nuts. He says he is on a diet.']]},
{id:'micro',size:3,z:'h',n:['Мікрохвильовка','Microwave'],l:['Дверцята зачинені. Блимає 12:00.','The door is shut. It is blinking 12:00.'],o:[
 ['X',5,-8,'Відчинили. Зачинили. Там була чиясь вечеря ще з Великодня.','Opened it. Closed it. Someone’s dinner from Easter was in there.','smell'],
 ['G',3,15,'Чиста й гріє! Тільки «дзень» каже з бруклінським акцентом.','Clean and it heats! It just says “ding” with a Brooklyn accent.'],
 ['J',3,1,'Крутить тарілку, але принципово не гріє.','It spins the plate but refuses to heat, on principle.']]},
{id:'bike',size:5,z:'hw',n:['Велосипед','Bicycle'],l:['Кошик спереду, дзвіночок на кермі.','A basket in front, a bell on the handlebars.'],o:[
 ['T',3,50,'На ходу! Підкачаємо колеса, і гайда на Shore Road!','It rides! A little air and off to Shore Road.'],
 ['G',3,20,'Дзвіночок чудовий. Решту полагодимо навесні.','The bell is perfect. We will fix the rest in spring.'],
 ['J',4,1,'Колеса різного розміру. Їздить тільки по колу.','The wheels are different sizes. It only goes in circles.']]},
{id:'pan',size:1,z:'sh',n:['Каструля','Cooking pot'],l:['Велика, з кришкою. Борщу вистачить на всю вулицю.','Big, with a lid. Enough soup for the whole street.'],o:[
 ['G',6,14,'Товсте дно, рідна кришка. Мрія!','Thick bottom, original lid. A dream!'],
 ['J',3,1,'Кришка від іншої каструлі, ручка від третьої.','The lid is from another pot, the handle from a third.'],
 ['X',2,-6,'З-під кришки виглянув тарган і попросив зачинити: дме.','A cockroach peeked out and asked you to close the lid. Drafty.','roach']]},
{id:'umbrella',size:1,z:'sw',n:['Парасолька','Umbrella'],l:['Червона в білу смужку. На набережній вітряно.','Red with white stripes. It is windy by the water.'],o:[
 ['G',5,10,'Відкрилася з першого разу! Навіть не вкусила.','It opened on the first try! It did not even bite.'],
 ['J',5,1,'Вивернулася догори дриґом. Тепер це антена.','It flipped inside out. Now it is an antenna.']]},
{id:'globe',size:1,z:'ws',n:['Снігова куля','Snow globe'],l:['Усередині маленький міст, зовсім як справжній.','There is a tiny bridge inside, just like the real one.'],o:[
 ['T',5,46,'Потрусили, і в кулі пішов сніг. А потім і на вулиці!','You shake it and it snows inside. Then it snows outside too!'],
 ['G',3,16,'Трохи протікає, зате міст Верразано на місці.','A bit leaky, but the Verrazzano Bridge is still standing.'],
 ['J',2,1,'Сніг усередині вже розтанув. Клімат.','The snow inside has melted. Climate.']]},
{id:'accordion',size:3,z:'hw',n:['Акордеон','Accordion'],l:['Перламутрові кнопки. Зітхає, коли на нього дивишся.','Mother-of-pearl buttons. It sighs when you look at it.'],o:[
 ['T',4,52,'Заграв так, що у вікнах увімкнули світло. І не лаялися!','It played so well that lights came on in the windows. Nobody even yelled!'],
 ['J',4,1,'Грає лише одну ноту, та й ту ображено.','It has only one note, and the note is rude.'],
 ['G',3,18,'Дві кнопки западають, але «Щедрик» виходить.','Two buttons stick, but “Carol of the Bells” still works.']]},
{id:'sled',size:3,z:'wh',n:['Дерев’яні санчата','Wooden sled'],l:['Полозки блищать, мотузка нова.','Shiny runners, a new rope.'],o:[
 ['G',5,18,'Міцні. Возитимемо на них наступні знахідки.','Solid. We can haul the next finds on them.'],
 ['T',3,42,'Знизу напис: «Північний полюс, склад №1». Невже?','Stamped underneath: “North Pole, Warehouse 1”. Could it be?'],
 ['J',2,1,'Один полозок утік, другий сумує.','One runner has run away without the other.']]},
{id:'mirror',flip:1,size:2,z:'h',n:['Дзеркало','Mirror'],l:['Позолочена рама. У ньому відбивається весь ліхтар.','A gilded frame, with a whole streetlight reflected in it.'],o:[
 ['T',3,46,'Старе венеційське скло. І ви в ньому чудово виглядаєте.','Old Venetian glass. And you look wonderful in it.'],
 ['G',4,15,'Трохи стрункішає. Беремо негайно!','Slightly more flattering than the truth. Take it at once?'],
 ['J',3,1,'Тріснуло саме там, де має бути ваш ніс.','Cracked exactly where your nose should be.']]},
{id:'pizza',size:1,z:'sw',n:['Коробка з-під піци','Pizza box'],l:['Ще тепла. Це або дуже добре, або дуже погано.','Still warm. That is either very good or very bad.'],o:[
 ['X',5,-6,'Знаменита бруклінська мишка вже вечеряє. Смачного!','The famous Brooklyn mouse is already having dinner. Bon appétit!','mouse'],
 ['J',4,1,'Лишилися самі скоринки. Класика.','Only the crusts are left. A classic.'],
 ['T',2,35,'Усередині лотерейний квиток. І він виграшний!','A lottery ticket inside. And it is a winner!']]},
{id:'bag',size:2,z:'sh',n:['Чорний пакет','Black bag'],l:['Зав’язаний на три вузли. Загадковий.','Black, tied up, mysterious.'],o:[
 ['X',4,-8,'Зрозуміло, чому його зав’язали. Зав’язуємо назад!','Now we know why it was tied. Tie it back up!','smell'],
 ['J',4,1,'Пакет із пакетами. У кожного вдома такий уже є.','A bag of bags. Every home already has one.'],
 ['T',2,44,'Пухова ковдра, нова, у чохлі! Ніколи не вгадаєш.','A new down comforter, still in its cover! You never know.']]},
{id:'sewing',size:3,z:'h',n:['Швейна машинка','Sewing machine'],l:['Чорна із золотими квітами, як у найкращої кравчині.','Black with golden flowers, fit for the best seamstress.'],o:[
 ['T',5,54,'Строчить рівненько, хоч їй сто років!','A hundred years old and it still sews a perfect line!'],
 ['G',3,18,'Голки немає, зате краса яка. Стоятиме біля вікна.','No needle, but what a beauty. It will stand by the window.'],
 ['J',2,1,'Шиє, але тільки зиґзаґом і куди хоче.','It sews, but only zigzag and wherever it likes.']]},
{id:'plant',size:2,z:'hs',n:['Фікус у горщику','Potted ficus'],l:['Стоїть на морозі й робить вигляд, що все гаразд.','Out in the cold, pretending everything is fine.'],o:[
 ['G',5,14,'Живий! Удома відігріється й подякує.','Alive! It will warm up at home and thank you.'],
 ['J',5,1,'Пластиковий. Зате ніколи не зів’яне.','Plastic. At least it will never wilt.']]},
{id:'skis',flip:1,size:3,z:'hsw',n:['Старі лижі','Old skis'],l:['Червоні, довгі, з палицями. Сніг якраз є!','Red and long, with poles. And there is snow!'],o:[
 ['J',5,1,'Взяли в руки. Хрусь! Тепер це чотири дуже короткі лижі.','You pick them up. Crack! Now they are four very short skis.'],
 ['G',4,18,'І спереду, і ззаду як нові. Shore Road, стережися!','As good as new on both sides. Look out, Shore Road!'],
 ['T',1,42,'Ззаду підпис олімпійського чемпіона!','An Olympic champion’s autograph on the back!']]},
{id:'football',flip:1,size:1,z:'hsw',n:['М’яч для американського футболу','American football'],l:['Шкіряний, з білою шнурівкою. Просто проситься в руки.','Leather, with white laces. It is begging to be thrown.'],o:[
 ['J',5,1,'Псссс… Образився, здувся і грати відмовляється.','Psssss… It took offense, went flat and refuses to play.'],
 ['G',4,12,'Цілий і накачаний. Пас через усю вулицю!','Whole and pumped up. A pass across the whole street!'],
 ['T',2,45,'Ззаду автографи всієї команди!','The whole team signed the back!']]},
{id:'dishes',flip:1,size:2,z:'hs',n:['Стос тарілок','Stack of plates'],l:['Білі з синьою смужкою. Хтось просто виставив за двері.','White with a blue stripe. Someone just left them outside.'],o:[
 ['J',4,1,'Дзень! Було шість тарілок, стало сто шістдесят.','Crash! There were six plates. Now there are a hundred and sixty.'],
 ['G',5,15,'Жодної щербинки! Вистачить на всіх гостей.','Not a single chip! Enough for all the guests.'],
 ['T',2,46,'На звороті клеймо: стара порцелянова мануфактура!','A stamp on the back: an old porcelain factory!']]},
{id:'cups',size:1,z:'hs',n:['Набір чашечок','Set of teacups'],l:['Чотири чашечки на таці, з золотим обідком.','Four little cups on a tray, with golden rims.'],o:[
 ['G',5,18,'Усі цілі! Удома буде святковий чай.','All in one piece! Holiday tea at home.'],
 ['T',3,44,'Порцеляна така тонка, що світиться наскрізь.','The china is so thin that light shines through.'],
 ['J',2,1,'Чашок чотири, а ручка одна на всіх.','Four cups, and one handle for all of them.']]},
{id:'rack',size:4,z:'hs',n:['Вішалка для капелюхів','Hat stand'],l:['Коричнева, висока, стоїть собі, як швейцар.','Brown and tall, standing there like a doorman.'],o:[
 ['G',5,20,'Міцна! Капелюхи вже можна знімати.','Solid! Hats off, everyone.'],
 ['T',2,46,'Різьблений горіх, робота старого майстра.','Carved walnut, the work of an old master.'],
 ['J',3,1,'Повісили шапку, і вішалка вклонилася до землі.','You hang up a hat and it bows all the way to the ground.']]},
{id:'xtree',size:4,z:'hsw',n:['Стара новорічна ялинка','Old Christmas tree'],l:['Трохи лиса, трохи крива, але з іграшками.','A bit bald, a bit crooked, but still decorated.'],o:[
 ['G',4,16,'Розправили гілки, і знову красуня.','Fluff up the branches and she is a beauty again.'],
 ['J',4,1,'Струсили сніг, а разом з ним і всі голки.','You shake off the snow, and all the needles with it.'],
 ['T',2,38,'На гілках старовинні скляні іграшки!','Antique glass ornaments on the branches!'],
 ['X',2,-6,'У гілках зимувала миша. Вона образилася.','A mouse was wintering in the branches. It is offended.','mouse']]},
{id:'moroz',size:1,z:'shw',n:['Іграшковий Дід Мороз','Toy Grandfather Frost'],l:['Синя шуба, біла борода, суворий, але добрий погляд.','Blue coat, white beard, a stern but kind look.'],o:[
 ['G',5,16,'Стане під ялинку, на своє законне місце.','He goes under the tree, where he belongs.'],
 ['T',3,42,'Старенький, ватний, як з бабусиної скрині. Рідкість!','An old cotton one, like from a grandmother’s chest. Rare!'],
 ['J',2,1,'Натиснули кнопку, і він заспівав. Кнопки «стоп» немає.','You press the button and he sings. There is no stop button.']]},
{id:'record',size:1,z:'sh',n:['Платівка','Vinyl record'],l:['Різдвяні пісні, конверт трохи потертий.','Christmas songs, the sleeve a little worn.'],o:[
 ['T',3,44,'Перше видання! Колекціонери вже плачуть.','A first pressing! Collectors are already in tears.'],
 ['G',4,12,'Грає з приємним тріском, як камін.','It plays with a cozy crackle, like a fireplace.'],
 ['J',3,1,'Хтось їв на ній піцу. І різав.','Someone ate pizza off it. And sliced it.']]},
{id:'iron',size:1,z:'hs',n:['Чавунна праска','Cast-iron iron'],l:['Важезна. Пам’ятає ще накрохмалені комірці.','Terribly heavy. It remembers starched collars.'],o:[
 ['T',3,40,'Антикваріат, ще на вугіллі. І двері чудово підпирає.','An antique, heated with coal. Also a great doorstop.'],
 ['G',4,10,'Горіхи коле бездоганно.','It cracks nuts flawlessly.'],
 ['J',3,1,'Іржа тримається на чесному слові, а праска на іржі.','The rust is holding on by a promise, and the iron by the rust.']]},
{id:'boot',size:1,z:'shw',n:['Гарний чобіт','A fine boot'],l:['Нова шкіра, блискуча пряжка. Один.','New leather, shiny buckle. Just one.'],o:[
 ['J',5,1,'Другого немає. Десь ходить дуже незадоволений сусід.','There is no second one. Somewhere there is a very unhappy neighbor.'],
 ['G',4,14,'А другий був усередині першого!','The other one was inside the first!'],
 ['X',2,-6,'Усередині хтось жив. І досить давно не провітрював.','Somebody was living in it. And had not aired it out in a while.','smell']]},
{id:'books',size:2,z:'hsw',n:['Стопка старих книг','Stack of old books'],l:['Перев’язана мотузкою. Поклали акуратно, наче для когось.','Tied with string and placed neatly, as if for someone.'],o:[
 ['G',5,12,'Детективи! На всю зиму вистачить.','Mystery novels! Enough for the whole winter.'],
 ['J',4,1,'П’ять томів телефонного довідника за 1987 рік.','Five volumes of the 1987 phone book.'],
 ['T',1,36,'Перше видання з автографом!','A signed first edition!']]},
{id:'carrots',size:1,z:'hsw',n:['Ящик моркви','Crate of carrots'],l:['На табличці написано FREE. Морква виглядає щасливою.','The sign says FREE. The carrots look happy.'],o:[
 ['G',6,12,'Свіжа, хрумка! Буде салат, пиріг, та й Бусі перепаде.','Fresh and crunchy! Salad, cake, and a little for Busya.'],
 ['T',1,34,'Під морквою конверт: «Дякую, що не дали їй пропасти!» І двадцять доларів.','An envelope under the carrots: “Thanks for saving them!” And a twenty.'],
 ['J',3,1,'Одна морква справжня. Решта пластикові, для вітрини.','One carrot is real. The rest are plastic, for the shop window.']]},
{id:'apples',size:1,z:'hsw',n:['Ящик яблук','Crate of apples'],l:['Табличка FREE. Пахне на пів вулиці.','A FREE sign. You can smell them from half a block away.'],o:[
 ['G',6,12,'Солодкі! Шарлотка сьогодні точно буде.','Sweet! There will definitely be apple cake tonight.'],
 ['X',2,-6,'В одному яблуці жив черв’як, а в ящику жила миша. Комуналка.','A worm lived in one apple and a mouse in the crate. Shared housing.','mouse'],
 ['J',2,1,'Хтось надкусив кожне. По одному разу. Дегустатор!','Somebody took one bite out of each. Quality control.']]},
{id:'toaster',size:1,z:'hs',n:['Тостер','Toaster'],l:['У ньому досі стирчать два тости. Сервіс!','Two slices are still sticking out. What service!'],o:[
 ['G',4,14,'Працює! Тости, щоправда, вистрілюють до другого поверху.','It works! The toast does fly up to the second floor, though.'],
 ['J',4,1,'Натиснули кнопку, і він розібрався сам. Без інструкції.','You press the button and it disassembles itself. No manual needed.'],
 ['X',3,-6,'Замість тостів вистрибнула миша. Підсмажена, але задоволена.','Instead of toast, a mouse popped out. Warm and quite pleased.','mouse']]},
{id:'vacuum',size:3,z:'h',n:['Пилосос','Vacuum cleaner'],l:['Червоний, круглий, з довгим носом. Майже слоник.','Red and round with a long nose. Practically an elephant.'],o:[
 ['G',4,18,'Тягне так, що ледь не з’їв Бусин шарфик.','It pulls so hard it nearly ate Busya’s scarf.'],
 ['X',3,-8,'Увімкнули, а він дме навпаки. Усе, що він з’їв за десять років, тепер на вулиці.','It was set to reverse. Ten years of dust are now on the street.','smell'],
 ['J',3,1,'Гуде, як літак, а тягне, як соломинка.','Roars like a plane, pulls like a straw.']]},
{id:'phone',size:1,z:'hs',n:['Телефон із диском','Rotary phone'],l:['Чорний, важкий, ще з диском. Раптом задзвонить?','Black, heavy, with a dial. What if it rings?'],o:[
 ['T',3,40,'Задзвонив! Це з антикварної крамниці: благають продати.','It rang! It was the antique shop, begging you to sell it.'],
 ['G',4,14,'Гудок є. Хто на тому кінці, краще не питати.','There is a dial tone. Better not ask who is on the other end.'],
 ['J',3,1,'«Ваш дзвінок дуже важливий для нас». І так уже годину.','“Your call is very important to us.” For an hour now.']]},
{id:'printer',size:3,z:'hs',n:['Принтер','Printer'],l:['Записка: «Майже новий». Слово «майже» підкреслено.','A note: “Almost new.” The word “almost” is underlined.'],o:[
 ['J',6,1,'Надрукував «НІ» на весь аркуш і вимкнувся.','It printed a giant “NO” and switched itself off.'],
 ['G',2,18,'Друкує! Тільки рожевим. Дуже святково.','It prints! Only in pink. Very festive.'],
 ['X',2,-6,'Застряг папір. Дістали папір. За папером вийшли таргани.','Paper jam. You pulled out the paper. The cockroaches followed.','roach']]},
{id:'fan',size:2,z:'hs',n:['Вентилятор','Fan'],l:['Саме те, що треба в грудні.','Exactly what you need in December.'],o:[
 ['G',4,12,'Дме чудово. До липня якраз дочекаємось.','Blows beautifully. We will just wait until July.'],
 ['J',4,1,'Увімкнули, і він полетів. Лопаті в один бік, мотор в інший.','You switched it on and it took off. Not far, without its blades.'],
 ['T',1,36,'Мідний, 1930 року! Такі тепер лише в кіно.','Brass, from 1930! You only see these in movies.']]}
];
// Що ламається в руках, коли це мотлох
const BREAKS=['sofa','chair','lamp','vase','tv','clock','dishes','cups','skis','rack','sled','mirror','bike','umbrella','xtree','teapot','toaster','fan','iron','accordion','micro'];
// Дуже рідкісні. Стопка книг виглядає точно як звичайна.
const GOLD={id:'gold',size:0,z:'hsw',n:['Стопка книг із грошима','The Golden Book Stack'],l:['Перев’язана мотузкою. Поклали акуратно, наче для когось.','Tied with string and placed neatly, as if for someone.'],o:[
 ['T',1,300,'Розгорнули першу, другу, третю… А в четвертій гроші! Банкноти між сторінками, золоті монети під обкладинкою. Оце так Різдво! Сховаємо в кишеню, місця в мішку це не займе.','We opened the first book, the second, the third… And the fourth is full of money! Banknotes between the pages, gold coins under the cover. What a Christmas! Into the pocket it goes, no sack space needed.']]};
const WARD={id:'wardrobe',size:0,z:'hw',n:['Смарагдова шафа','The Emerald Wardrobe'],l:['Зелена, розписана золотими квітами. І хтось просто виставив її на сніг!','Green, painted with golden flowers. And somebody just put it out in the snow!'],o:[
 ['T',1,250,'Розпис справжній, ручний, дверцята не риплять, усередині пахне яблуками, а в шухляді повно грошей! У мішок не влізе, тож її привезуть просто додому.','Truly hand-painted, the doors do not creak, it smells of apples inside, and the drawer is full of money! It will not fit in the sack, so it will be delivered to your home.']]};

// Новий «дощ» речей: шанс, що серед них є скарб, який завершує гру. Щоразу він росте.
const DROP=.12, DROP_UP=.15, GIFT_UP=.04;
const TXT={
fishT:['Рибалка пригощає!','A treat from the fisher!'],fishB:['«Беріть рибку, у мене ще відро! Бабуся з візком за таку рибку душу віддасть!».','“Take a fish, I have a whole bucket! Granny with the cart would give anything for one.”'],fishF:['«Дав би вам рибку, та мішок у вас повний. Заходьте ще!»','“I would give you a fish, but your sack is full. Come again!”'],
jbT:['Подарунок від продавця','A gift from the seller'],jbB:['«Стривайте! Ось вам іще, безкоштовно. Ні-ні, назад не приймаю!»','“Wait! Take this too, for free. No, no, no returns!”'],
nbD:['Сусід виніс щось із дому й пішов.','The neighbor carried something out and left.'],nbB:['«Стійте! Я передумав! Це не сміття, це спогади!»','“Stop! I changed my mind! This is not trash, these are memories!”'],nbB2:['«Це моє! Я його тут… зберігаю! На свіжому повітрі!»','“That is mine! I am… storing it here! In the fresh air!”'],
shipT:['Дивіться, на затоці нічний корабель!','Look, a night ship on the bay!'],fwT:['Салют над затокою!','Fireworks over the bay!'],trk0:['Сміттєвоз поїхав далі. Сьогодні нічого не взяв.','The garbage truck rolled on. It took nothing this time.'],

wal:['Гаманець','Wallet'],inS:['Речі в мішку варті ще','Things in the sack are worth another'],inQ:['Закриті коробки ще не пораховані','Closed boxes are not counted yet'],all:['Усього за всі прогулянки','Total from all walks'],
goalT:['Зберіть справжні подарунки','Collect real presents'],goalB:['Санта загубив подарунки, а сусіди винесли старі речі. Беріть те, що стане справжнім подарунком, а мотлох лишайте. Знайдете смарагдову шафу або книжку з грошима, і час святкувати!','Santa lost his presents, and the neighbors put out old things. Take what would make a real present and leave the junk. Find the emerald wardrobe or a book full of money, and it is time to celebrate!'],goalOk:['Ходімо шукати!','Let’s go find it!'],
mkP:['Гараж-сейл на пірсі','Garage sale on the pier'],mkT:['Гараж-сейл','Garage sale'],mkL:['Продати знахідки','Sell your finds'],mk1:['«Купую все! Навіть те, що не працює. Особливо те, що не працює».','“I buy everything! Even what does not work. Especially what does not work.”'],mk0:['«Мішок порожній? Нічого, я тут до ранку. Приносьте що завгодно!»','“Empty sack? No worries, I am here till morning. Bring me anything!”'],
offer:['За весь мішок даю','For the whole sack I give'],sellAll:['Продати все','Sell it all'],hag:['Поторгуватися','Haggle'],one:['Продати щось одне','Sell just one thing'],which:['Що продаємо?','What are we selling?'],
hagY:['«Ох, умієте ви вмовляти! Гаразд, даю більше, тільки нікому не кажіть».','“Oh, you drive a hard bargain! Fine, I will pay more, just do not tell anyone.”'],hagN:['«Ого! За такі гроші я сам себе продам. Тепер даю менше».','“Whoa! For that money I would sell myself. Now I am offering less.”'],
sold:['Продано!','Sold!'],soldB:['«Оце я розумію, товар! Завтра сам не згадаю, навіщо купив».|«Беру! Поставлю в гаражі поруч із такою самою».|«Чудова річ! А що це?»|«Загорніть. Хоча ні, хай бачать усі».','“Now that is merchandise! By tomorrow I will forget why I bought it.”|“Deal! It goes in my garage, next to the other one.”|“Wonderful thing! What is it?”|“Wrap it up. Actually, no, let everyone see it.”'],
drop:['Санта знову загубив подарунки, а сусіди винесли ще старих речей!','Santa dropped more presents, and the neighbors carried out more old things!'],dropR:['Сусіди винесли ще старих речей. І серед них щось незвичайне…','The neighbors carried out more old things. And one of them is something special…'],
give:['Подарувати знахідку','Give a find'],giveT:['Що подаруємо?','What shall we give?'],thx:['Подарунок вручено!','Gift delivered!'],luck:['Добрі справи притягують скарби.','Good deeds attract treasure.'],
gtsG:['«Це мені?! Поставлю в аптеці на видному місці. Подвійна доза вітамінів!»','“For me?! It goes on display in the pharmacy. Double vitamins for you!”'],gtsJ:['«Дякую! Такого навіть я не вилікую. Але спробую».','“Thank you! Even I cannot cure this one. But I will try.”'],
gdoG:['Рекс махає хвостом так, що збиває сніг із паркана. Сусід розчулився.','Rex wags so hard the snow falls off the fence. The neighbor is touched.'],gdoJ:['«О, Рекс якраз таке гризе!» За хвилину знахідки не стало.','“Oh, Rex loves to chew these!” A minute later the find was gone.'],
gpoG:['«Тридцять років ношу подарунки іншим, а цей мій!»','“Thirty years I have carried gifts for others, and this one is mine!”'],gpoJ:['«Гм. Відправлю це начальству, без зворотної адреси».','“Hm. I will mail this to my boss, no return address.”'],
gfiG:['«Краще за будь-яку рибу! І не втече».','“Better than any fish! And it will not swim away.”'],gfiJ:['«Піде на наживку. На таке клює лише дуже дивна риба».','“Good for bait. Only a very strange fish would bite on this.”'],
poT:['Листоноша','The mail carrier'],po1:['«Листів до Санти три мішки, і всі просять цукерок. Тримайте одну!» +4 монети','“Three bags of letters to Santa, and they all want candy. Have one!” +4 coins'],po2:['«Собак не боюся. Боюся святкових каталогів».','“Dogs do not scare me. Holiday catalogs do.”'],
fiT:['Рибалка','The fisher'],fi1:['«Сьогодні впіймав два чоботи. Ще один, і буде комплект!» +4 монети','“Caught two boots today. One more and I have a set!” +4 coins'],fi2:['«Тихіше. Риба теж святкує».','“Quiet. The fish are celebrating too.”'],
baT:['Бабуся з візком','Granny with the cart'],baL:['Обмін: три коробки','Swap: three boxes'],ba1:['«Міняймося! Ви мені річ, а я вам коробку. Що всередині, сама вже не пам’ятаю».','“Let’s swap! You give me a thing, I give you a box. I no longer remember what is inside.”'],ba0:['«Приходьте з чимось у мішку, тоді й поміняємось!»','“Come back with something in your sack, then we will swap!”'],baY:['Мінятися','Swap'],baW:['Що віддаємо?','What do we give away?'],box:['Яку коробку відкриваємо?','Which box shall we open?'],boxN:['Коробка','Box'],
baG:['«Ой! Це я поспішила… Але слово є слово».','“Oh! I was too hasty… But a deal is a deal.”'],baB:['«Хі-хі! Щасливого Різдва!» І візок покотився далі.','“Hee-hee! Merry Christmas!” And the cart rolled on.'],yours:['Ваша!','Yours!'],
coT:['Какао','Cocoa'],coL:['Гаряче какао','Hot cocoa'],co1:['Гаряче, із зефіркою. Ноги самі просяться гуляти: якийсь час ви йдете швидше!','Hot, with a marshmallow. Your feet want to dance: for a while you walk faster!'],
trT:['Велика ялинка','The big tree'],trL:['Загадати бажання','Make a wish'],tr1:['Ялинка моргнула вогниками. Значить, почула. І кинула вам горішок. +5 монет','The tree blinked its lights, so it heard you. It also dropped you a walnut. +5 coins'],tr2:['Бажання вже в черзі. Ялинка просить не квапити.','Your wish is in the queue. The tree asks for patience.'],
snT:['Сніговик','The snowman'],snL:['Ліпити сніговика','Build a snowman'],sn1:['Перша куля готова! Буся вже намагалася її вкрасти.','The first ball is ready! Busya already tried to steal it.'],sn2:['Друга куля! Він схуднув, але тримається.','The second ball! A bit slim, but standing.'],sn3:['Готово! Сніговик явно задоволений. Під снігом знайшлися монети. +15','Done! The snowman looks pleased. There were coins under the snow. +15'],sn4:['Сніговик стоїть на варті й нікому не каже, що бачив.','The snowman stands guard and tells no one what he has seen.'],
toMk:['На гараж-сейл','To the garage sale'],fullB:['Знахідка почекає на вас. Мішок можна спорожнити на гараж-сейлі, подарувати щось сусідам або викласти щось просто тут.','The find will wait for you. You can empty the sack at the garage sale, give something to a neighbor, or put something down right here.'],putD:['Щось викласти','Put something down'],backW:['Повернутися, де були','Back to where we were'],stay:['Ще походжу тут','Stay here a while'],
finT:['Кишені тріщать!','Pockets are bursting!'],finB:['Гроші сипляться звідусіль: із кишень, із шапки, навіть із Бусі! Пошуки завершено, а все, що в мішку, тепер ваші подарунки. Ходімо святкувати!','Money is pouring from everywhere: the pockets, the hat, even Busya! The search is over, and everything in the sack is now your presents. Let’s go home and celebrate!'],finH:['Скарб знайдено!','The treasure is found!'],finHB:['Сусіди вже тут, чайник гріється, гроші ніде складати. Щасливого Різдва!','The neighbors are here, the kettle is on, and there is nowhere left to put the money. Merry Christmas!'],
sum6:['Гараж-сейл','Garage sale'],goalS:['Скарб ще чекає на вас','The treasure is still out there'],won:['Скарбів знайдено','Treasures found'],
title:['У пошуках загублених подарунків','In Search of the Lost Presents'],place:['Бей-Ридж, Бруклін','Bay Ridge, Brooklyn'],
start:['Почати прогулянку','Start the walk'],cont:['Продовжити прогулянку','Continue the walk'],coll:['Наша колекція','Our collection'],how:['Як грати','How to play'],
load:['Засвічуємо ліхтарі…','Lighting the lamps…'],best:['Рекорд','Best score'],noBest:['Поспішати нікуди. Час не обмежений.','No rush. There is no time limit.'],
map:['Карта','Map'],mapT:['Жовті крапки: старі речі. Зелені квадратики: подарунки Санти. Синя рибка: рибалка. Червона крапка: це ви.','Yellow dots: old things. Green squares: Santa’s presents. Blue fish: the fisher. Red dot: you.'],goTo:['Куди підемо?','Where to?'],
finish:['Завершити гру','End the game'],finishT:['Підемо додому, розберемо мішок і порахуємо монети. Ця прогулянка закінчиться, а рекорд і колекція збережуться.','We will go home, unpack the sack and count the coins. This walk will end, but your best score and collection are kept.'],finishY:['Так, завершити','Yes, end it'],
restart:['Почати заново','Start over'],restartT:['Почнемо нову прогулянку з порожнім мішком. Монети й речі цієї гри зникнуть, а рекорд, колекція і Буся залишаться.','We will start a new walk with an empty sack. The coins and finds of this game will be gone, but your best score, collection and Busya stay.'],restartY:['Так, заново','Yes, start over'],no2:['Ні, лишити як є','No, keep it as it is'],saved:['Прогулянку збережено','Walk saved'],talk:['Привітатися','Say hello'],cost:['Знахідки ще на вулиці','Finds still out there'],
L:['Повернути ліворуч','Turn left'],F:['Іти вперед','Walk forward'],R:['Повернути праворуч','Turn right'],
free:['Ходімо гуляти! Тримайте стрілку або торкніться вулиці.','Let’s walk! Hold the arrow or tap the street.'],
tsT:['Циля, аптекарка','Tsylia the pharmacist'],ts1:['«Зі святами! Ось вам цукерка. Одна! Ну добре, три». +8 монет','“Happy New Year! Here is a candy. One! Oh, all right, three.” +8 coins'],ts2:['«А це вітаміни. Ноги самі понесуть!» Тепер ви ходите швидше.','“And these are vitamins. Your legs will carry you!” Now you walk faster.'],ts3:['«Цукерки після їжі, вітаміни до. Чи навпаки. Головне, шапку вдягніть!»','“Candy after meals, vitamins before. Or the other way round. Just wear a hat!”'],
doT:['Сусід із собакою','A neighbor with a dog'],do1:['«Це Рекс. Светр в’язала бабуся, Рекс не винен». Буся понюхала светр і схвалила. +5 монет','“This is Rex. Grandma knitted the sweater, it is not his fault.” Busya sniffed it and approved. +5 coins'],do2:['«Ми вже втретє навколо кварталу. Він вибирає стовпчик».','“Third time around the block. He is choosing a post.”'],
trk:['Приїхав сміттєвоз і щось забрав!','The garbage truck came and took something!'],brg:['Хтось прибирає перед Новим роком і виніс стару річ!','Somebody is clearing out before New Year and brought out an old thing!'],lampy:['Ліхтар блимає. Підморгує, мабуть.','The streetlight is flickering. Winking, probably.'],flk:['Ви впіймали сніжинку! +1','You caught a snowflake! +1'],
catT:['Кіт був тут першим','The cat was here first'],catB:['Рудий кіт тягнеться лапою до знахідки й дивиться на вас, як охоронець у музеї.','An orange cat is reaching for the find and watching you like a museum guard.'],catP:['Погладити кота','Pet the cat'],catN:['Не заважати','Do not disturb'],catY:['Муррр. Дозвіл надано. Можете роздивитися.','Purrr. Permission granted. You may take a look.'],
elT:['Ельф зі списком','An elf with a list'],elB:['«Стійте! Зараз гляну у список… так… так… О! Ви серед чемних! Ось вам премія». +20 монет','“Stop! This is on the list… yes… yes… Oh! You are on the nice list! Here is your bonus.” +20 coins'],elA:['«Ой, перепрошую! Це для іншої вулиці». Ельф схопив річ і побіг. Зате лишив цукерку. +6 монет','“Oh, so sorry! This one is for another street.” The elf grabbed it and ran, but left a candy. +6 coins'],
sum5:['Подарунки й сніжинки','Gifts and snowflakes'],lift:['Взяти в руки','Pick it up'],ok:['Гаразд','All right'],
nT:['Заспаний сусід','The sleepy neighbor'],nB:['«Гей! Котра година?! Це біля моєї хати, отже моє! Киш, киш!»','“Hey! Do you know what time it is?! It is by my house, so it is mine! Shoo, shoo!”'],nA:['Щасливого Різдва!','Merry Christmas!'],nS:['Вибачте, вже йдемо','Sorry, we are leaving'],
nY:['Сусід почухав живіт і усміхнувся. «Та беріть уже. І вам щасливого!»','The neighbor scratched his belly and smiled. “Oh, go on, take it. Merry Christmas to you too!”'],nN:['«Різдво в мене о дев’ятій ранку!» Знахідку він забрав і почовгав спати.','“Christmas starts at nine in the morning!” He took the find and shuffled back to bed.'],nG:['Сусід поправив ковпак і гордо поніс знахідку до хати.','The neighbor fixed his nightcap and proudly carried the find home.'],
vT:['Хтось був швидший!','Somebody was faster!'],vB:['Спритна бабуся з візком банок вихопила знахідку просто з-під носа. Зате лишила вам п’ять монет, на щастя.','A nimble granny with a cart full of cans snatched it from right under your nose, but she left you five coins for luck.'],
rac:['Єнот вечеряє пончиком. Ділитися не збирається.','A raccoon is having a donut for dinner. He is not sharing.'],rat:['Щури теж поспішають на свято.','The rats are hurrying to a party too.'],
p1:['5-та авеню і 86-та вулиця','5th Avenue & 86th Street'],p2:['3-тя авеню','3rd Avenue'],p3:['86-та вулиця, приватні будиночки','86th Street, private homes'],p4:['Shore Road','Shore Road'],p5:['Пірс','The pier'],
c0:['Різдвяна ніч. Мангеттен, міст Верразано і наш Бей-Ридж.','Christmas night. Manhattan, the Verrazzano and our Bay Ridge.'],c1:['Санта поспішає над дахами.','Santa hurries over the rooftops.'],c2:['Ой! Мішок розв’язався, і подарунки полетіли вниз!','Oh no! The sack came open and the presents are falling!'],c3:['А сусіди внизу саме виносять старі речі перед Новим роком.','Down below, the neighbors are clearing out old things before New Year.'],
skip:['Пропустити','Skip'],look:['Роздивитися','Take a look'],pass:['Минути','Walk past'],take:['Взяти','Take it'],leave:['Лишити','Leave it'],sack:['Мішок','Sack'],home:['Додому','Home'],
goHome:['Повертаємося додому?','Head home now?'],goHomeT:['Решта знахідок лишиться на вулиці.','The other finds will stay on the street.'],yes:['Так, додому','Yes, go home'],no:['Ні, гуляємо далі','No, keep walking'],
full:['Мішок повний','The sack is full'],fullT:['Що викласти, щоб узяти це?','What should come out to make room?'],nothing:['Нічого, лишити знахідку','Nothing, leave the new find'],tooBig:['Навіть у порожній мішок не влізе.','It would not fit even in an empty sack.'],
empty:['Поки що порожньо.','Nothing here yet.'],back:['Назад','Back'],p0:['86-та вулиця','86th Street'],place1:['Займе в мішку','Takes up'],worth:['Ціна','Worth'],zero:['Коштує майже нічого.','Worth next to nothing.'],minus:['Збитки','At home this will cost'],
sealT:['Відкриємо вдома. Беремо чи не ризикуємо?','We can only open it at home. Risk it?'],
busT:['Це Буся!','This is Busya!'],busB:['Маленька чорна грифонка вискочила зі снігу. Борода в снігу, хвіст працює на повну. Тепер гуляємо разом! Вона підкаже, де щось цінне, а де халепа. Хоча часом і помиляється.','A little black griffon popped out of the snow. Snow in her beard, tail at full speed. Now we walk together! She will sniff out good things and trouble, though she is sometimes wrong.'],pet:['Погладити Бусю','Pet Busya'],
hT:['Буся аж підстрибує від радості!','Busya is jumping with joy!'],hG:['Буся махає хвостиком.','Busya is wagging her tail.'],hJ:['Буся позіхає.','Busya is yawning.'],hX:['Буся задкує й гарчить.','Busya backs away and growls.'],
end:['Ось і кінець пірса!','The end of the pier!'],endT:['Як гарно світиться міст! Скарб ще десь чекає, ходімо шукати.','How the bridge glows! The treasure is still out there, let’s keep looking.'],endB:['Ходімо додому','Let’s go home'],
h1:['Нарешті вдома!','Home at last!'],h1t:['Чайник гріється. Подивимося, які подарунки ви назбирали?','The kettle is on. Shall we see which presents you collected?'],unpack:['Розібрати мішок','Unpack the sack'],open:['Відкрити','Open it'],next:['Далі','Next'],
r:['Наші знахідки','Tonight’s finds'],rec:['Новий рекорд!','New best score!'],again:['Гуляти ще раз','Walk again'],menu:['На головну','Main menu'],sum1:['Знахідки','Finds'],sum2:['Мудро лишили мотлох','Junk wisely left behind'],sum3:['Вдалі знахідки підряд','Good finds in a row'],sum4:['Нюх Бусі','Busya’s nose'],
none:['Мішок порожній, зате прогулялися чудово!','The sack is empty, but what a lovely walk!'],found:['Знайдено','Found'],unk:['Ще не знайдено','Not found yet'],
howT:['Загорнуті подарунки, які світяться, загубив Санта. Їх можна відкрити або подарувати сусідам. Усі старі речі виносять самі сусіди: прибирають перед Новим роком.|Тримайте стрілку вгору, щоб іти. Стрілки вбік повертають. Або просто торкніться місця, куди хочете піти.|Підійдіть до речі, і з’явиться червона кнопка. Роздивіться, а тоді вирішуйте: взяти чи лишити.|На карті видно знахідки. Там же можна одразу перейти на іншу вулицю.|У мішку 10 місць. Коли він повний, продайте речі на гараж-сейлі на пірсі, подаруйте сусідам або обміняйте в бабусі з візком на коробку-сюрприз. Тоді на вулицях з’являться нові.|Ваша мета: назбирати в мішок справжніх подарунків, а не мотлоху.|Гра закінчується, коли ви знайдете викинуту смарагдову шафу або книжку з грошима у стопці книг. Усе, що на той час у мішку, і будуть ваші подарунки.|Рибалка стоїть на пірсі. Він пригощає рибою, а бабуся з візком на 3-й авеню за рибу дуже щедро дякує.|Знайшли велосипед, самокат чи санчата? Візьміть у мішок і натисніть «Поїхати». Буся побіжить поруч. А якщо подарувати їх комусь, він теж поїде кататися.|Кнопка «Назад» нічого не губить: гра запам’ятає місце, мішок і монети. Там же, у меню, можна завершити гру або почати заново.|Часу скільки завгодно. Не поспішайте.','The wrapped, glowing presents were dropped by Santa. Open them or give them to neighbors. All the old things come from the neighbors, who are clearing out before New Year.|Hold the up arrow to walk. The side arrows turn you. Or just tap the spot where you want to go.|Come close to a thing and a red button appears. Take a look, then decide: take it or leave it.|The map shows the finds, and you can jump straight to another street.|The sack has 10 spaces. When it is full, sell things at the garage sale on the pier, give them to neighbors, or swap them with Granny for a surprise box. Then new things appear on the streets.|Your goal: fill the sack with real presents, not junk.|The game ends when you find the thrown-out emerald wardrobe, or a book full of money in a stack of books. Whatever is in your sack by then is your presents.|The fisher stands on the pier and gives away fish, and Granny with the cart on 3rd Avenue is very generous in return.|Found a bicycle, scooter or sled? Put it in the sack and press “Ride”. Busya will run beside you. Give one to somebody and they will ride off too.|The Back button loses nothing: the game remembers your place, sack and coins. In the same menu you can end the game or start over.|Take all the time you like.'],
sOn:['Звук увімкнено','Sound is on'],sOff:['Звук вимкнено','Sound is off'],err:['Цей телефон не зміг показати 3D-графіку. Спробуйте відкрити посилання в іншому браузері.','This phone could not show the 3D graphics. Please try the link in another browser.']};
