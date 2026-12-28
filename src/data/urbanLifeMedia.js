// Every picture on the Urban Life page. The components only read this file, so a
// final render is swapped in here: put it in src/assets/images and change its
// name below. The first photo of each list is the large one, the other three are
// the cards. `key` holds the title and text (see i18n/translations.js).
import { IMAGES } from './images'

const photo = (image, key) => ({ src: IMAGES[image], key })

export const URBAN_LIFE_MEDIA = {
  // TODO: replace with the final office renders from `real estate/render`.
  offices: [
    photo('offices-hero', 'offices.photos.hero'),
    photo('offices-executive', 'offices.photos.executive'),
    photo('offices-conference', 'offices.photos.conference'),
    photo('offices-coworking', 'offices.photos.coworking'),
  ],
  // TODO: replace with the final gym renders from `real estate/render`.
  gym: [
    photo('gym-hero', 'gym.photos.hero'),
    photo('gym-cardio', 'gym.photos.cardio'),
    photo('gym-yoga', 'gym.photos.yoga'),
    photo('gym-terrace', 'gym.photos.terrace'),
  ],
  // TODO: replace with the final apartment renders from `real estate/render`.
  residences: [
    photo('residences-hero', 'residences.photos.hero'),
    photo('residences-living', 'residences.photos.living'),
    photo('residences-kitchen', 'residences.photos.kitchen'),
    photo('residences-bedroom', 'residences.photos.bedroom'),
  ],
  // TODO: replace with the final retail renders from `real estate/render`.
  // The large photo is cut out of the reference image, so it is low resolution
  // ('shops-hero' is a sharper photo of another corner).
  shops: [
    photo('urban-shops-hero', 'shops.photos.hero'),
    photo('shops-cafe', 'shops.photos.cafe'),
    photo('shops-bistro', 'shops.photos.bistro'),
    photo('shops-retail', 'shops.photos.retail'),
  ],
  // TODO: replace with the final parking renders from `real estate/render`.
  // The large photo is cut out of the reference image, so it is low resolution
  // ('parking-hero' is a sharper photo from another spot).
  parking: [
    photo('urban-parking-hero', 'parking.photos.hero'),
    photo('parking-ev', 'parking.photos.ev'),
    photo('parking-bikes', 'parking.photos.bikes'),
    photo('parking-access', 'parking.photos.access'),
  ],
}
