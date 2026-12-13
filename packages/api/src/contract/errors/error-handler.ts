import { UserFacingError } from '../../errors/user-facing-error';
import { ApiResponseError } from '../api-response';
import { type ApiError, isApiError } from './api-error.schema';
import { ErrorCode } from './error-codes';

const ERROR_MESSAGES: Record<ErrorCode, string> = {
  [ErrorCode.USER_NOT_FOUND]: "L'utilisateur n'existe pas.",
  [ErrorCode.USER_INVALID_CREDENTIALS]: 'Identifiant ou mot de passe incorrect',
  [ErrorCode.USER_CURRENT_PASSWORD_INCORRECT]:
    'Le mot de passe actuel est incorrect.',
  [ErrorCode.USER_USERNAME_ALREADY_EXISTS]: 'Ce pseudo est déjà pris.',
  [ErrorCode.USER_EMAIL_ALREADY_TAKEN]:
    "L'adresse mail est déjà utilisée pour un autre compte.",
  [ErrorCode.USER_EMAIL_ALREADY_VERIFIED]:
    "L'adresse mail est déjà vérifiée et ne peut plus être modifiée.",
  [ErrorCode.USER_NOT_VANILLA_ACCOUNT]:
    "Aucun compte Cityborn avec ces identifiants. Tu t'es peut-être inscrit avec Google ?",
  [ErrorCode.USER_GOOGLE_EMAIL_NOT_VERIFIED]:
    "Le compte Google n'est pas vérifié.",
  [ErrorCode.USER_IDENTITY_PROVIDER_LINK_REFUSED]:
    'Un compte existe déjà avec cette adresse. Connecte-toi comme à ton inscription.',
  [ErrorCode.USER_REFRESH_FAILED]: 'Ta connexion a expiré. Reconnecte-toi.',
  [ErrorCode.USER_TOKEN_MISSING]: 'Ta connexion a expiré. Reconnecte-toi.',
  [ErrorCode.USER_INVALID_TOKEN]: 'Ta connexion a expiré. Reconnecte-toi.',
  [ErrorCode.USER_VERIFICATION_EMAIL_INVALID_TOKEN]:
    'Le lien de vérification a expiré ou est invalide.',
  [ErrorCode.USER_VERIFICATION_EMAIL_EXPIRED_TOKEN]:
    'Le lien de vérification a expiré.',
  [ErrorCode.USER_VERIFICATION_EMAIL_RESEND_TOO_SOON]:
    'Attends 3 minutes avant de demander un nouvel e-mail de vérification.',
  [ErrorCode.USER_NOT_ADMIN]: 'Accès réservé aux administrateurs.',

  [ErrorCode.PLAYER_NOT_FOUND]: "Le joueur n'existe pas.",
  [ErrorCode.CONNECTION_NOT_FOUND]: 'Oups, la connexion a sauté. Réessaie.',

  [ErrorCode.SESSION_NOT_FOUND]: "Ce lobby n'existe plus.",
  [ErrorCode.SESSION_PLAYER_NOT_FOUND]: "Ce joueur n'est pas dans le lobby.",
  [ErrorCode.SESSION_PLAYER_NOT_CONNECTED]: "Le joueur n'est pas connecté.",
  [ErrorCode.SESSION_PLAYER_ALREADY_EXISTS]:
    'Ce joueur est déjà dans le lobby.',
  [ErrorCode.SESSION_CREATION_FAILED]: 'Impossible de créer le lobby.',
  [ErrorCode.SESSION_FORBIDDEN_HOST]: "Seul l'hôte peut faire ça.",
  [ErrorCode.SESSION_NO_CURRENT_GAME]: 'Aucune partie en cours dans le lobby.',
  [ErrorCode.SESSION_ALREADY_IN_GAME]: 'La partie a déjà commencé',
  [ErrorCode.SESSION_RECONNECT_FORBIDDEN]:
    'Impossible de reprendre la place de ce joueur dans le lobby.',
  [ErrorCode.SESSION_SOLO_NOT_JOINABLE]: 'Une partie solo ne se rejoint pas.',
  [ErrorCode.SESSION_HOST_SELF_KICK]: "L'hôte ne peut pas s'exclure du lobby.",

  [ErrorCode.GAME_END_SENTENCE_NOT_FOUND]:
    'Erreur lors de la récupération de la phrase de fin.',
  [ErrorCode.GAME_NO_ACTIVE_ROUND]: 'Aucune manche en cours.',
  [ErrorCode.GAME_CREATION_FAILED]: 'Impossible de créer la partie. Réessaie.',
  [ErrorCode.GAME_NO_PUBLISHED_PACK]:
    "Aucun pack n'est disponible pour lancer une partie.",

  [ErrorCode.GUESS_OBJECTS_NOT_FOUND]: 'Aucun objet trouvé.',
  [ErrorCode.GUESS_OBJECTS_GET_FAILED]:
    'Erreur lors de la récupération des objets.',
  [ErrorCode.GUESS_OBJECTS_SEARCH_FAILED]:
    'Erreur lors de la recherche des objets.',
  [ErrorCode.GUESS_OBJECTS_IMAGE_TOO_LARGE]:
    'La photo dépasse 1 Mo : choisissez une image plus légère.',
  [ErrorCode.GUESS_OBJECTS_IMAGE_UNREACHABLE]:
    "La photo est inaccessible : vérifiez que son lien https s'ouvre bien.",

  [ErrorCode.WORLD_LOCATION_SEARCH_FAILED]:
    'Erreur lors de la recherche du lieu.',
  [ErrorCode.WORLD_LOCATION_NOT_FOUND]:
    'Aucun lieu trouvé pour cet identifiant.',

  [ErrorCode.PACK_NOT_FOUND]: 'Aucun pack trouvé pour cet identifiant.',
  [ErrorCode.PACK_IMAGE_REQUIRED]:
    'Ajoutez un visuel au pack avant de le publier.',
  [ErrorCode.CATEGORY_NOT_FOUND]:
    'Aucune catégorie trouvée pour cet identifiant.',

  [ErrorCode.THEME_NAME_ALREADY_EXISTS]: 'Ce thème existe déjà',
  [ErrorCode.THEME_HAS_PACKS]: 'Des packs sont encore rattachés à ce thème.',
  [ErrorCode.THEME_DEFAULT_NOT_DELETABLE]:
    'Le thème par défaut ne peut pas être supprimé.',
  [ErrorCode.THEME_NOT_FOUND]: 'Aucun thème trouvé pour cet identifiant.',
  [ErrorCode.THEME_ICON_NOT_FOUND]: 'Cette icône est introuvable sur Iconify.',

  [ErrorCode.CATALOG_SECTION_NAME_ALREADY_EXISTS]:
    'Cette section existe déjà dans ce filtre.',
  [ErrorCode.CATALOG_SECTION_NOT_FOUND]:
    'Aucune section trouvée pour cet identifiant.',
  [ErrorCode.CATALOG_SECTION_DEFAULT_NOT_DELETABLE]:
    'La section par défaut ne peut pas être supprimée.',
  [ErrorCode.CATALOG_SECTION_DEFAULT_PACKS_NOT_EDITABLE]:
    'La section par défaut contient déjà tous les packs publiés.',
  [ErrorCode.CATALOG_SECTION_PACK_NOT_FOUND]:
    'Ce pack ne fait pas partie de la section.',
  [ErrorCode.CATALOG_SECTION_PACK_OUTSIDE_THEME]:
    "Ce pack n'appartient pas au thème de la section.",

  [ErrorCode.RATE_LIMIT_EXCEEDED]:
    'Doucement ! Attends un peu avant de réessayer.',

  [ErrorCode.REDIS_GET_FAILED]: 'Oups, un souci de notre côté. Réessaie.',
  [ErrorCode.REDIS_SET_FAILED]: 'Oups, un souci de notre côté. Réessaie.',
  [ErrorCode.REDIS_DELETE_FAILED]: 'Oups, un souci de notre côté. Réessaie.',
  [ErrorCode.REDIS_EXPIRE_FAILED]: 'Oups, un souci de notre côté. Réessaie.',

  [ErrorCode.EMAIL_SEND_FAILED]: "Impossible d'envoyer l'e-mail. Réessaie.",

  [ErrorCode.RESOURCE_ALREADY_EXISTS]: 'Cette ressource existe déjà.',
  [ErrorCode.RESOURCE_NOT_FOUND]:
    "Cette ressource n'existe pas ou a déjà été supprimée.",

  [ErrorCode.WS_NOT_CONNECTED]: 'Oups, la connexion a sauté. Réessaie.',
  [ErrorCode.WS_ACK_TIMEOUT]: "Le serveur n'a pas répondu à temps. Réessaie.",

  [ErrorCode.BAD_REQUEST]: 'Requête invalide.',
  [ErrorCode.TOKEN_EXPIRED]: 'Ta connexion a expiré. Reconnecte-toi.',
  [ErrorCode.CSRF_ORIGIN_FORBIDDEN]: 'Origine de la requête refusée.',
  [ErrorCode.UNKNOWN_ERROR]: 'Oups, quelque chose a coincé. Réessaie.',
};

export const getFriendlyErrorMessage = (
  error: Pick<ApiError, 'code'>,
): string => {
  return ERROR_MESSAGES[error.code];
};

const genericErrorMessage: string = 'Oups, quelque chose a coincé. Réessaie.';

export function resolveErrorMessage(
  error: unknown,
  fallbackMessage?: string,
): string {
  if (error instanceof UserFacingError) {
    return error.message;
  }
  if (error instanceof ApiResponseError) {
    return getFriendlyErrorMessage(error.apiError);
  }
  if (isApiError(error)) {
    return getFriendlyErrorMessage(error);
  }
  return fallbackMessage ?? genericErrorMessage;
}
