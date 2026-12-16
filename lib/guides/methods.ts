import type { Guide } from "./types";

export const methods: readonly Guide[] = [
  {
    slug: "trouver-objet-rare",
    title: "Trouver un objet rare sans acheter la mauvaise référence",
    description: "De la référence exacte aux variantes acceptables, une méthode pour retrouver une pièce, un modèle arrêté ou un objet difficile à nommer.",
    updatedOn: "2026-12-16",
    intro: "Votre lampe fonctionne encore, mais son abat-jour a cassé. Vous retrouvez la même silhouette en photo, jamais la bonne fixation. Ce qui bloque n’est pas forcément la rareté : vous cherchez peut-être avec les mots du catalogue alors que le vendeur décrit un objet trouvé dans un placard. La tâche consiste à rendre l’objet reconnaissable par quelqu’un qui ne connaît pas son nom, tout en sachant écarter les presque bonnes réponses.",
    sections: [
      {
        title: "Identifier le détail qui décide de la compatibilité",
        paragraphs: [
          "Partez de ce que vous avez sous les yeux : étiquette, marquage moulé, notice conservée avec la facture ou marquage sous le socle. Photographiez l’ensemble puis la zone qui vous intéresse. Transcrivez la référence telle qu’elle apparaît, avec son suffixe et ses séparateurs. Si deux inscriptions coexistent, notez où elles se trouvent : un numéro lu sur l’emballage ne désigne pas nécessairement la pièce que vous cherchez à remplacer.",
          "Pour un objet sans marque, décrivez d’abord son interface avec le reste : diamètre intérieur plutôt qu’extérieur pour un anneau qui s’emboîte, entraxe des fixations plutôt que largeur totale pour une poignée. Notez votre méthode de mesure et joignez si possible une photo avec une règle au même niveau que la pièce. Une dimension relevée sur un dessin en perspective ne vaut pas une mesure prise sur l’objet.",
        ],
      },
      {
        title: "Chercher à la fois comme un spécialiste et comme un vendeur",
        paragraphs: [
          "Faites une première recherche avec la référence complète, puis sans les espaces ou avec le nom de la gamme. Dans une deuxième passe, retirez les mots que seuls les connaisseurs emploient. Pour une poignée, essayez le type de meuble, la matière et la forme. Cherchez d’abord simplement, puis ajoutez un mot quand les résultats deviennent trop éloignés. Une requête très précise peut masquer l’unique annonce dont le titre est vague.",
          "Pensez aux ensembles. Si vous cherchez un accessoire, le vendeur peut le montrer sur une photo du lot sans le mentionner. Si vous repérez un ensemble, demandez si la pièce est vendue seule et à quelles conditions, sans supposer que le lot sera séparé. À l’inverse, si le lot entier est votre seule piste, fixez votre prix d’après ce que vous voulez vraiment garder, pas d’après une revente hypothétique du reste.",
        ],
        example: {
          title: "Exemple : retrouver le bon support",
          paragraphs: [
            "Vous cherchez le support mural d’une enceinte dont vous possédez encore un exemplaire. Commencez par la référence de l’enceinte, puis explorez des descriptions comme « fixation murale enceinte » ou un lot d’accessoires de la même gamme. Avant de conclure, demandez une photo de la face qui reçoit l’enceinte et mesurez la distance entre les points de fixation : une platine similaire vue de face peut être incompatible une fois retournée.",
          ],
        },
      },
      {
        title: "Écrire une demande que le propriétaire peut vérifier",
        paragraphs: [
          "Mettez en tête le nom simple de l’objet et la référence si elle est certaine. Faites ensuite une distinction visible entre ce qui doit correspondre et ce que vous acceptez de changer. Par exemple, la fixation doit être identique, la couleur est indifférente et quelques rayures ne gênent pas. Une photo de votre exemplaire aide si vous indiquez qu’elle sert de comparaison et ne représente pas ce que l’autre personne propose.",
          "Demandez une seule preuve décisive dans le premier échange : la photo de l’étiquette ou la mesure de l’axe, selon votre cas. Réservez les autres questions aux réponses plausibles. Si quelqu’un ne connaît pas le modèle, expliquez exactement comment relever la mesure. Indiquez aussi si vous vous déplacez ou acceptez un envoi et ne publiez ni adresse précise ni coordonnées visibles sur la photo de référence.",
        ],
      },
      {
        title: "Garder une solution de repli qui conserve l’usage",
        paragraphs: [
          "Si la recherche ne donne rien, reprenez vos invariants. Pour remettre un meuble en service, il est parfois plus simple de remplacer deux poignées assorties que de retrouver une poignée identique à la première. Pour une collection, l’original peut au contraire être l’objectif même de l’achat : une reproduction ne le remplace pas, même si elle convient visuellement. Donnez un budget différent aux deux cas au lieu de laisser l’impatience trancher.",
          "Avant de retenir une variante, dessinez le montage ou posez votre ancienne pièce à côté d’une photo cotée. Vérifiez qu’elle ne demande pas une modification irréversible ou dangereuse. Si une pièce contribue à la sécurité de l’objet, comme un dispositif de verrouillage, cherchez une référence dont la compatibilité est documentée ou demandez un avis qualifié plutôt que de faire un essai au jugé. Pour une pièce simplement décorative, prenez aussi une photo de sa face cachée : un rebord ou une patte peut gêner le montage sans se voir une fois en place.",
        ],
      },
      {
        title: "Se donner une date de décision plutôt qu’une enchère permanente",
        paragraphs: [
          "Consignez les variantes crédibles, les deux ou trois critères qui les éliminent et le coût complet, en comptant le transport ou les accessoires manquants. Choisissez un moment pour revoir la liste : selon votre besoin, il peut être logique d’attendre encore, de réparer l’existant ou d’accepter un autre modèle. L’absence de résultat ne prouve ni que la pièce est introuvable ni que la première offre vaut le prix demandé.",
          "Avant de dire oui, relisez la demande avec les preuves reçues. Si la compatibilité reste inconnue, ne la transformez pas mentalement en certitude sous prétexte que l’objet se voit rarement. Demandez la dernière mesure utile ou passez à la solution de repli. Vous pourrez alors reprendre la recherche plus tard sans avoir immobilisé le budget dans un objet presque adapté.",
        ],
      },
    ],
  },
  {
    slug: "budget-achat-occasion",
    title: "Fixer son budget d’occasion à partir du coût réel",
    description: "Comparer des objets équivalents, chiffrer les frais oubliés et calculer un prix maximal avant de répondre à une offre d’occasion.",
    updatedOn: "2026-12-16",
    intro: "Un appareil affiché moins cher qu’un autre n’est pas forcément le meilleur choix. Le premier peut nécessiter un trajet, un câble peu courant et une remise en état ; le second peut être déjà prêt à l’usage. Ce guide donne une façon de définir votre plafond, avec deux questions séparées : combien pouvez-vous engager, et qu’acceptez-vous de payer pour cet exemplaire compte tenu de ce qui reste à vérifier ?",
    sections: [
      {
        title: "Définir l’usage qui mérite la dépense",
        paragraphs: [
          "Notez deux ou trois tâches que l’objet doit accomplir. Pour un vélo urbain, ce peut être faire un trajet quotidien, monter un étage et porter un sac. Une option séduisante en photo, mais incompatible avec le rangement, ne vous rend pas le même service. En mettant l’usage par écrit, vous comparez des candidats qui résolvent le même problème, même si leurs marques ou leurs références diffèrent.",
          "Cherchez ensuite une alternative que vous pourriez réellement choisir : réparer ce que vous avez, emprunter ponctuellement, acheter une version précédente ou acheter neuf si elle existe toujours. Comparez les conditions concrètes, dont le délai et la possibilité de retour lorsque celle-ci est confirmée. Une alternative moins commode peut suffire si l’usage est ponctuel ; elle vous donne aussi un point d’arrêt si l’occasion s’approche du même coût.",
        ],
      },
      {
        title: "Lire des prix sans confondre annonce et vente",
        paragraphs: [
          "Relevez quelques annonces comparables : même version si c’est possible, état décrit et accessoires inclus. Notez la distance et la date de votre relevé. Écartez du calcul un lot dont vous ignorez la valeur du reste, ou une annonce qui ne dit pas si l’objet fonctionne. Un prix affiché est une demande du vendeur, pas le montant auquel une transaction s’est conclue. Une annonce disparue ne prouve pas davantage que l’objet s’est vendu à ce prix.",
          "Pour chaque écart notable, cherchez une explication observable. Une batterie remplacée n’a pas le même poids si le vendeur peut préciser quand et avec quelle pièce ou s’il dit seulement qu’elle est « comme neuve ». Si vous manquez de données, conservez plusieurs hypothèses plutôt que d’inventer une cote. L’objectif est de savoir si une offre mérite d’être étudiée, pas de calculer une moyenne à l’euro près. Dans vos notes, comparez les offres dans le même état d’usage : ajoutez aux exemplaires incomplets les achats qui leur permettraient de rendre le même service que les autres.",
        ],
      },
      {
        title: "Calculer votre plafond d’offre, frais compris",
        paragraphs: [
          "Listez ce que vous devrez payer pour que l’objet rende effectivement le service voulu : transport, pièce manquante, premier consommable, entretien nécessaire et, si vous ne pouvez pas le faire vous-même, intervention d’un professionnel. Les dépenses certaines et les risques probables ne sont pas la même chose. Si le risque est supportable, prévoyez une réserve ; si la panne potentielle compromet tout l’achat et ne peut pas être testée, partir est souvent plus simple que gonfler la réserve.",
          "Fixez un plafond total compatible avec vos moyens et retirez les coûts que vous ne versez pas au vendeur. Refaites le calcul si le mode de remise change. Pour un objet encombrant, comptez la location du véhicule ou le recours à un service de transport, pas seulement la distance. Si vous avez déjà la pièce ou l’outil requis, vérifiez sa compatibilité avant de mettre ce poste à zéro.",
        ],
        example: {
          title: "Exemple de calcul, sans estimation du marché",
          paragraphs: [
            "Supposons que vous ayez choisi un plafond total de 180 €. Dans cet exemple fictif, le trajet et le transport vous coûtent 20 €, l’accessoire indispensable 25 € et vous souhaitez garder 15 € pour un petit imprévu. Le maximum à proposer est donc de 120 €. Si le vendeur inclut finalement l’accessoire, votre plafond remonte à 145 €, mais vous n’êtes pas obligé de proposer ce montant. Le plafond est un garde-fou, pas le prix cible.",
          ],
        },
      },
      {
        title: "Négocier un écart concret plutôt qu’un rabais automatique",
        paragraphs: [
          "Si une annonce entre dans votre budget, demandez d’abord ce qui manque au diagnostic. Par exemple, un pied est-il absent ou seulement démonté ? Quand vous proposez un prix inférieur, expliquez brièvement quel élément change pour vous le coût total : du matériel à compléter, un trajet plus long ou un défaut déjà constaté. Évitez les comparaisons avec des annonces qui ne portent pas sur cette version.",
          "Convenez du montant avant de vous déplacer, sous réserve des vérifications annoncées. Sur place, si l’objet est conforme, ne fabriquez pas de motif de remise. Si un défaut nouveau apparaît, recalculez le coût à tête reposée ou renoncez. Le temps déjà passé à chercher n’améliore pas l’objet et ne justifie pas de dépasser le plafond que vous aviez fixé.",
        ],
      },
      {
        title: "Mettre à jour le budget au bon moment",
        paragraphs: [
          "Après plusieurs réponses inutilisables, reprenez la cause : fourchette trop basse pour cette version, rayon trop étroit, demande trop vague ou condition difficile à satisfaire. Changez une seule chose à la fois. Si une version moins équipée répond au besoin, élargir le modèle visé peut avoir plus de sens que relever le prix. Si l’état exigé est indispensable, attendez ou choisissez l’alternative plutôt que d’accepter un défaut qui la rend inutilisable.",
          "Gardez une note simple avec votre plafond total, les frais certains et les conditions qui justifieraient de le revoir. Elle sert au moment où l’on vous dit qu’un autre acheteur arrive. Une hausse fondée sur une preuve nouvelle, par exemple un accessoire vérifié que vous comptiez acheter, n’est pas la même décision qu’une hausse motivée par la peur de manquer l’offre.",
        ],
      },
    ],
  },
  {
    slug: "eviter-arnaques-petites-annonces",
    title: "Éviter les arnaques lors d’un achat entre particuliers",
    description: "Savoir ce qu’il faut vérifier avant le rendez-vous, l’envoi ou le paiement d’un achat trouvé sur un site de petites annonces.",
    updatedOn: "2026-12-16",
    intro: "Une offre intéressante se juge moins à la sympathie de l’échange qu’à ce qu’il vous reste possible de vérifier. Le bon réflexe n’est pas de deviner les intentions de la personne : c’est de découper la transaction en étapes et de ne pas faire de geste irréversible tant que l’étape précédente n’est pas claire. Cette méthode laisse une place aux vendeurs pressés ou mal équipés, sans vous obliger à acheter à l’aveugle.",
    sections: [
      {
        title: "Demander un élément observable, pas une promesse",
        paragraphs: [
          "Commencez par une question liée à l’objet : la photo d’un raccord, une mesure précise, le résultat d’un test simple. Demandez une photo de l’exemplaire plutôt que celle du fabricant. Un angle particulier ou une précision que seule la personne ayant l’objet sous les yeux peut relever est plus utile qu’un long récit sur son origine. Une photo, même récente, n’est toutefois pas une preuve suffisante de propriété ni de bon fonctionnement.",
          "Un prix bas, une annonce mal orthographiée ou un profil neuf ne suffit pas à diagnostiquer une arnaque. Comparez plutôt la réponse avec la demande : la personne répond-elle à la question, accepte-t-elle une vérification raisonnable, répète-t-elle un texte sans rapport ? Si elle ne peut pas faire le test, cherchez une autre manière de lever le doute. Sans alternative, vous pouvez cesser l’échange sans désigner qui que ce soit comme fraudeur.",
        ],
      },
      {
        title: "Revenir au service par une adresse que vous connaissez",
        paragraphs: [
          "Si un message prétend que vous devez « activer » un paiement, ouvrir une page de transporteur ou régler des frais pour débloquer la remise, ne suivez pas le lien reçu. Ouvrez le service par votre application habituelle ou depuis une adresse que vous saisissez vous-même. Cherchez la transaction ou le suivi dans cet espace. Si vous ne retrouvez rien, ne reprenez pas le parcours depuis le lien du message sous prétexte qu’il ressemble à la page d’origine.",
          "Ne communiquez ni code de validation, ni mot de passe, ni copie de carte bancaire pour confirmer un achat. Pour une demande publiée, évitez également les informations inutiles comme votre adresse complète ou votre emploi du temps. Si vous échangez ailleurs qu’en messagerie du site, gardez une trace des engagements de part et d’autre et ne supposez pas que le changement de canal laisse les mêmes possibilités de signalement.",
        ],
      },
      {
        title: "Préparer une remise qui laisse le temps de vérifier",
        paragraphs: [
          "Choisissez un lieu fréquenté et un horaire où vous pourrez inspecter l’objet sans vous presser. Si un appareil encombrant ne peut être testé que sur place, convenez du déroulement avant de partir et faites-vous accompagner si vous en ressentez le besoin. N’emportez pas plus d’argent que nécessaire. Reportez le rendez-vous si le lieu change au dernier moment et ne permet plus l’essai prévu.",
          "Sur place, comparez le modèle et l’état avec ce qui était convenu, puis faites le test qui correspond à votre usage. Si la boîte est scellée et que vous avez besoin de vérifier son contenu, expliquez-le avant le rendez-vous plutôt que de découvrir le désaccord au moment de payer. Ne comptez pas sur la possibilité d’un retour si rien ne l’établit. Une vérification refusée peut suffire à arrêter l’achat, quelle qu’en soit la raison.",
        ],
        example: {
          title: "Un scénario de rendez-vous à décliner",
          paragraphs: [
            "Une personne vous propose de tester une console à un endroit équipé. Juste avant, elle change le lieu pour un parking sans prise, demande un acompte et dit qu’elle installera la console plus tard si besoin. Vous ne pouvez plus relier l’objet payé à l’objet testé. Proposez un nouveau créneau qui permette la vérification ou déclinez ; la pression du moment ne remplace pas le test.",
          ],
        },
      },
      {
        title: "À distance, vérifier le cadre avant le montant",
        paragraphs: [
          "Mettez par écrit le contenu du colis, les frais, le mode d’envoi et l’adresse que vous acceptez d’utiliser. Si vous envisagez un moyen de paiement avec protection, lisez ses conditions auprès du prestataire : tous les modes, produits ou cas de litige ne sont pas nécessairement couverts. Ne prenez pas une capture d’écran pour une confirmation officielle. Si un suivi est fourni, vérifiez-le auprès du transporteur ; un numéro de suivi ne prouve ni le contenu ni l’état du colis.",
          "Si la seule option impose de payer d’avance sans contrôle du bien ni recours clairement établi, demandez-vous quelle perte vous pourriez accepter. Pour un objet coûteux, la remise testable ou une offre différente réduit souvent davantage le risque qu’une remise sur le prix. Convenez aussi d’un mode d’emballage adapté et signalez rapidement une anomalie au service concerné en suivant ses propres instructions.",
        ],
      },
      {
        title: "Si quelque chose a déjà été envoyé ou payé",
        paragraphs: [
          "Arrêtez les paiements supplémentaires et gardez les messages, références de transaction, coordonnées et preuves que vous avez déjà reçues. Contactez votre banque ou le prestataire de paiement par ses coordonnées officielles si des données bancaires ont été partagées ou si un paiement est en cause. Dites ce que vous avez réellement fait : ouvrir une page, saisir des données ou valider une opération ne sont pas la même chose. Si vous avez saisi un mot de passe sur une page douteuse, changez-le depuis le vrai service et ailleurs si vous l’aviez réutilisé.",
          "Signalez la situation au site concerné en donnant des faits : quelle demande vous a été faite, à quel moment et par quel canal. Ne publiez pas de données personnelles pour avertir d’autres personnes. Rien ne garantit la récupération d’un paiement ; évitez donc les interlocuteurs qui vous promettent de récupérer l’argent contre une nouvelle somme.",
        ],
      },
    ],
  },
  {
    slug: "rediger-demande-achat",
    title: "Rédiger une demande d’achat qui reçoit des réponses utiles",
    description: "Un titre précis, des critères vérifiables et un exemple de demande pour recevoir des propositions d’occasion exploitables.",
    updatedOn: "2026-12-16",
    intro: "Une bonne demande se lit du point de vue de la personne qui peut y répondre. En quelques lignes, elle doit comprendre si son objet correspond, si la remise est possible et quelle information vous envoyer. Il ne s’agit pas de recueillir le plus de messages : une proposition accompagnée des bonnes mesures vous fera gagner plus de temps que dix réponses qui vous obligent à répéter la même question.",
    sections: [
      {
        title: "Mettre l’objet et le critère discriminant dans le titre",
        paragraphs: [
          "Commencez par le nom courant de l’objet. Ajoutez la référence si vous n’acceptez qu’un modèle, ou le critère qu’une personne peut vérifier sans ouvrir la demande : largeur, capacité ou type de fixation. « Cherche table pliante, largeur maximale 80 cm » est plus exploitable que « Recherche urgente pour mon appartement ». Un titre doit rester lisible à la première lecture : gardez le détail du passage de porte ou des finitions dans le texte.",
          "Si vous ignorez la référence, décrivez l’usage et le détail matériel connu. « Support pour écran, fixation VESA à confirmer » marque honnêtement une incertitude. Une référence donnée au hasard bloque de bonnes pistes et encourage des réponses fondées sur le même malentendu. Quand le modèle exact est indispensable, donnez aussi la version ou le suffixe qui permet de distinguer deux objets portant le même nom.",
        ],
      },
      {
        title: "Séparer les contraintes des préférences",
        paragraphs: [
          "Écrivez d’abord les raisons qui vous feraient refuser, même devant une offre attractive. Une étagère ne doit pas bloquer l’ouverture d’une porte ; une pièce doit s’emboîter ; un appareil doit fonctionner sans intervention. Précisez le sens des dimensions si cela compte : la profondeur hors boutons ou poignées peut sous-estimer l’encombrement qui vous gêne. Les contraintes doivent être assez concrètes pour que quelqu’un puisse contrôler son exemplaire.",
          "Listez ensuite ce qui vous laisse de la marge. Vous pourriez accepter une teinte différente, des marques d’usage ou un modèle d’une autre marque. Dites ce que recouvre « bon état » pour vous : « quelques rayures acceptées, pas de pied instable » se vérifie mieux. Si vous acceptez un objet à réparer, indiquez ce que vous savez prendre en charge et ce que vous ne souhaitez pas découvrir après la remise.",
        ],
      },
      {
        title: "Expliquer le budget et la remise sans vous surexposer",
        paragraphs: [
          "Annoncez un plafond ou une fourchette fondée sur votre situation, puis précisez si elle inclut le transport ou un accessoire indispensable. Si la remise locale est nécessaire, donnez une ville ou une zone, pas une adresse personnelle. Indiquez ce que vous pouvez transporter et ce qui doit être démontable. Un vendeur peut répondre plus facilement s’il sait si le retrait dépend d’un véhicule, d’un démontage ou d’un emballage particulier.",
          "Évitez de promettre une disponibilité permanente ou une livraison que vous n’avez pas vérifiée. Si la date compte, écrivez quand vous avez besoin de l’objet, puis fixez l’heure exacte en privé une fois le principe accepté. Ne montrez pas sur vos photos de référence d’étiquettes d’expédition, de documents personnels ou de coordonnées ; recadrez sur l’objet et le contexte nécessaire.",
        ],
        example: {
          title: "Exemple à adapter : une table pliante",
          paragraphs: [
            "« Cherche table pliante pour petit espace, 80 cm de large maximum hors tout. Il faut qu’elle tienne sans jeu quand elle est ouverte et qu’elle puisse se ranger pliée derrière une porte ; pouvez-vous indiquer son épaisseur pliée ? Marques sur le plateau acceptées, couleur indifférente. Remise à Grenoble, je peux venir la chercher si elle rentre pliée dans ma voiture. Budget d’exemple : jusqu’à 55 € en remise en main propre. Merci d’envoyer une photo ouverte et une photo du système de blocage. »",
          ],
        },
      },
      {
        title: "Demander les deux informations qui feront avancer l’échange",
        paragraphs: [
          "Terminez par une invitation claire : « Envoyez-moi la référence inscrite sous l’appareil et votre prix », par exemple. Une liste d’exigences trop longue peut pousser à répondre « oui, disponible » sans autre détail. La bonne première question sépare les offres pertinentes des autres. Réservez les images supplémentaires, la discussion du rendez-vous ou le détail du transport aux exemplaires qui satisfont le critère essentiel.",
          "Quand une réponse arrive, reformulez l’accord au lieu de faire défiler l’historique au moment de la remise : objet exact, accessoires, prix, mode d’essai, lieu et moment. Si une information est encore inconnue, notez qu’elle sera vérifiée avant achat. Si l’objet photographié appartient à un lot, reprenez par écrit les éléments que vous venez chercher ; « tout est compris » ne dit pas lesquels. Vous évitez ainsi de demander une nouvelle remise pour une rayure déjà signalée ou d’accepter par distraction un exemplaire sur lequel manque une pièce essentielle.",
        ],
      },
      {
        title: "Corriger la demande sans repartir de zéro",
        paragraphs: [
          "Relisez les réponses hors sujet pour comprendre d’où vient l’écart. Plusieurs objets trop grands suggèrent que la dimension est enfouie ; des offres conformes mais hors budget peuvent indiquer que le plafond et le transport ne sont pas clairement séparés. Modifiez le titre ou une phrase précise plutôt que d’ajouter un long avertissement à la fin. Si vous n’avez aucune réponse, essayez un synonyme ou un modèle compatible avant de conclure que personne ne possède l’objet.",
          "Quand le besoin change ou se termine, mettez votre demande à jour. Si vous avez abandonné un critère, expliquez lequel et gardez les autres visibles. Si vous avez trouvé, ne laissez pas d’autres personnes mesurer un objet ou préparer un rendez-vous inutile. Ce dernier geste rend la demande utile jusqu’au bout, pour l’acheteur comme pour celles et ceux qui y répondent.",
        ],
      },
    ],
  },
];
