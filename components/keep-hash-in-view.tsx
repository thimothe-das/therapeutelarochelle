"use client"

import { useEffect } from "react"

// Les gestes qui disent que le visiteur prend la main : on cesse alors de
// recaler la page, pour ne jamais lui reprendre le défilement.
const GESTES = ["wheel", "touchstart", "pointerdown", "keydown"] as const

// Au-delà, les sections sont chargées ou le back-office ne répond pas : on
// n'attend pas plus.
const DUREE_MAX_MS = 10_000

/**
 * Garde à l'écran la section visée par l'ancre de l'adresse (`/#contact`)
 * pendant que les sections du dessus, que le navigateur charge après coup,
 * prennent leur hauteur (#25).
 *
 * « Prendre rendez-vous » sur /mon-cabinet et « Prendre RDV » du menu mènent
 * à `/#contact` depuis une autre page : l'accueil défile vers le formulaire,
 * puis les thérapies, les qualifications et les tarifs arrivent au-dessus et
 * le repoussent de plusieurs milliers de pixels. Chrome et Firefox compensent
 * seuls (ancrage du défilement) ; Safari non : sur iPhone, le visiteur
 * arrivait au milieu des thérapies.
 */
export function KeepHashInView() {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1))
    if (!id) return

    const recaler = () => {
      document.getElementById(id)?.scrollIntoView({ behavior: "instant", block: "start" })
    }
    const observateur = new ResizeObserver(recaler)
    observateur.observe(document.body)

    const arreter = () => {
      observateur.disconnect()
      window.clearTimeout(delai)
      GESTES.forEach((geste) => window.removeEventListener(geste, arreter))
    }
    const delai = window.setTimeout(arreter, DUREE_MAX_MS)
    GESTES.forEach((geste) => window.addEventListener(geste, arreter, { passive: true }))

    return arreter
  }, [])

  return null
}
