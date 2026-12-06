import Image from "next/image"
import Link from "next/link"
import { MapPin, Phone, Mail, Calendar } from "lucide-react"
import { Button } from "@/components/ui/button"
import { getPosts } from "@/lib/utils"
import { telHref } from "@/lib/analytics"
import { officeGallery } from "@/lib/cabinet"

export default async function OfficePage() {
  // Titre, coordonnées et photos viennent du back-office, du même bloc que la
  // section « Mon cabinet » de l'accueil : un changement dans WordPress se
  // voit partout à la fois (#19, #22, #25).
  const myOffice = await getPosts("my_office")
  const [photoPrincipale, ...autresPhotos] = officeGallery(myOffice.acf.images)
  return (
    <div className="flex flex-col min-h-screen">
      {/* Le back-office n'a pas de texte pour cette bannière : elle ne porte
          que le titre du bloc, sans texte provisoire (#25). */}
      <section className="bg-gradient-to-r from-teal-900 to-teal-700 text-white py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-bold">{myOffice.acf.titre}</h1>
        </div>
      </section>

      <section className="py-16 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col lg:flex-row gap-12">
            <div className="lg:w-1/2">
              <h2 className="text-3xl font-bold mb-6 text-gray-800">Informations pratiques</h2>
              <div className="prose prose-lg max-w-none mb-8">
                <p>
                  J&apos;exerce désormais uniquement à Châtelaillon-Plage au 14 rue du Château d&apos;Alon (mon cabinet de La
                  Rochelle est désormais fermé).
                </p>
                <p>
                  N&apos;ayant pas de salle d&apos;attente, merci de venir à l&apos;heure précise de votre rendez-vous et de sonner
                  (sonnette sur rue). Je viendrai vous accueillir.
                </p>
              </div>

              <div className="bg-gray-50 p-6 rounded-xl shadow-sm mb-8">
                <h3 className="text-xl font-semibold mb-4 text-gray-800">Coordonnées</h3>
                <div className="flex flex-col gap-4">
                  {myOffice.acf.address && (
                    <div className="flex items-center gap-3">
                      <MapPin className="text-teal-600 h-5 w-5 flex-shrink-0" />
                      <span className="text-gray-700">{myOffice.acf.address}</span>
                    </div>
                  )}
                  {myOffice.acf.phone_number && (
                    <div className="flex items-center gap-3">
                      <Phone className="text-teal-600 h-5 w-5 flex-shrink-0" />
                      <a
                        href={telHref(myOffice.acf.phone_number)}
                        className="text-gray-700 hover:text-teal-700 transition-colors"
                      >
                        {myOffice.acf.phone_number}
                      </a>
                    </div>
                  )}
                  {myOffice.acf.email && (
                    <div className="flex items-center gap-3">
                      <Mail className="text-teal-600 h-5 w-5 flex-shrink-0" />
                      <a
                        href={`mailto:${myOffice.acf.email}`}
                        className="text-gray-700 hover:text-teal-700 transition-colors break-all"
                      >
                        {myOffice.acf.email}
                      </a>
                    </div>
                  )}
                  <div className="flex items-center gap-3">
                    <Calendar className="text-teal-600 h-5 w-5 flex-shrink-0" />
                    <span className="text-gray-700">Consultations sur rendez-vous uniquement</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <Button asChild className="bg-teal-600 hover:bg-teal-700 text-white">
                  {/* Le formulaire n'est que sur l'accueil (#25). */}
                  <Link href="/#contact">Prendre rendez-vous</Link>
                </Button>
                <Button asChild variant="outline">
                  <a
                    href="https://maps.google.com/?q=14+rue+du+Château+d'Alon,+Châtelaillon-Plage"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Voir sur Google Maps
                  </a>
                </Button>
              </div>
            </div>

            {photoPrincipale && (
              <div className="lg:w-1/2">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2 aspect-video relative rounded-lg overflow-hidden shadow-md">
                    <Image
                      src={photoPrincipale.url}
                      alt={photoPrincipale.alt}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 600px"
                    />
                    {photoPrincipale.caption && (
                      <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white p-3 text-sm">
                        {photoPrincipale.caption}
                      </div>
                    )}
                  </div>
                  {autresPhotos.map((photo, index) => (
                    <div key={`${index}-${photo.url}`} className="aspect-square relative rounded-lg overflow-hidden shadow-md">
                      <Image
                        src={photo.url}
                        alt={photo.alt}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 25vw, 300px"
                      />
                      {photo.caption && (
                        <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white p-3 text-sm">
                          {photo.caption}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
