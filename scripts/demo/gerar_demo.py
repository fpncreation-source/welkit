"""Gera o SQL das contas demo do Welkit (hotel com 2 unidades + casa de temporada)."""
import json, uuid

def px(i, w=1600):
    return f"https://images.pexels.com/photos/{i}/pexels-photo-{i}.jpeg?auto=compress&cs=tinysrgb&w={w}"

BASE = "https://welkit.vercel.app"
LOC = ["pt", "en", "es", "fr", "it"]

def L(pt, en, es, fr, it):
    return dict(zip(LOC, [pt, en, es, fr, it]))

def content(title: dict, body: dict | None = None):
    return {l: {"title": title[l], "body": (body or {}).get(l, "")} for l in LOC}

def item_content(title: dict, desc: dict | None = None):
    return {l: {"title": title[l], "description": (desc or {}).get(l, "")} for l in LOC}

def same(s):
    return L(s, s, s, s, s)

# ---------------------------------------------------------------- textos compartilhados

T = {
    "welcome": L("Boas-vindas", "Welcome", "Bienvenida", "Bienvenue", "Benvenuto"),
    "how": L("Como chegar", "Getting here", "Cómo llegar", "Comment venir", "Come arrivare"),
    "checkin": L("Check-in", "Check-in", "Check-in", "Arrivée", "Check-in"),
    "wifi": L("Wi-Fi", "Wi-Fi", "Wi-Fi", "Wi-Fi", "Wi-Fi"),
    "rules": L("Regras da casa", "House rules", "Normas de la casa", "Règlement intérieur", "Regole della casa"),
    "acc_hotel": L("Seu quarto", "Your room", "Tu habitación", "Votre chambre", "La tua camera"),
    "acc_casa": L("A casa", "The house", "La casa", "La maison", "La casa"),
    "equip": L("Equipamentos", "Appliances", "Equipamiento", "Équipements", "Elettrodomestici"),
    "pool": L("Piscina", "Pool", "Piscina", "Piscine", "Piscina"),
    "breakfast": L("Café da manhã", "Breakfast", "Desayuno", "Petit-déjeuner", "Colazione"),
    "eat": L("Onde comer", "Where to eat", "Dónde comer", "Où manger", "Dove mangiare"),
    "todo": L("O que fazer", "Things to do", "Qué hacer", "À faire", "Cosa fare"),
    "phones": L("Telefones úteis", "Useful numbers", "Teléfonos útiles", "Numéros utiles", "Numeri utili"),
    "host_hotel": L("Recepção", "Front desk", "Recepción", "Réception", "Reception"),
    "host_casa": L("Anfitriã", "Your host", "Anfitriona", "Votre hôte", "La tua host"),
    "trash": L("Lixo e reciclagem", "Trash & recycling", "Basura y reciclaje", "Déchets et tri", "Rifiuti e riciclo"),
    "checkout": L("Check-out", "Check-out", "Check-out", "Départ", "Check-out"),
}

EMERG = [
    (L("SAMU (ambulância)", "Ambulance (SAMU)", "Ambulancia (SAMU)", "Ambulance (SAMU)", "Ambulanza (SAMU)"), "192"),
    (L("Polícia Militar", "Police", "Policía", "Police", "Polizia"), "190"),
    (L("Bombeiros", "Fire department", "Bomberos", "Pompiers", "Vigili del fuoco"), "193"),
]

