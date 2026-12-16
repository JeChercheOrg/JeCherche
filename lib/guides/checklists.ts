import type { Guide } from "./types";

export const checklists: readonly Guide[] = [
  {
    slug: "acheter-console-occasion",
    title: "Acheter une console d’occasion : de l’annonce au test en jeu",
    description: "Vérifier la version de la console, les manettes, les jeux, les comptes et les branchements avant de payer.",
    updatedOn: "2026-12-16",
    search: { query: "console", label: "Voir les demandes qui mentionnent une console" },
    intro: "Une console qui affiche son écran d’accueil n’a pas encore prouvé qu’elle fait ce que vous voulez. Si vous achetez pour utiliser vos jeux sur disque, jouer à deux ou emporter la console en voyage, choisissez d’abord le test qui correspond à cet usage. Il s’agit d’organiser un rendez-vous court mais révélateur, pas de prétendre diagnostiquer chaque composant ni de juger la machine sur une seule photo.",
    sections: [
      {
        title: "Identifier la version exacte avant de comparer",
        paragraphs: [
          "Demandez le modèle et une photo où le type de console apparaît sans ambiguïté. Distinguez la version dotée d’un lecteur de celle qui en est dépourvue, ainsi que l’espace de stockage d’origine et les extensions annoncées. Pour certaines familles, le nom commercial ne précise pas ce que contient l’exemplaire. Si vous comptez utiliser un accessoire existant, vérifiez sa compatibilité avec cette version auprès de son fabricant plutôt que de vous fier à la forme du boîtier.",
          "Demandez ce qui part effectivement avec : alimentation, câble vidéo, manette, câble de charge, socle, voire carte de stockage. Ne supposez pas que tout ce qui apparaît sur la photo est compris. Pour une console portable, demandez si elle est vendue avec le matériel prévu pour la brancher à un écran, lorsque ce mode est important pour vous et pris en charge par le modèle.",
        ],
      },
      {
        title: "Faire démarrer la console, puis lancer un jeu",
        paragraphs: [
          "Convenez d’un test de démarrage depuis une console éteinte. Emportez uniquement un jeu ou câble que vous savez compatible et dont l’utilisation a été acceptée. Vérifiez que le signal arrive sur l’écran, que les ports nécessaires assurent leur fonction et que les menus répondent normalement. Si le lecteur compte, faites lancer un disque en bon état ; le bruit d’insertion à lui seul ne montre pas que la console lit une partie jouable.",
          "Jouez quelques minutes plutôt que de regarder uniquement un écran fixe. Tendez l’oreille si un bruit irrégulier accompagne un arrêt ou une perte de signal, sans considérer qu’un ventilateur audible révèle à lui seul une panne. Si un problème apparaît, un second câble ou écran connu peut aider à distinguer un souci de branchement d’un souci de console. Si personne ne dispose du matériel nécessaire, classez la sortie vidéo comme non vérifiée.",
        ],
        example: {
          title: "L’essai qui compte quand on joue à deux",
          paragraphs: [
            "Demandez si vous pouvez essayer les deux manettes dans la même partie ou dans un menu qui reçoit les entrées des deux. Pour chacune, relâchez les sticks et regardez si le curseur ou le personnage se déplace sans action. Puis testez les gâchettes, les boutons et la liaison sans fil si elle est annoncée. Si une seule manette pose problème, ne concluez pas directement que la console est en cause : notez l’accessoire à remplacer dans votre calcul.",
          ],
        },
      },
      {
        title: "Inspecter l’usure selon le format",
        paragraphs: [
          "Sur une portable, regardez la dalle avec des fonds clairs puis sombres, si le menu ou un jeu le permet. Cherchez une zone qui gêne réellement le jeu, essayez les commandes intégrées et l’écran tactile s’il existe. Débranchez brièvement le chargeur pendant l’essai normal : vous saurez si l’appareil fonctionne sur batterie, mais pas combien d’heures il tiendra. Pour l’autonomie, demandez des observations d’usage et gardez une marge si elles manquent.",
          "Sur les modèles de salon, jetez un œil aux prises et aux grilles sans démonter la machine. Une prise difficile à utiliser mérite un essai du câble concerné, sans forcer. Un boîtier marqué peut rester parfaitement utilisable ; un écran qui clignote ou un port indispensable instable change davantage la décision qu’une rayure. Si le boîtier ou l’alimentation paraît endommagé au point de rendre l’essai douteux, ne le mettez pas sous tension.",
        ],
      },
      {
        title: "Distinguer ce que vous achetez de ce que vous ne contrôlez pas",
        paragraphs: [
          "Un jeu lancé devant vous n’est pas forcément transmis avec la console. Demandez quels jeux sont fournis sur support physique et ne valorisez pas comme acquis un accès numérique qui dépend du compte du vendeur. Vérifiez les règles du service concerné si le vendeur affirme qu’un accès est transférable. N’acceptez pas de conserver ses identifiants, et ne lui confiez pas les vôtres pour prouver qu’une connexion fonctionne.",
          "Si la connexion au réseau ou l’accès à une boutique est indispensable à votre usage, prévoyez une vérification correspondante avec l’accord du vendeur ; une partie hors ligne ne démontre pas cet accès. Prévoyez aussi la dissociation des comptes et la réinitialisation selon le modèle, avec le vendeur et sans supprimer ses données sans accord. Vérifiez que l’écran de configuration attendu apparaît avant de terminer la transaction si cet état fait partie de l’accord.",
        ],
      },
      {
        title: "Rédiger la demande autour d’un test et d’un lot précis",
        paragraphs: [
          "Votre demande peut tenir en trois éléments : la version compatible avec vos jeux, le nombre de manettes fonctionnelles et le mode de remise qui permet l’essai. Mentionnez la fonction non négociable, comme la lecture de disques ou une charge portable stable. Dans les réponses, demandez les accessoires inclus et les défauts connus, puis apportez le matériel d’essai compatible convenu.",
          "Décidez du prix avec ce qu’il reste à ajouter, plutôt qu’en comptant les accessoires en photo. Un lot dont le lecteur n’a pas pu être testé n’est pas équivalent à un lot vérifié pour qui possède des jeux sur disque. Si la fonction essentielle manque ou si l’état du compte ne peut pas être clarifié, vous n’êtes pas obligé de convertir l’incertitude en remise : cherchez un autre exemplaire.",
        ],
      },
    ],
  },
  {
    slug: "acheter-lave-linge-occasion",
    title: "Acheter un lave-linge d’occasion : essai, installation et transport",
    description: "Contrôler la machine en fonctionnement, mesurer son emplacement et prévoir le démontage, le transport et la remise en service.",
    updatedOn: "2026-12-16",
    search: { query: "lave-linge", label: "Voir les demandes qui mentionnent un lave-linge" },
    intro: "Pour un lave-linge d’occasion, il faut acheter deux choses en même temps : une machine qui lave et une machine qui peut arriver jusqu’à sa place sans problème. Vérifier l’une ne dit rien sur l’autre. Avant de partir, assurez-vous que l’appareil pourra être essayé chez le vendeur, que les dimensions seront utiles chez vous et que vous pourrez transporter ce modèle dans les conditions prévues par sa notice.",
    sections: [
      {
        title: "Mesurer la place utilisable, pas seulement la niche",
        paragraphs: [
          "Prenez les dimensions à l’endroit le plus étroit de l’emplacement. En profondeur, pensez à ce qui dépasse et à l’espace nécessaire aux raccordements sans écraser les tuyaux. Vérifiez le sens et l’amplitude d’ouverture de la porte, ou le dégagement au-dessus pour un chargement par le haut. Référez-vous à la notice du modèle pour les distances et raccordements requis ; deux appareils annoncés à la même largeur peuvent ne pas s’installer pareil.",
          "Mesurez aussi le chemin de livraison : cage d’escalier, palier où il faut tourner, porte d’ascenseur et seuil d’entrée. Identifiez l’arrivée d’eau, l’évacuation et la prise adaptées avant d’accepter la machine. En cas de doute sur l’installation, faites confirmer la faisabilité par un professionnel. Une machine qui rentre dans la pièce mais qui force sur le tuyau d’évacuation ou empêche de retirer un filtre ne constitue pas un bon achat.",
        ],
      },
      {
        title: "Demander un essai pendant que les raccordements sont en place",
        paragraphs: [
          "Demandez si la machine est encore installée et si vous pourrez observer un programme court compatible avec ce que vous testez. Un affichage allumé ne montre pas que l’eau arrive, que la vidange se fait ou que le tambour peut essorer. Avec l’accord du vendeur, prévoyez un essai conforme à la notice et regardez ce qui se passe lors du remplissage, de la vidange et de l’essorage si le programme les inclut.",
          "Regardez sous et autour de la machine sans la déplacer en marche. Cherchez des gouttes visibles au raccord, près de la porte ou sous l’appareil et notez les messages affichés. Un essai court ne couvre pas forcément le chauffage de l’eau ni tous les programmes. S’il manque une étape dont vous dépendez, décrivez-la comme non testée au lieu de déclarer la machine entièrement vérifiée. N’essayez pas de mettre en route un appareil visiblement endommagé.",
        ],
        example: {
          title: "Quand la machine est déjà débranchée",
          paragraphs: [
            "Vous pouvez contrôler l’étiquette, les dimensions, l’état des flexibles et vérifier à l’arrêt que le hublot ferme normalement. Demandez pourquoi la machine a été déposée et si une démonstration récente existe. Même si la réponse paraît cohérente, elle ne remplace pas l’essai de cet exemplaire. Si vous devez payer pour faire venir un autre appareil en cas de panne, intégrez ce risque à la décision ou préférez une machine encore raccordée.",
          ],
        },
      },
      {
        title: "Vérifier les zones qui posent problème au quotidien",
        paragraphs: [
          "Sur un appareil arrêté, observez le joint de porte, la fermeture et la poignée. Une trace de lessive n’a pas le même effet qu’un joint fendu ou une poignée qui ne verrouille pas correctement. Porte ouverte et appareil à l’arrêt, observez le tambour sans ouvrir le carter. Si quelque chose frotte ou si un bruit remarqué pendant l’essai vous inquiète, ne remplacez pas ce constat par un diagnostic de panne inventé : demandez un avis ou renoncez.",
          "Relevez la référence et demandez ce qui a été changé ainsi que la raison de la vente. Une facture d’intervention, débarrassée des coordonnées personnelles si elle vous est montrée, est plus utile qu’un « révisé » sans détails. Vérifiez la disponibilité et le coût d’une pièce que vous savez devoir remplacer. N’achetez pas en partant du principe qu’un joint, un flexible ou une poignée se change à peu de frais pour tous les modèles.",
        ],
      },
      {
        title: "Organiser la manutention avant de débrancher",
        paragraphs: [
          "Consultez la notice pour les opérations de dépose, la présence de brides de transport et la position autorisée dans le véhicule. Demandez si les éléments de calage du fabricant sont encore disponibles. Ne déplacez pas l’appareil tant qu’il est branché ou raccordé. Si la dépose, la vidange du reste d’eau ou la remise en place des brides dépasse vos compétences, convenez d’une aide ou d’un transport adapté avant de payer.",
          "Vérifiez que le véhicule permet l’arrimage et que l’équipe qui va porter l’appareil peut franchir les passages prévus. À l’arrivée, relisez la procédure d’installation, notamment le retrait des éléments de transport avant la mise en service. Ne lancez pas un cycle tant que l’installation n’est pas conforme. Lors de la première utilisation surveillée, une fuite ou un bruit préoccupant justifie d’arrêter l’essai dans les conditions indiquées par la notice.",
        ],
      },
      {
        title: "Écrire une demande qui filtre les mauvaises remises",
        paragraphs: [
          "Précisez le type de chargement accepté, les dimensions contraignantes, la possibilité d’un essai raccordé et le secteur où le retrait est possible. Demandez la référence, les accessoires inclus, l’état des raccords et si l’appareil doit être descendu par un escalier. Un vendeur peut confirmer ces détails avant que vous réserviez un véhicule ou demandiez de l’aide.",
          "Reprenez ensuite le budget avec le transport et les éventuels raccords ou prestations nécessaires. Ne payez pas comme pour un appareil fonctionnel et prêt à installer si l’essai et l’installation restent des inconnues. La conclusion utile peut être « cette machine est bonne mais ne passera pas chez moi » : c’est exactement le type de refus que ce guide permet de faire avant de déplacer un objet lourd.",
        ],
      },
    ],
  },
  {
    slug: "acheter-velo-ville-occasion",
    title: "Choisir un vélo de ville d’occasion pour ses vrais trajets",
    description: "Contrôler la taille, les points d’usure et le comportement d’un vélo de ville mécanique avant de conclure l’achat.",
    updatedOn: "2026-12-16",
    search: { query: "vélo", label: "Voir les demandes qui mentionnent un vélo" },
    intro: "Un vélo de ville d’occasion doit d’abord vous convenir sur votre trajet, pas seulement entrer dans votre budget. Une taille inadaptée ou une remise en état des freins change le choix, même si les photos sont flatteuses. Ce guide concerne un vélo mécanique. Pour un vélo électrique, il faudrait ajouter des contrôles propres à l’assistance, au chargeur et à la batterie, que cette liste ne couvre pas.",
    sections: [
      {
        title: "Partir de la côte, du rangement et de ce que vous transportez",
        paragraphs: [
          "Décrivez le quotidien : pente au retour, pavés, bagage, escalier d’accès au logement ou emplacement de stationnement étroit. Si vous devez porter le vélo, demandez à pouvoir le soulever à l’arrêt. Si vous transportez un sac, vérifiez que le porte-bagage est adapté à sa fixation et à sa charge selon les indications du matériel concerné. N’évaluez pas un vélo uniquement sur une rue plate, sans le poids ni la posture que vous aurez en semaine.",
          "Demandez la taille indiquée sur le cadre et, si elle existe, la grille de tailles du modèle. La lettre annoncée n’est qu’une piste. Lors de l’essai, vous devez pouvoir monter et descendre sans retenir votre équilibre de justesse, attraper les commandes sans vous étirer et tourner le guidon normalement. La selle peut se régler dans les limites prévues, mais pousser un réglage au-delà de son repère ne transforme pas un cadre inadapté en bon achat.",
        ],
      },
      {
        title: "Regarder en priorité ce qui interdit un essai",
        paragraphs: [
          "À la lumière du jour, regardez le cadre et la fourche, en particulier autour des raccords et zones qui auraient pu prendre un choc. Interrogez le vendeur si vous voyez une déformation ou une marque inhabituelle. Une inspection visuelle n’exclut pas les dommages, surtout après une chute ; si le cadre ou la fourche vous paraît douteux, ne partez pas rouler pour voir. Demandez un avis professionnel ou écartez le vélo.",
          "Faites vérifier les roues et les freins à l’arrêt avant de monter. Serrez chaque levier séparément en poussant doucement le vélo à pied : le frein correspondant doit retenir la roue et les commandes ne devraient pas paraître hors service. Un contrôle à pied ne garantit pas la qualité du freinage sous charge. Ne faites pas d’essai roulant si un pneu est endommagé, une roue mal fixée ou le freinage incertain.",
        ],
      },
      {
        title: "Faire un court parcours qui répond à une question",
        paragraphs: [
          "Avec l’accord du vendeur, commencez sur une zone calme, dégagée et autorisée. Roulez à faible allure, passez quelques rapports en pédalant doucement et essayez un ralentissement contrôlé sur une surface stable. Observez si vous arrivez à repartir facilement, si les commandes sont accessibles et si la chaîne saute quand vous pédalez normalement. En cas de comportement gênant, arrêtez l’essai : son objectif est de décider, pas de mettre le vélo à l’épreuve.",
          "Si possible, essayez une pente petite et sûre pour savoir si les rapports couvrent votre usage ; sinon, gardez cette question ouverte. Vérifiez l’éclairage lorsqu’il fait partie du vélo, sans attendre la nuit, et regardez les garde-boue ou le porte-bagage pour repérer les fixations visiblement desserrées. Une pièce qui vibre au roulage peut être un détail, mais distinguez-le d’une roue, d’un frein ou d’une direction dont le comportement vous inquiète.",
        ],
        example: {
          title: "Le vélo plat n’est pas forcément le vélo du retour",
          paragraphs: [
            "Votre trajet comporte une montée après deux feux. Le vélo vous paraît agréable au premier tour, mais vous ne savez pas repartir facilement dans une petite côte. Avant de retenir le modèle parce qu’il est léger, vérifiez qu’un rapport facile est accessible et que la position vous permet de redémarrer sans zigzaguer. Si l’essai ne permet pas de répondre sans vous mettre en difficulté, cherchez un autre créneau ou un autre exemplaire.",
          ],
        },
      },
      {
        title: "Mettre un coût sur l’usure sans prétendre faire une révision",
        paragraphs: [
          "Regardez la surface et les flancs des pneus, la corrosion apparente de la chaîne et les éléments qui semblent manquer. Demandez quand la dernière révision a été faite et quelles pièces ont effectivement été remplacées. Un vélo stocké longtemps peut nécessiter un contrôle même s’il paraît propre. Si vous ne savez pas évaluer la transmission ou les freins, demandez à un atelier le périmètre et le coût d’un contrôle avant d’ajouter une somme arbitraire au budget.",
          "Avant le paiement, demandez les éléments de provenance disponibles et vérifiez les démarches liées à l’identification du vélo auprès du service concerné, le cas échéant. N’interprétez pas une photo de facture comme une garantie de propriété. Assurez-vous que les accessoires compris, par exemple la clé d’un antivol fixé au cadre, peuvent être remis avec le vélo et que l’objet correspond à celui dont vous avez discuté.",
        ],
      },
      {
        title: "Publier avec un usage et une condition d’essai",
        paragraphs: [
          "Décrivez vos trajets et le type de cadre qui vous convient plutôt que d’énumérer des noms de marques. Indiquez une taille déjà essayée si vous la connaissez, le secteur où vous pouvez vous déplacer et la nécessité d’un essai calme. Demandez la référence, la taille et l’état connu des pneus, des freins et de la transmission avant de prévoir un rendez-vous.",
          "Une fois une offre retenue, additionnez le coût du vélo, de l’entretien immédiat et de l’équipement nécessaire à votre propre usage. Faites la différence entre un défaut esthétique que vous acceptez et une intervention qui conditionne votre premier trajet. Ce calcul, ajouté au ressenti sur la taille, vous aidera plus qu’un jugement général comme « peu roulé ».",
        ],
      },
    ],
  },
  {
    slug: "acheter-meuble-occasion",
    title: "Acheter un meuble d’occasion qui passe la porte et tient en place",
    description: "Relever les bonnes dimensions, distinguer les défauts de structure des marques d’usage et préparer un enlèvement sans surprise.",
    updatedOn: "2026-12-16",
    search: { query: "meuble", label: "Voir les demandes qui mentionnent un meuble" },
    intro: "La photo d’un meuble résout rarement les deux questions les plus gênantes : est-ce qu’il passera dans l’escalier, et est-ce qu’il restera solide après le transport ? Pour une commode, une table ou une armoire, il vaut mieux séparer trois mesures : la place dans la pièce, le passage le plus contraignant et l’encombrement de la plus grande pièce à déplacer. Le reste de la vérification consiste à regarder où passent les efforts, pas seulement où sont les rayures.",
    sections: [
      {
        title: "Mesurer la place, puis le passage avec les obstacles en place",
        paragraphs: [
          "Chez vous, mesurez l’emplacement au sol puis à la hauteur du meuble. Une plinthe, un radiateur, un interrupteur ou une porte qui s’ouvre peuvent réduire l’espace disponible. Une commode profonde pose aussi la question du tiroir ouvert : mesurez le recul que vous devez garder pour l’utiliser. Demandez les dimensions hors tout, poignées et pieds compris, ou les deux mesures si ces éléments se retirent.",
          "Faites ensuite le trajet inverse depuis la pièce. Notez la largeur utile entre les butées des portes, les virages, les rampes et la hauteur au-dessus des marches. Un virage n’est pas réductible à la largeur d’une porte : il faut de la place pour faire pivoter le meuble en gardant une prise. Pour un meuble volumineux, demandez aussi les passages chez le vendeur et comparez la plus grande pièce transportée, pas la seule largeur du meuble vu de face.",
        ],
        example: {
          title: "Faire un gabarit pour un plateau encombrant",
          paragraphs: [
            "Si les pieds d’une table sont démontables, relevez longueur, largeur et épaisseur du plateau seul. Avant de vous engager, reproduisez son rectangle avec de grands cartons rigidifiés ou un cadre léger et présentez-le au virage délicat. Le gabarit est plus facile à manipuler que le vrai plateau : gardez donc une marge pour le poids, les protections et la prise des mains. Il sert surtout à détecter un passage manifestement impossible.",
          ],
        },
      },
      {
        title: "Regarder les assemblages plutôt que se fier à la façade",
        paragraphs: [
          "Demandez une photo de l’arrière, du dessous ou des zones où les pieds rejoignent le meuble, sans demander à la personne de le basculer seule. Sur place et à vide, ouvrez portes et tiroirs sans forcer. Attention à ne pas faire basculer un meuble qui doit être ancré. Un tiroir qui accroche à un endroit précis vous invite à regarder sa glissière et le fond du meuble, alors qu’une porte un peu désalignée peut avoir une cause différente. Ne diagnostiquez pas à distance ce que la photo ne montre pas.",
          "Écartez les gros désordres si vous n’achetez pas un projet de restauration : fixation arrachée, panneau gonflé autour d’un assemblage ou piètement qui paraît instable. Une éraflure sur le plateau est un défaut différent. Si vous comptez poncer ou repeindre, demandez de quelle surface il s’agit : une finition mince ou un placage ne se travaille pas nécessairement comme du bois massif. Mieux vaut prévoir de laisser une marque que d’acheter un meuble en misant sur une réparation incertaine.",
        ],
      },
      {
        title: "Être clair sur le démontage et l’état à l’enlèvement",
        paragraphs: [
          "Demandez si le meuble peut être démonté d’après sa notice ou s’il est assemblé de façon permanente. Regardez s’il manque déjà des vis, chevilles, taquets ou éléments de fixation, et accordez-vous sur la personne qui le démontera. Lorsque c’est possible, inspectez-le monté avant de le réduire en panneaux ; un meuble prêt à partir en pièces ne vous permet pas de vérifier les portes ou l’équerrage de la même façon.",
          "Photographiez les assemblages avec l’accord du vendeur et rangez les fixations par zone. Protégez les coins et les surfaces fragiles. Vérifiez la charge et les moyens d’arrimage du véhicule, et prévoyez de l’aide si le meuble ne se manipule pas en sécurité. Chez vous, respectez les instructions de remontage et d’ancrage du fabricant lorsqu’elles existent. Si un modèle doit être fixé et que vous ne savez pas si le mur convient, ne comptez pas sur la seule stabilité apparente du meuble vide.",
        ],
      },
      {
        title: "Se réserver le droit de refuser un défaut non visible en photo",
        paragraphs: [
          "La photo ne montre ni toutes les odeurs ni tous les signes d’humidité. Lors de la visite, demandez où le meuble était stocké et regardez les surfaces en contact avec le sol. Pour un meuble rembourré, examinez les coutures et les zones difficiles d’accès avant même d’envisager de l’introduire chez vous. En cas de doute sur une infestation ou un problème d’humidité que vous ne savez pas prendre en charge, ne vous engagez pas sur la promesse qu’un coup de nettoyage suffira.",
          "Ne dépensez pas davantage uniquement parce que le véhicule est réservé ou que des amis vous accompagnent. Si un défaut structurel ou logistique empêche l’usage prévu, l’achat reste un mauvais choix, même à prix réduit. Si le défaut est purement esthétique, vous pouvez accepter l’objet tant que vous avez décidé quelle finition ou quelle marque vous convient vraiment.",
        ],
      },
      {
        title: "Publier une demande à laquelle on peut répondre avec un mètre",
        paragraphs: [
          "Indiquez les trois dimensions maximales utiles, la fonction du meuble et la contrainte d’enlèvement. Demandez les dimensions de la plus grande pièce s’il se démonte, plus une photo de l’assemblage dont dépend le transport, par exemple sous un plateau. Si votre véhicule ne permet pas de porter un meuble monté, annoncez-le plutôt que d’improviser un démontage chez le vendeur.",
          "Une fois la réponse reçue, notez en une ligne ce que vous devrez vérifier avant de charger : « tiroirs utilisables, pieds démontables, plateau passe le palier ». Ajoutez au prix le trajet, les protections et l’intervention éventuelle pour l’installation. Si l’une des contraintes essentielles ne peut pas être confirmée, proposez une visite sans engagement ou poursuivez la recherche.",
        ],
      },
    ],
  },
];
