const VALIDITY_MS = 365 * 24 * 60 * 60 * 1000;

export type ListingContent = {
  title: string;
  description: string | null;
  category_id: string | null;
};

export type CatalogListing = ListingContent & {
  id: string;
  status: string;
  created_at: string;
  updated_at: string | null;
  city: string | null;
  user_id: string;
};

export type ModerationCategory = {
  id: string;
  name: string;
  name_fr: string | null;
  name_es: string | null;
  name_de: string | null;
};

function normalize(value: string) {
  return value.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase()
    .replace(/ß/g, "ss").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

const platform = "tik\\s?tok|instagram|facebook|snapchat|youtube|twitch|discord|roblox|fortnite|steam|valorant|minecraft|playstation|xbox|league of legends";
const account = "comptes?|accounts?|cuentas?|konten|konto";
const prohibitedContent = [
  new RegExp(`\\b(?:${account}) (?:\\w+ ){0,3}(?:${platform})\\b|\\b(?:${platform}) (?:\\w+ ){0,2}(?:${account})\\b`),
  /\b(?:comptes? (?:de |des )?(?:jeux?(?: en ligne| video)?|reseaux? sociaux)|(?:gaming|game|social media) accounts?|cuentas? de (?:juegos?|redes sociales)|(?:gaming|spiel|social media) ?kont[oe]n?)\b/,
  /\b(?:contrefa[çc]ons?|contrefaits?|contrefaites?|counterfeits?|falsificaciones?|falsificad[oa]s?|falschungen?|gefalscht\w*)\b/,
  /\b(?:armes? a feu|armes? blanches?|armes? de guerre|fusils? d assaut|munitions?|firearms?|handguns?|assault rifles?|ammunition|armas? de fuego|municion(?:es)?|schusswaffen?|sturmgewehre?)\b/,
  /\b(?:cocaine|cocaina|kokain|heroine?|heroina|heroin|methamphetamine|metanfetamina|methamphetamin|cannabis|marijuana|marihuana|haschisch|hachis|drogues? (?:dures?|illegales?)|illegal drugs?|drogas? ilegales?|illegale drogen)\b/,
  /\b(?:medicaments?|medicines?|prescription drugs?|medicamentos?|arzneimittel|medikamente?)\b/,
  /\b(?:anim(?:al|aux) vivants?|live animals?|animales? vivos?|lebende tiere|chiots?|chatons?|pupp(?:y|ies)|kittens?|cachorros?|hundewelpen|katzenbabys?)\b/,
  /\b(?:pornographie|pornography|pornografia|pornografie|pornografisch\w*|pornographic|pornografico|contenu pour adultes|adult content|contenido para adultos|erwachseneninhalte)\b/,
  /\b(?:donnees personnelles|personal data|datos personales|personenbezogene daten|cartes? d identite|documents? d identite|identity (?:cards?|documents?)|documentos? de identidad|personalausweis\w*|ausweisdokument\w*)\b/,
  /\b(?:services? illegal(?:es|s)?|illegal services?|servicios? ilegales?|illegale dienstleistungen?|produits? dangereux|hazardous products?|productos? peligrosos?|gefahrliche produkte|explosifs?|explosives?|explosivos?|sprengstoff)\b/,
];

const prohibitedCategory =
  /^(?:armes(?: a feu)?|weapons|firearms|armas(?: de fuego)?|waffen|schusswaffen|drogues|drugs|drogas|drogen|animaux(?: vivants)?|animals|pets|animales|mascotas|tiere|haustiere|adultes|adult|adultos|erwachsene)$/;

export function isProhibitedListing(content: ListingContent, category?: ModerationCategory) {
  const labels = category ? [category.name, category.name_fr, category.name_es, category.name_de] : [];
  return [content.title, content.description, ...labels].some(
    (value) => value && prohibitedContent.some((pattern) => pattern.test(normalize(value)))
  ) || labels.some((value) => value && prohibitedCategory.test(normalize(value)));
}

export function listingContentKey({ title, description }: ListingContent) {
  return JSON.stringify([title.trim().normalize("NFC"), (description ?? "").trim().normalize("NFC")]);
}

export function getListingContentErrors(
  content: ListingContent,
  category: ModerationCategory | undefined,
  duplicate: boolean
): Record<string, string> {
  const errors: Record<string, string> = {};
  if ([...content.title.trim()].length < 8) errors.title = "listingTitleTooShort";
  if ([...(content.description ?? "").trim()].length < 30) errors.description = "listingDescriptionTooShort";
  if (!category) errors.category_id = "listingCategoryInvalid";
  if (isProhibitedListing(content, category)) errors.title = "listingProhibited";
  else if (duplicate) errors.title = "listingDuplicate";
  return errors;
}

export function isWithinListingValidity(createdAt: string, now: number) {
  const created = Date.parse(createdAt);
  return Number.isFinite(created) && created + VALIDITY_MS > now;
}

export function isPublicListingStatus(status: string) {
  return status === "active" || status === "found" || status === "expired";
}

export function createListingPolicy(
  rows: CatalogListing[],
  categories: ModerationCategory[],
  now: number
) {
  const byCategory = new Map(categories.map((category) => [category.id, category]));
  const categoryFor = (row: ListingContent) => byCategory.get(row.category_id ?? "");
  let duplicates: Map<string, { firstId: string; count: number }> | undefined;
  const duplicateIndex = () => {
    if (duplicates) return duplicates;
    duplicates = new Map();
    for (const row of rows) {
      const key = listingContentKey(row);
      const match = duplicates.get(key);
      if (match) match.count++;
      else duplicates.set(key, { firstId: row.id, count: 1 });
    }
    return duplicates;
  };
  const errorsFor = (row: ListingContent, exceptId?: string) => {
    const match = duplicateIndex().get(listingContentKey(row));
    const duplicate = !!match && (match.count > 1 || match.firstId !== exceptId);
    return getListingContentErrors(row, categoryFor(row), duplicate);
  };
  const isDiscoverable = (row: CatalogListing, showFound = false) =>
    (row.status === "active" || (showFound && row.status === "found")) &&
    isWithinListingValidity(row.created_at, now) &&
    Object.keys(errorsFor(row, row.id)).length === 0;
  const isPublicDetail = (row: CatalogListing) =>
    isPublicListingStatus(row.status) &&
    !isProhibitedListing(row, categoryFor(row));

  return { errorsFor, isDiscoverable, isPublicDetail };
}
