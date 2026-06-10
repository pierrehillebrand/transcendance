import { useEffect, useState } from 'react';
import hide from '../assets/hide-pass.svg'
import show from '../assets/show-pass.svg'
import { useNavigate } from "react-router";
import { BACKEND_URL } from '../config';

function TermsOfService() {
    let navigate = useNavigate();
    return (
        <>
            <div className="h-auto min-w-sm flex flex-col gap-5 rounded-4xl items-center justify-begin p-5 bg-purple-200">
                <h1>Conditions Générales d'Utilisation</h1>

                <p><strong>Dernière mise à jour :</strong> 10 juin 2026</p>

                <h2>1. Introduction</h2>

                <p>
                    En accédant à ce jeu Pokémon et en l'utilisant, vous acceptez
                    les présentes Conditions Générales d'Utilisation.
                </p>

                <p>
                    Nous pouvons modifier ces conditions à tout moment afin
                    d'améliorer le service ou de nous conformer aux obligations
                    légales. Les modifications prendront effet dès leur
                    publication sur cette page.
                </p>

                <h2>2. Politique de confidentialité</h2>

                <p>
                    L'utilisation de vos données personnelles est décrite dans notre{" "}
                    <span
                        className="text-blue-600 underline cursor-pointer"
                        onClick={() => navigate("/privacy_policy")}
                    >
                        Politique de confidentialité
                    </span>.
                </p>

                <p>
                    En utilisant le Service, vous acceptez également cette
                    Politique de Confidentialité.
                </p>

                <h2>3. Comptes utilisateurs</h2>

                <p>
                    L'accès au jeu nécessite la création d'un compte et peut etre faite via un
                    fournisseur d'authentification pris en charge(42, Google).
                </p>

                <p>
                    Vous êtes responsable de l'utilisation de votre compte et
                    des activités réalisées avec celui-ci.
                </p>

                <h2><strong>4. Règles de comportement</strong></h2>

                <p>
                    Afin de garantir une expérience agréable pour tous les
                    joueurs, vous acceptez de :
                </p>

                <ul>
                    <li>Respecter les autres joueurs.</li>
                    <li>Utiliser un langage courtois dans le chat.</li>
                    <li>Ne pas harceler, insulter ou menacer d'autres utilisateurs.</li>
                    <li>Ne pas publier de contenu offensant, discriminatoire ou illégal.</li>
                    <li>Ne pas spammer ou perturber les discussions.</li>
                    <li>Ne pas tenter de tricher, exploiter des bugs ou contourner les règles du jeu.</li>
                </ul>

                <p>
                    Tout comportement inapproprié peut entraîner une suspension
                    temporaire ou définitive du compte.
                </p>

                <h2>5. Propriété intellectuelle</h2>

                <p>
                    Le code, les éléments graphiques, les interfaces et tout
                    contenu créé pour ce projet sont protégés par le droit
                    d'auteur.
                </p>

                <p>
                    Vous ne pouvez pas copier, redistribuer ou exploiter ces
                    éléments sans autorisation préalable.
                </p>

                <p>
                    Pokémon, les noms des Pokémon et les éléments associés
                    appartiennent à leurs propriétaires respectifs.
                </p>

                <h2>6. Paiements et remboursements</h2>

                <p>
                    Le jeu est gratis et le restera.
                </p>

                <h2>7. Limitation de responsabilité</h2>

                <p>
                    Le Service est fourni « en l'état » sans garantie de
                    disponibilité permanente ou d'absence d'erreurs.
                </p>

                <p>
                    Nous ne pourrons être tenus responsables des pertes de
                    données, interruptions de service ou dommages résultant de
                    l'utilisation du jeu.
                </p>

                <h2>8. Résolution des litiges</h2>

                <p>
                    En cas de désaccord concernant l'utilisation du Service,
                    nous vous invitons à nous contacter en priorité afin de
                    rechercher une solution amiable.
                </p>

                <p>
                    À défaut d'accord, le litige sera soumis aux juridictions
                    compétentes conformément à la législation applicable.
                </p>

                <h2>9. Contact</h2>

                <p>
                    Pour toute question concernant ces Conditions Générales
                    d'Utilisation :
                </p>

                <p>
                    Email : guillaume@transcendence_mail.com
                </p>
            </div>
                <div className="flex flex-col w-full justify-center items-center gap-5">	
					<button className="flex relative bg-amber-400 w-40 h-10 rounded-full active:bg-amber-600 justify-center items-center" onClick={() => navigate("/home")}> Back to main page </button>
			</div>
        </>
    );
}



export default TermsOfService;