# Negócios reais da região, cadastrados no Visit-amontada (sem foto, para não associar imagem de banco a um negócio real)
EAT = {
    "ono": (same("Ono Mar Icaraizinho"),
            L("À beira-mar, almoço e jantar com reserva. 12h–16h30 e 18h–22h30.",
              "Beachfront, lunch and dinner by reservation. 12–4:30 pm and 6–10:30 pm.",
              "Frente al mar, almuerzo y cena con reserva. 12–16:30 y 18–22:30.",
              "En bord de mer, déjeuner et dîner sur réservation. 12h–16h30 et 18h–22h30.",
              "Sul mare, pranzo e cena su prenotazione. 12–16:30 e 18–22:30."),
            "+55 85 98445-0101"),
    "pasta": (same("Pasta d'aMare"),
              L("Cozinha napolitana, só jantar. 18h30–22h.",
                "Neapolitan cuisine, dinner only. 6:30–10 pm.",
                "Cocina napolitana, solo cena. 18:30–22.",
                "Cuisine napolitaine, dîner uniquement. 18h30–22h.",
                "Cucina napoletana, solo cena. 18:30–22."),
              "(88) 98150-3781"),
    "janjao": (same("Casa Janjão"),
               L("Beach club pé na areia, todos os dias das 9h às 22h.",
                 "Beach club right on the sand, daily 9 am–10 pm.",
                 "Beach club en la arena, todos los días de 9 a 22.",
                 "Beach club les pieds dans le sable, tous les jours de 9h à 22h.",
                 "Beach club sulla sabbia, tutti i giorni dalle 9 alle 22."),
               "(88) 98801-9472"),
    "terral": (same("Terral Restaurante"),
               L("Comida típica cearense em ambiente amplo e confortável.",
                 "Traditional Ceará food in a spacious, comfortable setting.",
                 "Comida típica de Ceará en un ambiente amplio y cómodo.",
                 "Cuisine typique du Ceará dans un cadre spacieux et confortable.",
                 "Cucina tipica del Ceará in un ambiente ampio e accogliente."),
               "(85) 98477-0375"),
    "brisa": (same("Brisa Bistro"),
              L("Massas frescas, risotos e pizza de massa fina. 17h30–22h.",
                "Fresh pasta, risotto and thin-crust pizza. 5:30–10 pm.",
                "Pastas frescas, risottos y pizza de masa fina. 17:30–22.",
                "Pâtes fraîches, risottos et pizzas à pâte fine. 17h30–22h.",
                "Pasta fresca, risotti e pizza sottile. 17:30–22."),
              "(88) 98149-4593"),
    "lasmarias": (same("Cafeteria Las Marias"),
                  L("Café, waffles, croissants e alfajores. 8h–11h30 e 15h30–20h.",
                    "Coffee, waffles, croissants and alfajores. 8–11:30 am and 3:30–8 pm.",
                    "Café, waffles, croissants y alfajores. 8–11:30 y 15:30–20.",
                    "Café, gaufres, croissants et alfajores. 8h–11h30 et 15h30–20h.",
                    "Caffè, waffle, croissant e alfajores. 8–11:30 e 15:30–20."),
                  None),
}
TODO = {
    "nenem": (same("Neném Passeios"),
              L("Pioneiro nos passeios de barco pelo rio Aracatiaçu, saindo de Moitas.",
                "Pioneer of boat trips on the Aracatiaçu river, departing from Moitas.",
                "Pionero en los paseos en barco por el río Aracatiaçu, desde Moitas.",
                "Pionnier des balades en bateau sur le fleuve Aracatiaçu, au départ de Moitas.",
                "Pioniere delle gite in barca sul fiume Aracatiaçu, con partenza da Moitas."),
              "+55 88 98882-4610"),
    "assu": (same("Assu Porto Prime — Catamarã"),
             L("Passeios de catamarã em grupo no rio Aracatiaçu. Ótimo no fim da tarde.",
               "Group catamaran trips on the Aracatiaçu river. Lovely in the late afternoon.",
               "Paseos en catamarán en grupo por el río Aracatiaçu. Ideal al atardecer.",
               "Sorties en catamaran en groupe sur le fleuve Aracatiaçu. Idéal en fin d'après-midi.",
               "Gite in catamarano in gruppo sul fiume Aracatiaçu. Perfette al tramonto."),
             "+55 88 98125-4152"),
    "bluekite": (same("Blue Kite Center"),
                 L("Aulas de kitesurf individuais e em grupo. O vento é forte de julho a janeiro.",
                   "Private and group kitesurf lessons. Strongest wind from July to January.",
                   "Clases de kitesurf individuales y en grupo. El viento es más fuerte de julio a enero.",
                   "Cours de kitesurf individuels et en groupe. Vent le plus fort de juillet à janvier.",
                   "Lezioni di kitesurf individuali e di gruppo. Vento più forte da luglio a gennaio."),
                 "(88) 98108-7804"),
    "bike": (same("Icaraí Bike"),
             L("Aluguel e passeios de fat bike pela praia e pelas dunas.",
               "Fat bike rentals and rides along the beach and dunes.",
               "Alquiler y paseos en fat bike por la playa y las dunas.",
               "Location et balades en fat bike sur la plage et les dunes.",
               "Noleggio e giri in fat bike sulla spiaggia e sulle dune."),
             "(88) 98189-3936"),
    "amotur": (same("AmoTur — Associação de Turismo"),
               L("Rede de guias e operadores locais para passeios e transfers.",
                 "Network of local guides and operators for tours and transfers.",
                 "Red de guías y operadores locales para paseos y traslados.",
                 "Réseau de guides et opérateurs locaux pour excursions et transferts.",
                 "Rete di guide e operatori locali per escursioni e transfer."),
               "(88) 98855-8095"),
}

# ---------------------------------------------------------------- builders

def section(kind, pos, title, body=None, icon=None, image=None, data=None, items=None):
    return {"id": str(uuid.uuid4()), "kind": kind, "position": pos, "icon": icon, "image_url": image,
            "data": data or {}, "content": content(title, body), "items": items or []}

def item(pos, title, desc=None, image=None, phone=None, url=None, address=None):
    return {"id": str(uuid.uuid4()), "position": pos, "image_url": image, "phone": phone, "url": url,
            "address": address, "content": item_content(title, desc)}

def places(keys, src, town):
    out = []
    for i, k in enumerate(keys):
        t, d, ph = src[k]
        out.append(item(i, t, d, phone=ph, address=f"{t['pt']}, {town}"))
    return out

def phones(extra):
    out = [item(i, t, phone=p) for i, (t, p) in enumerate(EMERG)]
    for t, p in extra:
        out.append(item(len(out), t, phone=p))
    return out

# ================================================================ HOTEL VENTO LESTE

