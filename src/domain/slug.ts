/*
 * Транслітерація за постановою КМУ № 55 від 27.01.2010.
 * Для «є, ї, й, ю, я» є дві форми: на початку слова та в інших позиціях.
 */
const AT_WORD_START: Record<string, string> = { є: 'ye', ї: 'yi', й: 'y', ю: 'yu', я: 'ya' }

const LETTERS: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'h', ґ: 'g', д: 'd', е: 'e', є: 'ie', ж: 'zh', з: 'z', и: 'y',
  і: 'i', ї: 'i', й: 'i', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's',
  т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch', ь: '', ю: 'iu', я: 'ia',
}

/** «Кава в зернах» → `kava-v-zernakh` */
export function slugify(text: string): string {
  return text
    .normalize('NFC')
    .toLowerCase()
    .replace(/['’ʼ`]/g, '') // апостроф не передається і не починає нового слова
    .replace(/зг/g, 'zgh') // щоб не сплутати з «ж» = zh
    .replace(/(?<!\p{L})[єїйюя]/gu, (letter) => AT_WORD_START[letter]!)
    .replace(/[а-яєіїґ]/g, (letter) => LETTERS[letter] ?? '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}
