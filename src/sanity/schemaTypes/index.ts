import galleryItem from './galleryItem'
import articolo from './articolo'
import pagina from './pagina'
import commentoNotizia from './commentoNotizia'
import notaTv from './notaTv'
import moto from './moto'
import campionato from './campionato'
import stagioneCampionato from './stagioneCampionato'
import prodotto from './prodotto'
import notiziaRedazione from './notiziaRedazione'
import commentoLettore from './commentoLettore'
import richiestaArticolo from './richiestaArticolo'

export const schema = {
  types: [notiziaRedazione, richiestaArticolo, commentoLettore, galleryItem, articolo, pagina, commentoNotizia, notaTv, moto, campionato, stagioneCampionato, prodotto],
}