def hotel_unit(unit_name, town, address, cover, wifi_net, beach_name, eat_keys, todo_keys, reception_phone):
    S = []
    p = iter(range(100))
    S.append(section("welcome", next(p), T["welcome"], L(
        f"Bem-vindo ao **{unit_name}**! Ficamos muito felizes em receber você em {beach_name}.\n\nEste guia reúne tudo o que você precisa durante a estadia. Qualquer dúvida, a recepção está à disposição 24 horas.",
        f"Welcome to **{unit_name}**! We are delighted to have you in {beach_name}.\n\nThis guide has everything you need during your stay. If you have any questions, the front desk is open 24 hours.",
        f"¡Bienvenido a **{unit_name}**! Nos alegra mucho recibirte en {beach_name}.\n\nEsta guía reúne todo lo que necesitas durante tu estancia. Ante cualquier duda, la recepción está disponible las 24 horas.",
        f"Bienvenue au **{unit_name}** ! Nous sommes ravis de vous accueillir à {beach_name}.\n\nCe guide réunit tout ce dont vous avez besoin pendant votre séjour. Pour toute question, la réception est ouverte 24h/24.",
        f"Benvenuto al **{unit_name}**! Siamo felici di accoglierti a {beach_name}.\n\nQuesta guida contiene tutto ciò che ti serve durante il soggiorno. Per qualsiasi domanda, la reception è aperta 24 ore su 24.",
    ), image=px(14025913)))
    S.append(section("how_to_arrive", next(p), T["how"], L(
        "**De Fortaleza (cerca de 3h, 190 km):** siga pela CE-085 (Rota do Sol Poente) até Amontada e depois as placas para a praia.\n\n- Os últimos quilômetros são de estrada de terra batida: dirija devagar\n- Transfer do aeroporto de Fortaleza ou de Jericoacoara sob reserva na recepção\n- Estacionamento gratuito no hotel",
        "**From Fortaleza (about 3 h, 190 km):** take the CE-085 (Rota do Sol Poente) to Amontada, then follow the signs to the beach.\n\n- The last few kilometres are a dirt road: drive slowly\n- Transfers from Fortaleza or Jericoacoara airport can be booked at the front desk\n- Free parking at the hotel",
        "**Desde Fortaleza (unas 3 h, 190 km):** toma la CE-085 (Rota do Sol Poente) hasta Amontada y luego sigue las señales hacia la playa.\n\n- Los últimos kilómetros son de camino de tierra: conduce despacio\n- Traslados desde el aeropuerto de Fortaleza o de Jericoacoara con reserva en recepción\n- Estacionamiento gratuito en el hotel",
        "**Depuis Fortaleza (environ 3 h, 190 km) :** prenez la CE-085 (Rota do Sol Poente) jusqu'à Amontada, puis suivez les panneaux vers la plage.\n\n- Les derniers kilomètres sont en piste de terre : roulez doucement\n- Transferts depuis l'aéroport de Fortaleza ou de Jericoacoara sur réservation à la réception\n- Parking gratuit à l'hôtel",
        "**Da Fortaleza (circa 3 h, 190 km):** prendi la CE-085 (Rota do Sol Poente) fino ad Amontada, poi segui le indicazioni per la spiaggia.\n\n- Gli ultimi chilometri sono di strada sterrata: guida piano\n- Transfer dall'aeroporto di Fortaleza o di Jericoacoara su prenotazione alla reception\n- Parcheggio gratuito in hotel",
    )))
    S.append(section("checkin", next(p), T["checkin"], L(
        "Apresente um documento com foto na recepção. Hóspedes estrangeiros: passaporte.\n\n- Check-in antecipado sujeito a disponibilidade\n- Guardamos sua bagagem se chegar antes do horário",
        "Please show a photo ID at the front desk. International guests: passport.\n\n- Early check-in subject to availability\n- We can store your luggage if you arrive early",
        "Presenta un documento con foto en recepción. Huéspedes extranjeros: pasaporte.\n\n- Check-in anticipado sujeto a disponibilidad\n- Guardamos tu equipaje si llegas antes de la hora",
        "Présentez une pièce d'identité avec photo à la réception. Clients étrangers : passeport.\n\n- Arrivée anticipée selon disponibilité\n- Nous gardons vos bagages si vous arrivez en avance",
        "Presenta un documento con foto alla reception. Ospiti stranieri: passaporto.\n\n- Check-in anticipato secondo disponibilità\n- Custodiamo i bagagli se arrivi in anticipo",
    ), data={"time": "14h"}))
    S.append(section("wifi", next(p), T["wifi"], L(
        "O sinal cobre quartos, piscina e restaurante. Na praia em frente o sinal é mais fraco.",
        "Coverage includes rooms, pool and restaurant. The signal is weaker on the beach in front.",
        "La señal cubre habitaciones, piscina y restaurante. En la playa de enfrente es más débil.",
        "Le signal couvre les chambres, la piscine et le restaurant. Il est plus faible sur la plage.",
        "Il segnale copre camere, piscina e ristorante. Sulla spiaggia di fronte è più debole.",
    ), data={"network": wifi_net, "password": "ventoleste2026"}))
    S.append(section("accommodation", next(p), T["acc_hotel"], L(
        "- Ar-condicionado split e ventilador de teto\n- Enxoval de cama e banho trocado a cada 2 dias (ou quando quiser: deixe a placa na porta)\n- Toalhas de piscina na recepção\n- Frigobar com água de cortesia no primeiro dia",
        "- Split air conditioning and ceiling fan\n- Bed and bath linen changed every 2 days (or on request: hang the sign on the door)\n- Pool towels at the front desk\n- Minibar with complimentary water on the first day",
        "- Aire acondicionado split y ventilador de techo\n- Ropa de cama y baño cambiada cada 2 días (o cuando quieras: deja el cartel en la puerta)\n- Toallas de piscina en recepción\n- Minibar con agua de cortesía el primer día",
        "- Climatisation split et ventilateur de plafond\n- Linge de lit et de bain changé tous les 2 jours (ou sur demande : accrochez la pancarte à la porte)\n- Serviettes de piscine à la réception\n- Minibar avec eau offerte le premier jour",
        "- Aria condizionata split e ventilatore a soffitto\n- Biancheria da letto e da bagno cambiata ogni 2 giorni (o su richiesta: appendi il cartello alla porta)\n- Teli piscina alla reception\n- Minibar con acqua in omaggio il primo giorno",
    ), image=px(28054891)))
    S.append(section("equipment", next(p), T["equip"], items=[
        item(0, L("Ar-condicionado", "Air conditioning", "Aire acondicionado", "Climatisation", "Aria condizionata"), L(
            "Ligue pelo controle remoto ao lado da cama. Recomendamos **24 °C** no modo frio. Ele desliga sozinho quando a porta da varanda fica aberta.",
            "Use the remote next to the bed. We recommend **24 °C** in cool mode. It switches off automatically when the balcony door is open.",
            "Enciéndelo con el control junto a la cama. Recomendamos **24 °C** en modo frío. Se apaga solo si la puerta del balcón queda abierta.",
            "Utilisez la télécommande près du lit. Nous recommandons **24 °C** en mode froid. Elle s'arrête si la porte du balcon reste ouverte.",
            "Usa il telecomando accanto al letto. Consigliamo **24 °C** in modalità freddo. Si spegne da solo se la porta del balcone resta aperta.",
        ), image=px(16592625, 1000)),
        item(1, L("Cofre digital", "Digital safe", "Caja fuerte digital", "Coffre-fort numérique", "Cassaforte digitale"), L(
            "Fica no armário. Digite um código de 4 dígitos e aperte **#** para trancar. Para abrir, digite o mesmo código.",
            "It's in the wardrobe. Enter a 4-digit code and press **#** to lock. Enter the same code to open.",
            "Está en el armario. Marca un código de 4 dígitos y pulsa **#** para cerrar. Para abrir, marca el mismo código.",
            "Il se trouve dans l'armoire. Saisissez un code à 4 chiffres et appuyez sur **#** pour verrouiller. Le même code l'ouvre.",
            "Si trova nell'armadio. Digita un codice di 4 cifre e premi **#** per chiudere. Per aprire, lo stesso codice.",
        )),
        item(2, L("Chuveiro", "Shower", "Ducha", "Douche", "Doccia"), L(
            "A água quente demora cerca de 30 segundos para chegar. Gire o registro para a esquerda.",
            "Hot water takes about 30 seconds to arrive. Turn the handle to the left.",
            "El agua caliente tarda unos 30 segundos. Gira la llave hacia la izquierda.",
            "L'eau chaude arrive en 30 secondes environ. Tournez la poignée vers la gauche.",
            "L'acqua calda arriva in circa 30 secondi. Ruota la manopola verso sinistra.",
        )),
    ]))
    S.append(section("custom", next(p), T["breakfast"], L(
        "Servido no restaurante de frente para o mar, **das 7h às 10h**. Tapioca feita na hora, frutas da estação, cuscuz, bolos caseiros e sucos naturais.\n\nVai sair cedo para um passeio? Peça na recepção um café da manhã para viagem na noite anterior.",
        "Served at the oceanfront restaurant, **7–10 am**. Fresh tapioca, seasonal fruit, cuscuz, homemade cakes and fresh juices.\n\nLeaving early for a tour? Ask the front desk for a breakfast box the night before.",
        "Se sirve en el restaurante frente al mar, **de 7 a 10 h**. Tapioca al momento, frutas de temporada, cuscuz, bizcochos caseros y zumos naturales.\n\n¿Sales temprano de paseo? Pide en recepción un desayuno para llevar la noche anterior.",
        "Servi au restaurant face à la mer, **de 7h à 10h**. Tapioca minute, fruits de saison, cuscuz, gâteaux maison et jus frais.\n\nVous partez tôt en excursion ? Demandez un petit-déjeuner à emporter à la réception la veille.",
        "Servita nel ristorante fronte mare, **dalle 7 alle 10**. Tapioca preparata al momento, frutta di stagione, cuscuz, torte fatte in casa e succhi naturali.\n\nParti presto per un'escursione? Chiedi alla reception una colazione da asporto la sera prima.",
    ), icon="UtensilsCrossed", image=px(34732330)))
    S.append(section("pool", next(p), T["pool"], L(
        "Aberta **das 8h às 20h**. Crianças sempre acompanhadas de um adulto. Não é permitido levar copos de vidro.",
        "Open **8 am–8 pm**. Children must always be accompanied by an adult. No glassware, please.",
        "Abierta **de 8 a 20 h**. Los niños siempre acompañados por un adulto. No se permiten vasos de vidrio.",
        "Ouverte **de 8h à 20h**. Les enfants doivent être accompagnés d'un adulte. Verres interdits.",
        "Aperta **dalle 8 alle 20**. Bambini sempre accompagnati da un adulto. Vietati i bicchieri di vetro.",
    ), image=px(14024788)))
    S.append(section("restaurants", next(p), T["eat"], L(
        "Nossas indicações na vila. Nos fins de semana, reserve com antecedência.",
        "Our picks in the village. Book ahead at weekends.",
        "Nuestras recomendaciones en el pueblo. Los fines de semana, reserva con antelación.",
        "Nos adresses au village. Le week-end, réservez à l'avance.",
        "I nostri consigli in paese. Nel fine settimana prenota in anticipo.",
    ), items=places(eat_keys, EAT, town)))
    todo_intro = L(
        "Icaraizinho é um dos melhores picos de kitesurf do Ceará. Passeios de barco, buggy e bicicleta podem ser agendados na recepção.",
        "Icaraizinho is one of the best kitesurf spots in Ceará. Boat, buggy and bike tours can be booked at the front desk.",
        "Icaraizinho es uno de los mejores spots de kitesurf de Ceará. Los paseos en barco, buggy y bicicleta se reservan en recepción.",
        "Icaraizinho est l'un des meilleurs spots de kitesurf du Ceará. Bateau, buggy et vélo se réservent à la réception.",
        "Icaraizinho è uno dei migliori spot di kitesurf del Ceará. Gite in barca, buggy e bici si prenotano alla reception.",
    ) if beach_name == "Icaraizinho" else L(
        "Moitas fica entre o rio Aracatiaçu e o mar: ótimo para passeios de barco ao pôr do sol. Agende na recepção.",
        "Moitas sits between the Aracatiaçu river and the sea: perfect for sunset boat trips. Book at the front desk.",
        "Moitas está entre el río Aracatiaçu y el mar: ideal para paseos en barco al atardecer. Reserva en recepción.",
        "Moitas se trouve entre le fleuve Aracatiaçu et la mer : idéal pour une balade en bateau au coucher du soleil. Réservez à la réception.",
        "Moitas si trova tra il fiume Aracatiaçu e il mare: perfetta per gite in barca al tramonto. Prenota alla reception.",
    )
    S.append(section("things_to_do", next(p), T["todo"], todo_intro, image=px(19059869), items=places(todo_keys, TODO, town)))
    S.append(section("rules", next(p), T["rules"], L(
        "- Silêncio das 22h às 8h\n- Proibido fumar nos quartos (multa de limpeza)\n- Visitas somente nas áreas comuns, com registro na recepção\n- Pets de pequeno porte aceitos mediante aviso prévio",
        "- Quiet hours 10 pm–8 am\n- No smoking in rooms (cleaning fee)\n- Visitors only in common areas, registered at the front desk\n- Small pets welcome with prior notice",
        "- Silencio de 22 a 8 h\n- Prohibido fumar en las habitaciones (cargo de limpieza)\n- Visitas solo en zonas comunes, con registro en recepción\n- Se aceptan mascotas pequeñas con aviso previo",
        "- Silence de 22h à 8h\n- Interdit de fumer dans les chambres (frais de nettoyage)\n- Visiteurs uniquement dans les parties communes, enregistrés à la réception\n- Petits animaux acceptés sur demande préalable",
        "- Silenzio dalle 22 alle 8\n- Vietato fumare in camera (costo di pulizia)\n- Visite solo nelle aree comuni, con registrazione alla reception\n- Animali di piccola taglia ammessi con preavviso",
    )))
    S.append(section("useful_phones", next(p), T["phones"], items=phones([
        (L("Recepção do hotel (24h)", "Hotel front desk (24 h)", "Recepción del hotel (24 h)", "Réception de l'hôtel (24h)", "Reception dell'hotel (24 h)"), reception_phone),
    ])))
    S.append(section("host", next(p), T["host_hotel"], L(
        "Fale com a gente pelo WhatsApp a qualquer hora: reservas de passeios, transfer, pedidos de toalhas ou qualquer imprevisto.",
        "Message us on WhatsApp any time: tours, transfers, extra towels or anything unexpected.",
        "Escríbenos por WhatsApp a cualquier hora: paseos, traslados, toallas o cualquier imprevisto.",
        "Écrivez-nous sur WhatsApp à toute heure : excursions, transferts, serviettes ou tout imprévu.",
        "Scrivici su WhatsApp a qualsiasi ora: escursioni, transfer, asciugamani o qualsiasi imprevisto.",
    ), icon="UserRound"))
    S.append(section("checkout", next(p), T["checkout"], L(
        "Deixe o cartão-chave na recepção. Late check-out até 15h sujeito a disponibilidade (consulte valores).",
        "Leave your key card at the front desk. Late check-out until 3 pm subject to availability (ask for rates).",
        "Deja la tarjeta llave en recepción. Late check-out hasta las 15 h sujeto a disponibilidad (consulta precios).",
        "Déposez votre carte-clé à la réception. Départ tardif jusqu'à 15h selon disponibilité (tarifs sur demande).",
        "Lascia la tessera alla reception. Late check-out fino alle 15 secondo disponibilità (chiedi le tariffe).",
    ), data={"time": "12h"}))
    return {
        "name": unit_name, "cover_url": cover, "address": address,
        "contact": {"name": f"Recepção {unit_name}", "whatsapp": reception_phone, "phone": reception_phone},
        "subtitle": L("Tudo o que você precisa para aproveitar o Ceará.", "Everything you need to enjoy Ceará.",
                      "Todo lo que necesitas para disfrutar de Ceará.", "Tout ce qu'il faut pour profiter du Ceará.",
                      "Tutto ciò che ti serve per goderti il Ceará."),
        "sections": S,
    }

