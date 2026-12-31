import { expect, it } from 'vitest'
import { slugify } from './slug'

it.each([
  ['Кава в зернах', 'kava-v-zernakh'], // контрольний приклад із ТЗ
  ['Згорани', 'zghorany'],
  ['розгін', 'rozghin'],
  ['Єнакієве', 'yenakiieve'],
  ['Їжакевич і Кадиївка', 'yizhakevych-i-kadyivka'],
  ['Йосипівка, Стрий', 'yosypivka-stryi'],
  ['Юрій', 'yurii'],
  ['Яготин', 'yahotyn'],
  ['Костянтин', 'kostiantyn'],
  ["Знам'янка", 'znamianka'],
  ['Знам’янка', 'znamianka'],
  ['Ґалаґан', 'galagan'],
  ['Гоща', 'hoshcha'],
  ['Русь', 'rus'],
  ['  Топ-10: ідей!  ', 'top-10-idei'],
  ['SEO для сайту', 'seo-dlia-saitu'],
  ['!!!', ''],
])('%s → %s', (text, slug) => expect(slugify(text)).toBe(slug))
