/**
 * Anciens liens `/?lang=en` : redirige vers la page anglaise statique.
 * Une fonction est nécessaire : une redirection `vercel.json` conserve la
 * chaîne de requête, et le schéma n'accepte pas `preserveQueryParams`.
 */
export default function handler(_request, response) {
  response.statusCode = 308
  response.setHeader('Location', '/en/')
  response.end()
}