HOTEL = {
    "email": "hotel.demo@welkit.app",
    "company": {
        "name": "Hotel Vento Leste (demo)",
        "logo_url": f"{BASE}/demo/logo-vento-leste.png",
        "primary_color": "#0F4C5C", "secondary_color": "#F5EFE6", "accent_color": "#E36414",
        "contact": {"name": "Central de reservas Vento Leste", "whatsapp": "+55 88 99999-0100",
                    "email": "reservas@ventoleste.demo"},
        "plan_key": "anfitriao", "modality": "online",
    },
    "guides": [
        dict(slug="vento-leste-icaraizinho", **hotel_unit(
            "Vento Leste Icaraizinho", "Icaraí de Amontada - CE", "Icaraí de Amontada, Amontada - CE",
            px(8404188, 2000), "VentoLeste_Icarai", "Icaraizinho",
            ["ono", "janjao", "pasta", "terral"], ["bluekite", "bike", "assu", "amotur"], "+55 88 99999-0101")),
        dict(slug="vento-leste-moitas", **hotel_unit(
            "Vento Leste Moitas", "Moitas, Amontada - CE", "Praia de Moitas, Amontada - CE",
            px(33191050, 2000), "VentoLeste_Moitas", "Moitas",
            ["terral", "brisa", "lasmarias"], ["nenem", "assu", "bluekite", "amotur"], "+55 88 99999-0102")),
    ],
}

# ================================================================ CASA MARÉ ALTA

def casa_guide():
    S = []
    p = iter(range(100))
    S.append(section("welcome", next(p), T["welcome"], L(
        "Que alegria ter você na **Casa Maré Alta**! A casa fica a 80 metros da praia, numa rua tranquila da vila.\n\nPreparamos tudo com carinho para que você se sinta em casa. Aproveite!",
        "We're so happy to have you at **Casa Maré Alta**! The house is 80 metres from the beach, on a quiet street in the village.\n\nWe've prepared everything with care so you feel at home. Enjoy!",
        "¡Qué alegría tenerte en **Casa Maré Alta**! La casa está a 80 metros de la playa, en una calle tranquila del pueblo.\n\nLo preparamos todo con cariño para que te sientas como en casa. ¡Disfruta!",
        "Quel plaisir de vous accueillir à la **Casa Maré Alta** ! La maison est à 80 mètres de la plage, dans une rue calme du village.\n\nNous avons tout préparé avec soin pour que vous vous sentiez chez vous. Profitez-en !",
        "Che gioia averti a **Casa Maré Alta**! La casa è a 80 metri dalla spiaggia, in una via tranquilla del paese.\n\nAbbiamo preparato tutto con cura perché tu ti senta a casa. Buon soggiorno!",
    )))
    S.append(section("how_to_arrive", next(p), T["how"], L(
        "Ao chegar à vila, siga pela rua principal até a praça e vire à direita na rua da igreja. A casa é a **terceira à esquerda, com portão de madeira e buganvília laranja**.\n\nCarro: há vaga para 2 carros na garagem.",
        "When you reach the village, follow the main street to the square and turn right onto the church street. The house is the **third on the left, with a wooden gate and orange bougainvillea**.\n\nCar: there's room for 2 cars in the garage.",
        "Al llegar al pueblo, sigue la calle principal hasta la plaza y gira a la derecha en la calle de la iglesia. La casa es la **tercera a la izquierda, con portón de madera y buganvilla naranja**.\n\nCoche: hay plaza para 2 coches en el garaje.",
        "En arrivant au village, suivez la rue principale jusqu'à la place et tournez à droite dans la rue de l'église. La maison est la **troisième à gauche, avec un portail en bois et un bougainvillier orange**.\n\nVoiture : 2 places dans le garage.",
        "Arrivato in paese, segui la strada principale fino alla piazza e gira a destra nella via della chiesa. La casa è la **terza a sinistra, con cancello di legno e bouganville arancione**.\n\nAuto: c'è posto per 2 auto in garage.",
    )))
    S.append(section("checkin", next(p), T["checkin"], L(
        "Check-in sem contato: a chave fica no **cofre de senha ao lado do portão**. A senha chega pelo WhatsApp no dia da chegada.\n\nAo entrar, desligue o alarme no painel da cozinha com a mesma senha.",
        "Contactless check-in: the key is in the **lockbox next to the gate**. You'll get the code on WhatsApp on arrival day.\n\nWhen you enter, disarm the alarm on the kitchen panel with the same code.",
        "Check-in sin contacto: la llave está en la **caja con clave junto al portón**. Recibirás la clave por WhatsApp el día de llegada.\n\nAl entrar, desactiva la alarma en el panel de la cocina con la misma clave.",
        "Arrivée autonome : la clé est dans la **boîte à code près du portail**. Le code vous est envoyé par WhatsApp le jour de l'arrivée.\n\nEn entrant, désactivez l'alarme sur le panneau de la cuisine avec le même code.",
        "Check-in senza contatto: la chiave è nella **cassetta con codice accanto al cancello**. Riceverai il codice su WhatsApp il giorno dell'arrivo.\n\nEntrando, disattiva l'allarme sul pannello in cucina con lo stesso codice.",
    ), data={"time": "a partir das 15h"}))
    S.append(section("wifi", next(p), T["wifi"], L(
        "Fibra de 300 Mb. O roteador fica na sala, atrás da TV: se cair, tire da tomada por 10 segundos.",
        "300 Mb fibre. The router is in the living room behind the TV: if it drops, unplug it for 10 seconds.",
        "Fibra de 300 Mb. El router está en el salón, detrás de la tele: si se cae, desenchúfalo 10 segundos.",
        "Fibre 300 Mb. La box est au salon, derrière la télé : en cas de coupure, débranchez-la 10 secondes.",
        "Fibra da 300 Mb. Il router è in soggiorno, dietro la TV: se cade, staccalo per 10 secondi.",
    ), data={"network": "CasaMareAlta_5G", "password": "marealta123"}))
    S.append(section("accommodation", next(p), T["acc_casa"], L(
        "- 3 quartos com ar-condicionado (1 suíte com cama king)\n- Até 8 hóspedes\n- Cozinha completa, varanda com rede e churrasqueira\n- Roupa de cama e toalhas incluídas; toalhas de praia no armário do corredor",
        "- 3 air-conditioned bedrooms (1 en-suite with king bed)\n- Up to 8 guests\n- Fully equipped kitchen, veranda with hammock and barbecue\n- Bed linen and towels included; beach towels in the hallway cupboard",
        "- 3 habitaciones con aire acondicionado (1 suite con cama king)\n- Hasta 8 huéspedes\n- Cocina completa, terraza con hamaca y parrilla\n- Ropa de cama y toallas incluidas; toallas de playa en el armario del pasillo",
        "- 3 chambres climatisées (1 suite avec lit king size)\n- Jusqu'à 8 personnes\n- Cuisine équipée, véranda avec hamac et barbecue\n- Draps et serviettes fournis ; serviettes de plage dans le placard du couloir",
        "- 3 camere con aria condizionata (1 suite con letto king)\n- Fino a 8 ospiti\n- Cucina completa, veranda con amaca e barbecue\n- Biancheria e asciugamani inclusi; teli mare nell'armadio del corridoio",
    ), image=px(8266748)))
    S.append(section("equipment", next(p), T["equip"], L(
        "Fotos para ajudar você a encontrar e usar cada equipamento.",
        "Photos to help you find and use each appliance.",
        "Fotos para ayudarte a encontrar y usar cada equipo.",
        "Des photos pour vous aider à trouver et utiliser chaque équipement.",
        "Foto per aiutarti a trovare e usare ogni apparecchio.",
    ), items=[
        item(0, L("Máquina de lavar", "Washing machine", "Lavadora", "Lave-linge", "Lavatrice"), L(
            "Fica na área de serviço. Use o ciclo **Rápido 30 min** para roupas de praia. Sabão e amaciante no armário de cima.",
            "In the utility area. Use the **Quick 30 min** cycle for beachwear. Detergent and softener in the top cupboard.",
            "En el lavadero. Usa el ciclo **Rápido 30 min** para la ropa de playa. Jabón y suavizante en el armario de arriba.",
            "Dans la buanderie. Utilisez le cycle **Rapide 30 min** pour les affaires de plage. Lessive et adoucissant dans le placard du haut.",
            "Nell'area lavanderia. Usa il ciclo **Rapido 30 min** per i costumi. Detersivo e ammorbidente nel mobile in alto.",
        ), image=px(4700384, 1000)),
        item(1, L("Ar-condicionado", "Air conditioning", "Aire acondicionado", "Climatisation", "Aria condizionata"), L(
            "Cada quarto tem seu controle na gaveta da mesa de cabeceira. Feche janelas e portas ao ligar. Deixe em **24 °C** para dormir bem.",
            "Each bedroom has its remote in the bedside drawer. Close windows and doors when it's on. Set **24 °C** for a good night's sleep.",
            "Cada habitación tiene su control en el cajón de la mesita. Cierra ventanas y puertas al encenderlo. Pon **24 °C** para dormir bien.",
            "Chaque chambre a sa télécommande dans le tiroir de la table de nuit. Fermez portes et fenêtres. Réglez sur **24 °C** pour bien dormir.",
            "Ogni camera ha il telecomando nel cassetto del comodino. Chiudi porte e finestre quando è acceso. Imposta **24 °C** per dormire bene.",
        ), image=px(16592625, 1000)),
        item(2, L("Cafeteira espresso", "Espresso machine", "Cafetera espresso", "Machine à espresso", "Macchina per espresso"), L(
            "Encha o reservatório atrás da máquina, coloque uma cápsula e aperte o botão da xícara pequena. Deixamos 10 cápsulas de cortesia.",
            "Fill the water tank at the back, insert a capsule and press the small-cup button. We've left 10 complimentary capsules.",
            "Llena el depósito de atrás, pon una cápsula y pulsa el botón de taza pequeña. Te dejamos 10 cápsulas de cortesía.",
            "Remplissez le réservoir à l'arrière, insérez une capsule et appuyez sur le bouton petite tasse. 10 capsules offertes.",
            "Riempi il serbatoio sul retro, inserisci una capsula e premi il tasto tazzina. Ti abbiamo lasciato 10 capsule in omaggio.",
        ), image=px(34642456, 1000)),
        item(3, L("Churrasqueira", "Barbecue", "Parrilla", "Barbecue", "Barbecue"), L(
            "Na varanda dos fundos. Carvão e acendedor no depósito ao lado. Depois de usar, espere esfriar e jogue as cinzas no balde de metal.",
            "On the back veranda. Charcoal and firelighters in the storeroom next to it. After use, let it cool and empty the ashes into the metal bucket.",
            "En la terraza trasera. Carbón y encendedor en el depósito de al lado. Después de usarla, deja enfriar y echa la ceniza en el cubo de metal.",
            "Sur la véranda arrière. Charbon et allume-feu dans la remise à côté. Après usage, laissez refroidir et videz les cendres dans le seau en métal.",
            "Sulla veranda sul retro. Carbone e accendifuoco nel ripostiglio accanto. Dopo l'uso lascia raffreddare e svuota la cenere nel secchio di metallo.",
        ), image=px(9473201, 1000)),
    ]))
    S.append(section("trash", next(p), T["trash"], L(
        "A coleta passa às **terças, quintas e sábados pela manhã**. Coloque os sacos no cesto alto em frente ao portão.\n\n- Recicláveis no saco azul\n- Restos de comida no saco preto",
        "Collection is on **Tuesday, Thursday and Saturday mornings**. Put the bags in the raised basket in front of the gate.\n\n- Recyclables in the blue bag\n- Food waste in the black bag",
        "La recogida pasa **martes, jueves y sábados por la mañana**. Deja las bolsas en el cesto alto frente al portón.\n\n- Reciclables en la bolsa azul\n- Restos de comida en la bolsa negra",
        "Le ramassage a lieu **mardi, jeudi et samedi matin**. Déposez les sacs dans le panier surélevé devant le portail.\n\n- Recyclables dans le sac bleu\n- Déchets alimentaires dans le sac noir",
        "La raccolta passa **martedì, giovedì e sabato mattina**. Metti i sacchi nel cesto rialzato davanti al cancello.\n\n- Riciclabili nel sacco blu\n- Avanzi di cibo nel sacco nero",
    )))
    S.append(section("rules", next(p), T["rules"], L(
        "- Máximo de 8 hóspedes; festas e eventos não são permitidos\n- Silêncio das 22h às 8h (respeite os vizinhos)\n- Proibido fumar dentro da casa\n- Tire a areia dos pés no chuveirinho da entrada",
        "- Maximum 8 guests; no parties or events\n- Quiet hours 10 pm–8 am (please respect the neighbours)\n- No smoking indoors\n- Rinse the sand off your feet at the outdoor shower by the entrance",
        "- Máximo 8 huéspedes; no se permiten fiestas ni eventos\n- Silencio de 22 a 8 h (respeta a los vecinos)\n- Prohibido fumar dentro de la casa\n- Quítate la arena en la ducha de la entrada",
        "- 8 personnes maximum ; fêtes et événements interdits\n- Silence de 22h à 8h (respectez les voisins)\n- Interdit de fumer à l'intérieur\n- Rincez le sable de vos pieds à la douche de l'entrée",
        "- Massimo 8 ospiti; feste ed eventi non ammessi\n- Silenzio dalle 22 alle 8 (rispetta i vicini)\n- Vietato fumare in casa\n- Togli la sabbia dai piedi alla doccetta dell'ingresso",
    )))
    S.append(section("restaurants", next(p), T["eat"], L(
        "Tudo a até 10 minutos a pé.", "All within a 10-minute walk.", "Todo a menos de 10 minutos a pie.",
        "Tout à moins de 10 minutes à pied.", "Tutto a meno di 10 minuti a piedi.",
    ), items=places(["lasmarias", "brisa", "janjao", "ono"], EAT, "Icaraí de Amontada - CE")))
    S.append(section("things_to_do", next(p), T["todo"], L(
        "Não deixe de ver o pôr do sol na praia, em frente à vila.",
        "Don't miss the sunset on the beach in front of the village.",
        "No te pierdas la puesta de sol en la playa, frente al pueblo.",
        "Ne manquez pas le coucher de soleil sur la plage, face au village.",
        "Non perderti il tramonto sulla spiaggia davanti al paese.",
    ), image=px(19059869), items=places(["bluekite", "bike", "nenem"], TODO, "Icaraí de Amontada - CE")))
    S.append(section("useful_phones", next(p), T["phones"], items=phones([])))
    S.append(section("host", next(p), T["host_casa"], L(
        "Sou a Marina e moro na vila. Me chame pelo WhatsApp para qualquer coisa, das 7h às 22h.",
        "I'm Marina and I live in the village. Message me on WhatsApp for anything, 7 am–10 pm.",
        "Soy Marina y vivo en el pueblo. Escríbeme por WhatsApp para lo que necesites, de 7 a 22 h.",
        "Je suis Marina et j'habite au village. Écrivez-moi sur WhatsApp pour tout, de 7h à 22h.",
        "Sono Marina e vivo in paese. Scrivimi su WhatsApp per qualsiasi cosa, dalle 7 alle 22.",
    )))
    S.append(section("checkout", next(p), T["checkout"], L(
        "- Deixe a louça lavada e o lixo no cesto em frente ao portão\n- Desligue os ar-condicionados e feche as janelas\n- Ative o alarme e guarde a chave no cofre do portão",
        "- Wash the dishes and leave the trash in the basket by the gate\n- Turn off the air conditioners and close the windows\n- Set the alarm and put the key back in the lockbox",
        "- Deja la vajilla lavada y la basura en el cesto frente al portón\n- Apaga los aires acondicionados y cierra las ventanas\n- Activa la alarma y guarda la llave en la caja del portón",
        "- Lavez la vaisselle et déposez les déchets dans le panier devant le portail\n- Éteignez les climatiseurs et fermez les fenêtres\n- Activez l'alarme et remettez la clé dans la boîte à code",
        "- Lava i piatti e lascia la spazzatura nel cesto davanti al cancello\n- Spegni i condizionatori e chiudi le finestre\n- Attiva l'allarme e rimetti la chiave nella cassetta",
    ), data={"time": "até as 10h"}))
    return {
        "name": "Casa Maré Alta", "cover_url": px(2300959, 2000), "address": "Icaraí de Amontada, Amontada - CE",
        "contact": {}, "subtitle": L("A 80 metros do mar, em Icaraizinho.", "80 metres from the sea, in Icaraizinho.",
                                     "A 80 metros del mar, en Icaraizinho.", "À 80 mètres de la mer, à Icaraizinho.",
                                     "A 80 metri dal mare, a Icaraizinho."),
        "sections": S,
    }

CASA = {
    "email": "casa.demo@welkit.app",
    "company": {
        "name": "Maré Alta Casas de Temporada (demo)",
        "logo_url": f"{BASE}/demo/logo-mare-alta.png",
        "primary_color": "#B3541E", "secondary_color": "#FFF6EA", "accent_color": "#1C6E8C",
        "contact": {"name": "Marina (anfitriã)", "whatsapp": "+55 88 99999-0200", "email": "marina@marealta.demo"},
        "plan_key": "solo", "modality": "online",
    },
    "guides": [dict(slug="casa-mare-alta", **casa_guide())],
}

# ---------------------------------------------------------------- SQL

def q(v):
    if v is None:
        return "null"
    if isinstance(v, (dict, list)):
        return "'" + json.dumps(v, ensure_ascii=False).replace("'", "''") + "'::jsonb"
    return "'" + str(v).replace("'", "''") + "'"

PASSWORD = "Demo@Welkit2026"

def account_sql(acc):
    uid, cid = str(uuid.uuid4()), str(uuid.uuid4())
    c = acc["company"]
    out = [f"-- {c['name']}"]
    out.append(f"""insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, recovery_token,
  email_change_token_new, email_change, email_change_token_current, reauthentication_token, phone_change, phone_change_token)
values ('00000000-0000-0000-0000-000000000000', '{uid}', 'authenticated', 'authenticated', {q(acc['email'])},
  extensions.crypt({q(PASSWORD)}, extensions.gen_salt('bf')), now(),
  '{{"provider":"email","providers":["email"]}}'::jsonb, {q({"full_name": "Demo Welkit", "company_name": c['name'], "welkit_signup": "true", "welkit_demo": "true"})},
  now(), now(), '', '', '', '', '', '', '', '');""")
    out.append(f"""insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
values (gen_random_uuid(), '{uid}', '{uid}', {q({"sub": uid, "email": acc['email'], "email_verified": True})}, 'email', now(), now(), now());""")
    out.append(f"""insert into public.welkit_companies (id, name, logo_url, primary_color, secondary_color, accent_color, contact,
  trial_ends_at, plan_key, modality, subscription_status)
values ('{cid}', {q(c['name'])}, {q(c['logo_url'])}, {q(c['primary_color'])}, {q(c['secondary_color'])}, {q(c['accent_color'])},
  {q(c['contact'])}, now() + interval '3650 days', {q(c['plan_key'])}, {q(c['modality'])}, 'active');""")
    out.append(f"insert into public.welkit_company_members (company_id, user_id, role) values ('{cid}', '{uid}', 'owner');")
    for g in acc["guides"]:
        gid = str(uuid.uuid4())
        meta = {l: "manual" for l in LOC if l != "pt"}
        out.append(f"""insert into public.welkit_guides (id, company_id, slug, name, status, cover_url, show_logo, show_cover_photo,
  use_company_colors, contact, address, default_locale, content, translation_meta)
values ('{gid}', '{cid}', {q(g['slug'])}, {q(g['name'])}, 'published', {q(g['cover_url'])}, true, true, true,
  {q(g['contact'])}, {q(g['address'])}, 'pt', {q({l: {"subtitle": g['subtitle'][l]} for l in LOC})}, {q(meta)});""")
        for s in g["sections"]:
            from_def_icon = s["icon"]
            out.append(f"""insert into public.welkit_guide_sections (id, guide_id, kind, position, icon, visible, image_url, data, content, translation_meta)
values ('{s['id']}', '{gid}', {q(s['kind'])}, {s['position']}, {q(from_def_icon)}, true, {q(s['image_url'])}, {q(s['data'])}, {q(s['content'])}, {q(meta)});""")
            for it in s["items"]:
                out.append(f"""insert into public.welkit_section_items (id, section_id, position, image_url, phone, url, address, content, translation_meta)
values ('{it['id']}', '{s['id']}', {it['position']}, {q(it['image_url'])}, {q(it['phone'])}, {q(it['url'])}, {q(it['address'])}, {q(it['content'])}, {q(meta)});""")
    return "\n".join(out)

if __name__ == "__main__":
    sql = ["begin;", "set local welkit.billing = 'on';", account_sql(HOTEL), account_sql(CASA), "commit;"]
    open("demo.sql", "w").write("\n\n".join(sql))
    print("ok", sum(len(g["sections"]) for a in (HOTEL, CASA) for g in a["guides"]), "seções")
